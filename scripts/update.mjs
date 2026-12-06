import {readFile,writeFile,mkdir,cp,rename,rm} from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {ROOT,readJson,assert,validate,validDate,validateItem} from './core.mjs';
const HOST='https://everloot.app';
export async function getJson(url,{fetcher=fetch,timeoutMs=12000,maxResponseBytes=1000000}={}){
 const u=new URL(url);assert(u.origin===HOST&&u.pathname.startsWith('/api/tools/'),'Source URL outside adapter allowlist');
 const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),timeoutMs);
 try{const r=await fetcher(u,{signal:controller.signal,redirect:'error',headers:{Accept:'application/json','User-Agent':'ForeverCompendium/0.1 (bounded weekly public-data reader)'}});
  assert(r.ok,`Source HTTP ${r.status}; no automatic retries`);assert((r.headers.get('content-type')||'').includes('application/json'),'Source is not JSON (possibly a browser challenge)');
  const reader=r.body.getReader();let size=0;const chunks=[];try{for(;;){const {done,value}=await reader.read();if(done)break;size+=value.length;assert(size<=maxResponseBytes,'Source response exceeds budget');chunks.push(value);}}catch(err){await reader.cancel();throw err;}
  const raw=Buffer.concat(chunks).toString('utf8');const j=JSON.parse(raw);assert(j.ok!==false&&!j.unreachable,'Source unavailable');return j;
 }finally{clearTimeout(timer);}
}
export function normalizeItem(nameResponse,detailResponse,old,now){
 assert(nameResponse.tool==='get_by_name'&&Array.isArray(nameResponse.answer?.hits),'Name schema changed');
 const hits=nameResponse.answer.hits.filter(h=>h.kind==='item'&&h.gameVersion==='forever'&&h.sourceKind==='observed'&&h.name===old.name&&h.gameId===old.id);
 assert(hits.length===1,'Exact observed Forever match missing or ambiguous');const hit=hits[0];
 assert(validDate(hit.observed?.asOf)&&hit.licence==='CC-BY-SA-4.0','Missing observed-name licence or date');
 assert(new URL(hit.sourceUrl).origin===HOST,'Unexpected source host');
 const d=detailResponse.answer;assert(detailResponse.tool==='item_page'&&d?.connected===true&&!d.unreachable&&d.page?.itemId===old.id&&d.page.name===old.name&&validDate(d.dataAsOf),'Item detail unavailable or schema changed');
 assert(Array.isArray(d.page.drops),'Missing drop evidence');assert(!old.dataAsOf||Date.parse(hit.observed.asOf)>=Date.parse(old.dataAsOf),'Older name snapshot rejected');assert(!old.dropDataAsOf||Date.parse(d.dataAsOf)>=Date.parse(old.dropDataAsOf),'Older loot snapshot rejected');
 const drops=d.page.drops.filter(row=>row.reporters>=3).slice(0,3).map(row=>Object.fromEntries(Object.entries(row).filter(([k])=>['sourceNpcId','sourceObjectId','source','kills','drops','rate','reporters'].includes(k))));
 const next={...old,sourceUrl:hit.sourceUrl,dataAsOf:hit.observed.asOf,dropDataAsOf:d.dataAsOf,checkedAt:now,drops};validateItem(next,new Set(['everloot-items']));return next;
}
export function sameFacts(a,b){const omit=({checkedAt,dataAsOf,dropDataAsOf,...facts})=>facts;return JSON.stringify(omit(a))===JSON.stringify(omit(b));}
export async function update({root=ROOT,fetcher=fetch,now=new Date().toISOString()}={}){
 const publicDir=path.join(root,'public');await validate(publicDir);
 const registry=await readJson(path.join(publicDir,'data/sources.json'));const source=registry.sources.find(s=>s.id==='everloot-items');assert(source?.enabled&&source.adapter==='everloot-exact-items-v1','Adapter disabled');
 const index=await readJson(path.join(publicDir,'data/items/index.json'));const pending=new Map();let requests=0,failed=0,changed=0,checked=0;const errors=[];
 for(const shard of index.shards){const data=await readJson(path.join(publicDir,shard.path));const changedBefore=changed;const records=[];for(const old of data.records){
   if(!source.names.includes(old.name)){records.push(old);continue;}
   try{assert(requests+2<=source.maxRequests,'Request budget exhausted');requests++;const names=await getJson(HOST+'/api/tools/get_by_name?kind=item&name='+encodeURIComponent(old.name),{fetcher,...source});requests++;const details=await getJson(HOST+'/api/tools/item_page?itemId='+old.id,{fetcher,...source});const fresh=normalizeItem(names,details,old,now);checked++;if(sameFacts(old,fresh)){records.push(old);}else{records.push(fresh);changed++;}}
   catch(err){failed++;errors.push(`${old.id}: ${err.message}`);records.push(old);}
  }if(changed>changedBefore)pending.set(shard.path,{...data,records});}
 const state=failed?(checked?'partial':'failed'):'ok';const previous=await readJson(path.join(publicDir,'data/status.json'));
 const message=failed?`${failed} item checks failed; their last valid records were retained. ${checked} checks succeeded. See Actions logs for details.`:`All ${checked} configured item checks succeeded. No prices, recipe uses or build numbers inferred.`;
 const status=state!==previous.state||changed?{...previous,state,lastAttempt:now,message}:previous;
 if(changed||state!==previous.state){
  const work=path.join(root,'work');await mkdir(work,{recursive:true});const stage=path.join(work,'update-stage');await rm(stage,{recursive:true,force:true});await cp(publicDir,stage,{recursive:true});
  for(const [p,data] of pending)await writeFile(path.join(stage,p),JSON.stringify(data,null,2)+'\n');await writeFile(path.join(stage,'data/status.json'),JSON.stringify(status,null,2)+'\n');await validate(stage);
  // Swap the validated data directory; restore it if installation fails. No raw responses enter Git.
  const data=path.join(publicDir,'data'),backup=path.join(work,'data-backup');await rm(backup,{recursive:true,force:true});await rename(data,backup);try{await rename(path.join(stage,'data'),data);}catch(err){await rename(backup,data);throw err;}await rm(backup,{recursive:true,force:true});await rm(stage,{recursive:true,force:true});
 }
 const report={state,checked,failed,changed,requests,attemptedAt:now,errors};console.log(JSON.stringify(report,null,2));return report;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const result=await update();if(result.failed)process.exitCode=2;}
