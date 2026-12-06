// Executes only the exported local application in a minimal DOM stub, with network disabled.
// This is an export smoke check, not a substitute for the real-browser acceptance checks.
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
import {assert} from './core.mjs';
const html=await readFile(process.argv[2],'utf8');const script=html.match(/<script type="module">([\s\S]*?)<\/script>/)?.[1];assert(script,'Missing exported application script');
for(const hash of ['#home','#item/2770','#sources']){
 const elements=new Map();const element=key=>{if(!elements.has(key))elements.set(key,{innerHTML:'',value:'',textContent:'',addEventListener(){},setAttribute(){},toggleAttribute(){},focus(){}});return elements.get(key);};
 const context=vm.createContext({console,URL,URLSearchParams,Date,Map,Set,Number,Object,Array,String,Promise,Intl,document:{querySelector:element,querySelectorAll:()=>[]},location:{hash},window:{addEventListener(){},scrollTo(){}},fetch:()=>{throw Error('Portable preview attempted network access');},setTimeout,clearTimeout});
 new vm.Script(script,{filename:'portable-preview.js'}).runInContext(context,{timeout:2000});
 // Resolve the locally embedded data and cached promise chain, without performing UI actions.
 await new Promise(resolve=>setTimeout(resolve,25));const body=element('#view').innerHTML;
 assert(body.includes(hash==='#home'?'A familiar world.':hash==='#sources'?'Source registry':'Copper Ore'),'Portable export did not render '+hash);assert(!body.includes('could not load'),'Portable preview load error');console.log('Portable export rendered',hash);
}
