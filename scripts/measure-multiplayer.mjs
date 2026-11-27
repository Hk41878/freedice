import process from 'node:process';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL, URL } from 'node:url';
import { build } from 'vite';
const project=fileURLToPath(new URL('../',import.meta.url)),temporary=mkdtempSync(join(tmpdir(),'freedice-replication-'));
try{
  await build({configFile:false,root:project,logLevel:'silent',build:{outDir:temporary,minify:false,lib:{entry:resolve(project,'scripts/replication-baseline.ts'),formats:['es'],fileName:()=> 'measure.mjs'}}});
  const module=await import(pathToFileURL(join(temporary,'measure.mjs')).href);
  const result=await module.measureReplication();
  const text=JSON.stringify(result,null,2);console.log(text);
  if(process.argv[2])writeFileSync(resolve(project,process.argv[2]),text+'\n');
}finally{rmSync(temporary,{recursive:true,force:true});}
