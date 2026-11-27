import { describe,it,expect } from 'vitest';
import ts from 'typescript';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { FreeDice } from '../../src/index';
import { exportConfiguration,importConfiguration,integrationCode } from '../../demo/playground/sharing';
describe('playground exchange',()=>{
 it('round trips all applied public settings and scoped persistence',()=>{const dice=new FreeDice({diceColor:'#aa3344',diceSizeMm:18,persistence:{key:'my-game'},physics:{massGrams:7},showContinue:false});try{expect(importConfiguration(exportConfiguration(dice.config))).toEqual(dice.config);}finally{dice.destroy();}});
 it.each(['[]','null','{"container":{}}','{"experimentalDemoProfile":"experimental-3"}','{"mode":"spectator"}','{"physics":{"friction":0,"linearDamping":0}}','{"persistence":{"key":"x","storage":{}}}','{"__proto__":{}}','{"volume":2}','{"diceCount":4}'])('rejects unsafe or unsupported import %s',text=>{expect(()=>importConfiguration(text)).toThrow();});
 it('rejects oversized and malformed input without mutating independent settings',()=>{const dice=new FreeDice();try{expect(()=>importConfiguration(' '.repeat(65537))).toThrow();expect(()=>importConfiguration('{')).toThrow();expect(dice.config.diceSizeMm).toBe(16);}finally{dice.destroy();}});
 it.each(['js','ts'] as const)('generates valid %s standalone and multiplayer syntax',language=>{const dice=new FreeDice();try{for(const multiplayer of [false,true]){const code=integrationCode(exportConfiguration(dice.config),language,multiplayer);const source=ts.createSourceFile(`example.${language}`,code,ts.ScriptTarget.ES2022,true,language==='ts'?ts.ScriptKind.TS:ts.ScriptKind.JS);const result=ts.transpileModule(source.text,{fileName:`example.${language}`,reportDiagnostics:true,compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext,allowJs:true}});expect(result.diagnostics).toEqual([]);expect(code).not.toMatch(/https?:|freedice-working/);expect(code).toContain('dice.destroy()');}}finally{dice.destroy();}});
 it('type checks both generated TypeScript integrations against the actual public API',()=>{
  const folder=mkdtempSync(join(tmpdir(),'freedice-code-')),dice=new FreeDice();
  try{const files=[false,true].map((multiplayer,index)=>{const file=join(folder,`example${index}.ts`);writeFileSync(file,integrationCode(exportConfiguration(dice.config),'ts',multiplayer).replace('./freedice/freedice.js',resolve('dist/index.js')));return file;});
   const program=ts.createProgram(files,{strict:true,noEmit:true,skipLibCheck:true,target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext,moduleResolution:ts.ModuleResolutionKind.Bundler,types:[],lib:['lib.es2022.d.ts','lib.dom.d.ts']});
   expect(ts.getPreEmitDiagnostics(program).map(d=>ts.flattenDiagnosticMessageText(d.messageText,' '))).toEqual([]);
  }finally{dice.destroy();rmSync(folder,{recursive:true,force:true});}
 });

});
