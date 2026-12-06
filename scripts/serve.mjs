import http from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import path from 'node:path';
import {ROOT} from './core.mjs';
const root=path.join(ROOT,'public');const port=Number(process.env.PORT||4173);
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml'};
http.createServer(async(req,res)=>{try{const decoded=decodeURIComponent(new URL(req.url,'http://localhost').pathname);const relative=decoded==='/'?'index.html':decoded.slice(1);const file=path.resolve(root,relative);if(!file.startsWith(root+path.sep)||relative.split(/[\\/]/).some(p=>p.startsWith('.'))){res.writeHead(403);res.end('Forbidden');return;}if(!(await stat(file)).isFile())throw Error('Not a file');res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(await readFile(file));}catch{res.writeHead(404,{'Content-Type':'text/plain'});res.end('Not found');}}).listen(port,'127.0.0.1',()=>console.log(`Local: http://127.0.0.1:${port}`));
