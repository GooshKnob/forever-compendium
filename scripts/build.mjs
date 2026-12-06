import {cp,mkdir,rm,rename} from 'node:fs/promises';
import path from 'node:path';
import {ROOT,validate} from './core.mjs';
const report=await validate(path.join(ROOT,'public'));
// Only known generated directories inside this project are removed.
const stage=path.join(ROOT,'work','build');const dist=path.join(ROOT,'dist');
await mkdir(path.join(ROOT,'work'),{recursive:true});await rm(stage,{recursive:true,force:true});await cp(path.join(ROOT,'public'),stage,{recursive:true});await validate(stage);await rm(dist,{recursive:true,force:true});await rename(stage,dist);console.log('Built dist:',report);
