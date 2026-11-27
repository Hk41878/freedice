import {defineConfig} from 'vitest/config';
export default defineConfig({test:{environment:'node',include:['tests/extended/fairness/prototypeAudit.test.ts'],fileParallelism:false,testTimeout:30000}});
