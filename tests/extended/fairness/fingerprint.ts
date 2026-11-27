import {createHash} from 'node:crypto';
import {readFileSync,readdirSync} from 'node:fs';
export function fingerprint(){const files=readdirSync('src',{recursive:true}).map(String).filter(p=>/\.(ts|css)$/.test(p)).map(p=>'src/'+p).concat(['tests/extended/fairness/runtimeFixture.ts','tests/extended/fairness/runtimeHarness.ts','tests/extended/fairness/runtimeSetup.ts']).sort();const hash=createHash('sha256');files.forEach(path=>hash.update(path).update(readFileSync(path)));return hash.digest('hex');}
