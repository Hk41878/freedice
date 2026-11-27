// Local gzip production diagnostics. No dependencies, external services or tunnel.
import { URL } from 'node:url';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { gzipSync } from 'node:zlib';
import process from 'node:process';
const root=resolve('build/demo'),cache=new Map();
const types={'.js':'text/javascript','.css':'text/css','.html':'text/html','.json':'application/json'};
const server=createServer(async(req,res)=>{
  try{
    const url=new URL(req.url,'http://localhost');
    const decoded=decodeURIComponent(url.pathname);
    const candidate=resolve(root,`.${decoded}`);
    const path=decoded==='/'?resolve(root,'index.html'):
      (extname(candidate)===''?resolve(candidate,'index.html'):candidate);
    if(!path.startsWith(root+sep)){res.writeHead(403);res.end();return;}
    let asset=cache.get(path);
    if(!asset){const raw=await readFile(path);asset={raw,gzip:gzipSync(raw,{level:9})};cache.set(path,asset);}
    const compressed=/\bgzip\b/.test(req.headers['accept-encoding']??'');
    res.writeHead(200,{'content-type':types[extname(path)]??'application/octet-stream','cache-control':'no-store','vary':'Accept-Encoding',...(compressed?{'content-encoding':'gzip'}:{})});
    res.end(compressed?asset.gzip:asset.raw);
  }catch{res.writeHead(404);res.end('Build with npm run build:demo first');}
});
const host=process.argv.includes('--lan')?'0.0.0.0':'127.0.0.1';
server.on('error',error=>{console.error(error.message);process.exitCode=1;});
server.listen(3010,host,()=>console.log(`Local gzip diagnostics: http://${host}:3010/diagnostics/ (Ctrl-C stops)`));
