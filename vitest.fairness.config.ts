import { defineConfig } from 'vitest/config';
export default defineConfig({test:{environment:'node',include:['tests/extended/fairness/certification.test.ts'],fileParallelism:false,testTimeout:3600000,hookTimeout:30000}});
