import { openPeers } from './openPeers';
import { FreeDice } from '../../src/index';
import type { RollPacket } from '../../src/index';
import { internalRuntime } from '../../src/core/controller';
import { createSimulatedTransport } from './transport';
import './harness.css';
const cells=[...document.querySelectorAll<HTMLElement>('.mount')];
const labels=[...document.querySelectorAll<HTMLOutputElement>('article>output')];
const status=document.querySelector<HTMLOutputElement>('#stats')!;
const panel=document.querySelector<HTMLElement>('#controls')!;
const peers:FreeDice[]=[];
let controller=0,epoch=0,disposed=false,busy=false,raf=0,lastStats=0,started=performance.now();
const transport=createSimulatedTransport((target,payload)=>{const result=peers[target]?.receive(payload);if(result==='malformed'||result==='invalid-transition')labels[target]!.textContent=`Rejected: ${result}`;});
const makePeer=(index:number)=>{
  const dice=new FreeDice({container:cells[index]!,mode:index===controller?'controller':'spectator',sound:false,persistence:{key:`multiplayer-harness:player-${index+1}`}});
  dice.on('replication',(packet:RollPacket)=>{if(disposed||index!==controller)return;const payload=JSON.stringify(packet);peers.forEach((_peer,i)=>{if(i!==index)transport.send(i,payload);});});
  dice.on('result',result=>{labels[index]!.textContent=`AUTHORITATIVE ${result.id.slice(-8)}: ${result.values.join('+')}=${result.total}`;});
  dice.on('spectatorResult',value=>{labels[index]!.textContent=`SPECTATOR ${value.result.id.slice(-8)}: ${value.result.total}`;});
  dice.on('playbackError',value=>{labels[index]!.textContent=`Playback ${value.reason}; waiting for keyframe`;});
  dice.on('error',error=>{labels[index]!.textContent=`${error.message}. Use Open all / recover to reset.`;});
  return dice;
};
const fit=(index:number)=>{
  const glass=cells[index]!.querySelector<HTMLElement>('[data-freedice]')?.shadowRoot?.querySelector<HTMLElement>('.fd-glass');
  if(glass)glass.style.height='100%';
};
const fresh=()=>{peers[controller]?.getPlaybackSnapshot();};
const handoff=async(next:number)=>{
  if(disposed||busy)return;busy=true;controller=next;epoch++;transport.clear();
  try{
    await Promise.all(peers.map((peer,index)=>peer.setAuthority({sessionId:'local-harness',controllerId:`player-${next+1}`,epoch},index===next?'controller':'spectator')));
    await Promise.all(peers.map(peer=>peer.open()));
    peers.forEach((peer,index)=>{fit(index);internalRuntime.get(peer)?.debug.allowScroll([panel]);labels[index]!.textContent=index===controller?'Controller: swipe or pull back':'Read-only spectator';});fresh();
  }catch(error){status.textContent=String(error);}finally{busy=false;}
};
const handlers:[Element,string,EventListener][]=[];
const listen=(selector:string,event:string,handler:EventListener)=>{const element=document.querySelector(selector)!;element.addEventListener(event,handler);handlers.push([element,event,handler]);};
listen('#controller','change',event=>{void handoff(Number((event.target as HTMLSelectElement).value));});
for(const [id,key,max,scale] of [['latency','latencyMs',2000,1],['jitter','jitterMs',300,1],['drop','drop',100,.01],['duplicate','duplicate',100,.01]] as const){
  listen(`#${id}`,'change',event=>{const input=event.target as HTMLInputElement;const value=input.valueAsNumber;if(Number.isFinite(value))transport.options[key]=Math.max(0,Math.min(max,value))*scale;});
}
listen('#pause','change',event=>{transport.options.paused=(event.target as HTMLInputElement).checked;if(!transport.options.paused)fresh();});
listen('#resync','click',fresh);
listen('#open','click',()=>{void openPeers(peers).then(()=>{peers.forEach((_peer,index)=>{labels[index]!.textContent=index===controller?'Controller: swipe or pull back':'Read-only spectator';});fresh();}).catch(error=>{status.textContent=String(error);});});
listen('#join','click',()=>{void (async()=>{
  if(busy||disposed)return;busy=true;
  const index=(controller+1)%4;peers[index]!.destroy();peers[index]=makePeer(index);
  try{await peers[index]!.setAuthority({sessionId:'local-harness',controllerId:`player-${controller+1}`,epoch},'spectator');await peers[index]!.open();fit(index);internalRuntime.get(peers[index]!)?.debug.allowScroll([panel]);fresh();}
  catch(error){labels[index]!.textContent=String(error);}finally{busy=false;}
})();});
const cleanup=()=>{if(disposed)return;disposed=true;cancelAnimationFrame(raf);clearInterval(keyframes);transport.dispose();peers.forEach(peer=>peer.destroy());handlers.forEach(([node,event,handler])=>node.removeEventListener(event,handler));window.removeEventListener('pagehide',cleanup);status.textContent='Disposed; reload to restart.';};
listen('#destroy','click',cleanup);
const keyframes=setInterval(()=>{if(!disposed&&!busy)fresh();},1000);
const tick=(time:number)=>{if(disposed)return;transport.flush();if(time-lastStats>500){const seconds=Math.max(.001,(time-started)/1000);status.textContent=`Epoch ${epoch}; queue ${transport.queued}/256; delivered ${transport.stats.delivered}; dropped ${transport.stats.dropped}; actual fan-out JSON ${(transport.stats.sentBytes/seconds/1024).toFixed(1)} KiB/s (includes duplicates/keyframes; no network framing)`;lastStats=time;}raf=requestAnimationFrame(tick);};
void (async()=>{try{for(let i=0;i<4;i++)peers.push(makePeer(i));await handoff(0);started=performance.now();raf=requestAnimationFrame(tick);}catch(error){status.textContent=String(error);cleanup();}})();
window.addEventListener('pagehide',cleanup,{once:true});import.meta.hot?.dispose(cleanup);
