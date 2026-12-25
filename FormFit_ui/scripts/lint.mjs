import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { parse } from '@babel/parser';

let count=0;
for (const root of ['src','api','server','shared','tests','scripts','e2e']) {
  for (const path of readdirSync(root,{recursive:true})) {
    if (!/\.(jsx?|mjs)$/.test(path) || path.split(/[\\/]/).includes('node_modules')) continue;
    const file=resolve(root,path);
    const code=readFileSync(file,'utf8');
    const {program}=parse(code,{sourceType:'module',plugins:['jsx']});
    for(const stmt of program.body){
      const spec=stmt.source?.value;
      if(!spec?.startsWith('.')) continue;
      const target=resolve(dirname(file),spec.split('?')[0]);
      if(!['','.js','.jsx'].some(ext=>existsSync(target+ext))) throw Error(file+' unresolved '+spec);
    }
    if(/^\s*(?:<<<<<<<|>>>>>>>)/m.test(code)) throw Error(file+' conflict markers');
    count++;
  }
}
console.log('Syntax, relative imports and conflict markers checked in',count,'modules');
