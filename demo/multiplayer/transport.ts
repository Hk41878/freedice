/** Demo-only lossy in-memory transport. Networking/authorization are deliberately external. */
export function createSimulatedTransport(deliver:(target:number,payload:string)=>void, clock:()=>number=()=>performance.now(), random:()=>number=Math.random) {
  let queue:{target:number;payload:string;at:number}[]=[],disposed=false;
  const stats={sentBytes:0,scheduled:0,delivered:0,dropped:0};
  const options={latencyMs:60,jitterMs:30,drop:0,duplicate:0,paused:false};
  return {options,stats,get queued(){return queue.length;},
    send(target:number,payload:string){
      if(disposed)return;
      const bytes=new TextEncoder().encode(payload).length;
      if(bytes>32768||options.paused||random()<options.drop){stats.dropped++;return;}
      const enqueue=()=>{if(queue.length>=256){stats.dropped++;return;}queue.push({target,payload,at:clock()+Math.max(0,options.latencyMs+(random()*2-1)*options.jitterMs)});stats.sentBytes+=bytes;stats.scheduled++;};
      enqueue();if(random()<options.duplicate)enqueue();
    },
    flush(){if(disposed)return;const now=clock();const due=queue.filter(item=>item.at<=now).sort((a,b)=>a.at-b.at);queue=queue.filter(item=>item.at>now);for(const item of due){if(disposed)break;deliver(item.target,item.payload);stats.delivered++;}},
    clear(){queue=[];},dispose(){disposed=true;queue=[];},
  };
}
