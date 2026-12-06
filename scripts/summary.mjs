import {writeFile} from 'node:fs/promises';
import path from 'node:path';
import {ROOT,readJson,assert} from './core.mjs';
const status=await readJson(path.join(ROOT,'public/data/status.json'));const index=await readJson(path.join(ROOT,'public/data/items/index.json'));
const content=`Forever Compendium weekly source summary\n${index.shards.reduce((n,s)=>n+s.count,0)} selected item records. Recorded source state: ${status.state}.\n${status.message}\nRecord date: ${status.lastAttempt}. See website Sources & updates and GitHub Actions for the latest checks.`;
console.log(content);
if(process.env.DISCORD_WEBHOOK_URL){
 const u=new URL(process.env.DISCORD_WEBHOOK_URL);assert(u.protocol==='https:'&&u.hostname==='discord.com'&&/^\/api\/webhooks\/\d+\/[^/]+$/.test(u.pathname),'Invalid Discord webhook host or path');
 // Set this secret only after explicitly choosing to enable outgoing weekly summaries.
 const r=await fetch(u,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({content,allowed_mentions:{parse:[]}}),signal:AbortSignal.timeout(12000)});assert(r.ok,'Discord summary could not be sent');
}
