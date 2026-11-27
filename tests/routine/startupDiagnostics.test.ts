import {test,expect} from 'vitest';
import {startupSummary} from '../../demo/diagnostics/startup';
test('twenty raw navigation samples use nearest-rank P95',()=>{
 const raw=Array.from({length:20},(_,i)=>({initializeMs:i+1,openToTwoFramesMs:(i+1)*2,navigationToReadyRafMs:(i+1)*3,firstContentfulPaintMs:null,navigationType:'reload',transferBytes:null}));
 const summary=startupSummary(raw);
 expect(summary.count).toBe(20);expect(summary.raw).toEqual(raw);expect(summary.initializeP95Ms).toBe(19);expect(summary.openToTwoFramesP95Ms).toBe(38);expect(summary.navigationToReadyRafP95Ms).toBe(57);
});
