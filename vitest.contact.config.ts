import {defineConfig} from 'vitest/config';
export default defineConfig({test:{environment:'node',include:['tests/extended/fairness/contactAudit.test.ts'],testTimeout:180000,fileParallelism:false}});
