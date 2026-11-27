import {defineConfig} from 'vitest/config';
export default defineConfig({test:{environment:'node',include:['tests/extended/fairness/prototypeCohorts.test.ts'],fileParallelism:false,testTimeout:3600000}});
