import {execFileSync} from 'node:child_process';
import {existsSync,writeFileSync} from 'node:fs';
import process from 'node:process';
import {fingerprint} from '../tests/extended/fairness/fingerprint.ts';
const path='docs/fairness-M07-v2-parity.json';
if(existsSync(path))throw new Error('Preserve existing parity evidence before another run');
execFileSync(process.execPath,['node_modules/vitest/vitest.mjs','run','tests/routine/fairnessParity.test.ts'],{stdio:'inherit'});
writeFileSync(path,JSON.stringify({passed:true,fingerprint:fingerprint(),tests:'54 strata plus six independent-instance replay pairs',command:'node scripts/check-fairness-parity.mjs',limitations:'DOM/renderer doubles; no hardware browser layout verification'},null,2));
