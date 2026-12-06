import {readFile,writeFile,mkdir} from 'node:fs/promises';
import path from 'node:path';
import {ROOT,files,validate,assert} from './core.mjs';
const pub=path.join(ROOT,'public');await validate(pub);
const dataset={};for(const file of await files(pub)){if(file.endsWith('.json'))dataset[path.relative(pub,file).replaceAll('\\','/')]=JSON.parse(await readFile(file,'utf8'));}
const raw=await readFile(path.join(pub,'app.js'),'utf8');const begin=raw.indexOf('async function load(path){'),end=raw.indexOf('async function items()');assert(begin>=0&&end>begin,'Preview loader contract changed');
const app=raw.slice(0,begin)+`async function load(path){if(!Object.hasOwn(PREVIEW_DATA,path))throw Error('Preview data missing: '+path);return PREVIEW_DATA[path];}\n`+raw.slice(end);
const lib=(await readFile(path.join(pub,'lib.js'),'utf8')).replace(/^export /gm,'');
const js='const PREVIEW_DATA='+JSON.stringify(dataset).replaceAll('<','\\u003c')+';\n'+lib+'\nconst e=escapeHtml;\n'+app.replace(/^import .*?;\r?\n/,'');
const css=await readFile(path.join(pub,'theme.css'),'utf8')+'\n'+(await readFile(path.join(pub,'style.css'),'utf8')).replace("@import url('./theme.css');",'');
let html=await readFile(path.join(pub,'index.html'),'utf8');html=html.replace(/  <link rel="icon"[^>]*>\r?\n/,'').replace('  <link rel="stylesheet" href="./style.css">','<style>'+css+'</style>').replace('  <script type="module" src="./app.js"></script>','');
// Inline script content is generated only from local code and JSON escaped above.
assert(!js.toLowerCase().includes('</script'),'Unsafe inline script content');html=html.replace('</body>','<script type="module">'+js+'</script>\n</body>');
const output=process.argv[2]?path.resolve(process.argv[2]):path.join(ROOT,'work','preview.html');await mkdir(path.dirname(output),{recursive:true});await writeFile(output,html);console.log('Portable preview:',output);
