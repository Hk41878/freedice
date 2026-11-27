import {test,expect,vi} from 'vitest';
import {reopenDiagnostic,acceptFrameMeasurement} from '../../demo/diagnostics/recovery';
test('diagnostic recovery supports repeated closed/result/error cycles and shows unrecoverable state',async()=>{
 const instance={state:'closed',reset:vi.fn(()=>{instance.state='ready';return true;}),close:vi.fn(()=>{instance.state='closed';return true;}),open:vi.fn(async()=>{instance.state='ready';return true;})};
 for(let i=0;i<12;i++){instance.state=i===6?'error':i%2?'closed':'result';await reopenDiagnostic(instance);expect(instance.state).toBe('ready');}
 expect(instance.reset).toHaveBeenCalledTimes(1);instance.state='destroyed';await expect(reopenDiagnostic(instance)).rejects.toThrow('reload');
});
test('successful frame report clears prior failure and retains other measurements',()=>{
 const report:Record<string,unknown>={frameError:'timeout',initializeMs:27};acceptFrameMeasurement(report,{frames:600});expect(report).toEqual({initializeMs:27,activeFrames:{frames:600}});
});
