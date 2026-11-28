import { FreeDice } from '../src/index';
import './style.css';
const button=document.getElementById('try-dice') as HTMLButtonElement;
let dice:FreeDice|undefined;
button.addEventListener('click',async()=>{
  try {
    dice ??= new FreeDice({sound:true});
    await dice.open();
  } catch(error) {
    button.textContent='Unable to open dice — try the playground';
    console.error(error);
  }
});
window.addEventListener('pagehide',()=>dice?.destroy(),{once:true});
