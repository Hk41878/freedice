import {defineConfig} from 'vitest/config';
export default defineConfig({test:{environment:'node',include:['tests/extended/fairness/abFocus.test.ts'],testTimeout:1800000,fileParallelism:false}});
