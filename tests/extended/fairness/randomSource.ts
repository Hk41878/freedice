import { createHash } from 'node:crypto';
/** Test-only deterministic hash-counter words; never replaces production browser RNG. */
export function seededWords(seed:string){let counter=0,offset=32,block=Buffer.alloc(32);return ()=>{if(offset===32){block=createHash('sha256').update(`${seed}:${counter++}`).digest();offset=0;}const word=block.readUInt32LE(offset);offset+=4;return word;};}
