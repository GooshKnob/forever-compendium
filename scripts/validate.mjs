import path from 'node:path';
import {ROOT,validate} from './core.mjs';
try{console.log('Validated',await validate(path.join(ROOT,'public')));}catch(err){console.error(err.message);process.exitCode=1;}
