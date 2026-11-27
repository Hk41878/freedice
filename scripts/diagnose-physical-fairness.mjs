import { build } from 'vite';
import { mkdtempSync,rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join,resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const temporary=mkdtempSync(join(tmpdir(),'freedice-fairness-'));
try{await build({configFile:false,logLevel:'silent',build:{outDir:temporary,emptyOutDir:false,minify:false,lib:{entry:resolve('tests/extended/fairness/physicalDiagnostic.ts'),formats:['es'],fileName:()=> 'run.mjs'},rolldownOptions:{external:['node:fs','node:os','node:process','node:crypto','node:readline']}}});await import(pathToFileURL(join(temporary,'run.mjs')).href);}finally{rmSync(temporary,{recursive:true,force:true});}
