import {readFile,readdir,stat} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
export const ROOT=fileURLToPath(new URL('../',import.meta.url));
export const readJson=async p=>JSON.parse(await readFile(p,'utf8'));
export function assert(ok,message){if(!ok)throw Error(message);}
export function https(value){try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password;}catch{return false;}}
export const validDate=d=>typeof d==='string'&&Number.isFinite(Date.parse(d));
export async function files(dir){const out=[];for(const entry of await readdir(dir,{withFileTypes:true})){const p=path.join(dir,entry.name);assert(!entry.isSymbolicLink(),'Symlinks are not allowed');if(entry.isDirectory())out.push(...await files(p));else out.push(p);}return out;}
export async function budget(dir,{maxFiles=2000,maxFileBytes=2*1024*1024,maxTotalBytes=50*1024*1024}={}){
 const list=await files(dir);let total=0;assert(list.length<=maxFiles,`File budget exceeded: ${list.length}/${maxFiles}`);
 for(const p of list){const size=(await stat(p)).size;assert(size<=maxFileBytes,`File budget exceeded: ${p}`);total+=size;}
 assert(total<=maxTotalBytes,`Total budget exceeded: ${total}/${maxTotalBytes}`);return {files:list.length,bytes:total,maxFiles,maxFileBytes,maxTotalBytes};
}
export function validateItem(r,sourceIds){
 assert(Number.isSafeInteger(r.id)&&r.id>0,'Invalid item ID');assert(typeof r.name==='string'&&r.name.length>0&&r.name.length<=200,'Invalid item name');
 assert(r.version==='Forever','Wrong game version');assert(r.build===null||typeof r.build==='string','Build must be explicit or null');
 assert(validDate(r.checkedAt)&&validDate(r.dataAsOf)&&validDate(r.dropDataAsOf),'Invalid item dates');
 assert(r.licence==='CC-BY-SA-4.0'&&https(r.sourceUrl),'Missing item licence or source');
 assert(r.confidence==='Name agreed by 3+ installs','Unsupported name confidence');
 assert(r.marketPrice===null&&r.vendorPrice===null,'Unverified prices cannot enter this adapter');
 assert(['Check first','Keep','Sell'].includes(r.decision),'Invalid decision');
 assert(typeof r.advice==='string'&&typeof r.futureUse==='string','Missing advice scope');
 assert(Array.isArray(r.sourceIds)&&r.sourceIds.length>0&&r.sourceIds.every(s=>sourceIds.has(s)),'Unknown item source');
 assert(Array.isArray(r.drops)&&r.drops.length<=3,'Too many sample drop rows');
 for(const d of r.drops){assert(typeof d.source==='string','Missing loot source label');assert(Number.isInteger(d.reporters)&&d.reporters>=3,'Uncorroborated loot row');assert(Number.isInteger(d.kills)&&d.kills>0&&Number.isInteger(d.drops)&&d.drops>=0&&d.drops<=d.kills,'Invalid loot counts');assert(Number.isFinite(d.rate)&&d.rate>=0&&d.rate<=1&&Math.abs(d.rate-d.drops/d.kills)<1e-8,'Inconsistent loot rate');}
}
export async function validate(publicDir){
 const dataDir=path.join(publicDir,'data');const {sources}=await readJson(path.join(dataDir,'sources.json'));
 const ids=new Set(sources.map(s=>s.id));assert(ids.size===sources.length,'Duplicate source IDs');
 for(const s of sources){assert(https(s.url)&&validDate(s.checkedAt)&&s.rights&&s.scope&&s.confidence,'Incomplete source');if(s.enabled)assert(s.adapter==='everloot-exact-items-v1'&&s.names.length<=7&&s.maxRequests<=14&&s.maxResponseBytes<=1000000&&s.timeoutMs<=12000,'Unapproved source adapter or request budget');}
 const index=await readJson(path.join(dataDir,'items/index.json'));const seen=new Set();const seenPaths=new Set();
 assert(index.schemaVersion===1&&Array.isArray(index.shards)&&index.shards.length>0,'Invalid shard index');
 for(const shard of index.shards){assert(/^data\/items\/[a-z0-9-]+\.json$/.test(shard.path)&&!seenPaths.has(shard.path),'Unsafe or duplicate shard path');seenPaths.add(shard.path);const data=await readJson(path.join(publicDir,shard.path));assert(data.schemaVersion===1&&data.records.length===shard.count&&shard.count>0,'Shard count mismatch');
  for(const r of data.records){validateItem(r,ids);assert(!seen.has(r.id),'Duplicate item ID');seen.add(r.id);assert(r.id>=shard.minId&&r.id<=shard.maxId,'Item outside shard ID range');}
 }
 for(const kind of ['guides','zones','classes','professions','community']){const {records}=await readJson(path.join(dataDir,kind+'.json'));assert(Array.isArray(records),'Missing records: '+kind);const localIds=new Set();for(const r of records){assert(r.id&&r.name&&r.category&&r.version&&r.confidence&&validDate(r.checkedAt),'Incomplete '+kind+' record');assert(!localIds.has(r.id),'Duplicate '+kind+' ID');localIds.add(r.id);assert(r.sourceIds?.length&&r.sourceIds.every(id=>ids.has(id)),'Unknown source in '+kind);if(r.url)assert(https(r.url),'Unsafe reference URL');if(kind==='guides')assert(r.title&&r.summary&&Array.isArray(r.steps)&&r.steps.length,'Empty guide');}}
 const status=await readJson(path.join(dataDir,'status.json'));assert(['ok','partial','failed'].includes(status.state)&&validDate(status.lastAttempt)&&ids.has(status.sourceId)&&status.message,'Invalid source health');
 const config=await readJson(path.join(publicDir,'config.json'));for(const key of ['discordUrl','repositoryUrl'])assert(config[key]===null||https(config[key]),'Invalid '+key);
 return {...await budget(publicDir),items:seen.size};
}
