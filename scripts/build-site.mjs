import {build} from 'vite';
import {readFileSync,writeFileSync,renameSync,rmSync,existsSync} from 'node:fs';
import {resolve,join} from 'node:path';
const root=resolve('.'),out=join(root,'build/site');
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const inline=s=>escape(s).replace(/`([^`]+)`/g,'<code>$1</code>').replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/\[([^\]]+)\]\(([^)]+)\)/g,(_m,label,url)=>'<a href="'+url+'">'+label+'</a>');
function render(md){let html='',fence=false,table=false,list=false;
 for(const line of md.split('\n')){
  if(line.startsWith('```')){if(table){html+='</tbody></table>';table=false}if(list){html+='</ul>';list=false}html+=fence?'</code></pre>':'<pre><code>';fence=!fence;continue}
  if(fence){html+=escape(line)+'\n';continue}
  if(/^\|.+\|$/.test(line)){if(/^\|[-:| ]+\|$/.test(line))continue;if(!table){html+='<table><tbody>';table=true}html+='<tr>'+line.slice(1,-1).split('|').map(cell=>'<td>'+inline(cell.trim())+'</td>').join('')+'</tr>';continue}
  if(table){html+='</tbody></table>';table=false}
  if(line.startsWith('- ')){if(!list){html+='<ul>';list=true}html+='<li>'+inline(line.slice(2))+'</li>';continue}
  if(list){html+='</ul>';list=false}
  const h=line.match(/^(#{1,6}) (.+)$/);if(h){const n=h[1].length,id=h[2].toLowerCase().replace(/[^a-z0-9 -]/g,'').replace(/ +/g,'-');html+=`<h${n} id="${id}">${inline(h[2])}</h${n}>`;continue}
  if(line.trim())html+='<p>'+inline(line)+'</p>';
 }if(table)html+='</tbody></table>';if(list)html+='</ul>';if(fence)html+='</code></pre>';return html}
const guide=readFileSync(join(root,'GUIDE.md'),'utf8');
const page=`<!doctype html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#102a29"><meta name="description" content="FreeDice complete public API and integration guide"><title>FreeDice Documentation</title></head><body><a class="skip" href="#content">Skip to documentation</a><header><a class="brand" href="/">FreeDice</a><nav aria-label="Primary"><a href="/">Home</a><a href="/demo/">Playground</a></nav></header><div class="layout"><aside><strong>Guide</strong><a href="#fairness-and-release-limitations">Fairness & limits</a><a href="#installation-and-local-use">Installation</a><a href="#simple-standalone-integration">Quick start</a><a href="#methods-and-getters">API</a><a href="#complete-supported-configuration">Configuration</a><a href="#persistence">Persistence</a><a href="#transport-independent-multiplayer-integration">Multiplayer</a><a href="#event-reference">Events</a><a href="#m05-b02-runtime-diagnostics-and-fallback">Fallback</a></aside><main id="content" class="content">${render(guide)}<p class="end"><a href="/demo/">Open the playground →</a></p></main></div><script type="module" src="./main.ts"></script></body></html>`;
writeFileSync(join(root,'website/docs/index.html'),page);
await build({configFile:false,root,build:{outDir:out,emptyOutDir:true,target:'es2022',rolldownOptions:{input:{home:join(root,'website/index.html'),demo:join(root,'website/demo/index.html'),docs:join(root,'website/docs/index.html')}}}});
const staged=join(out,'website');for(const name of ['index.html','demo','docs']){if(existsSync(join(out,name)))rmSync(join(out,name),{recursive:true,force:true});renameSync(join(staged,name),join(out,name))}rmSync(staged,{recursive:true,force:true});writeFileSync(join(out,'CNAME'),'freedice.aclub.it\n');
console.log('Built site:',out,'(404.html is intentionally absent; deployment must preserve the existing remote page)');
