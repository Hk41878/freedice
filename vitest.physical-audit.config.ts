import {defineConfig} from 'vitest/config';
export default defineConfig({test:{environment:'node',include:['tests/extended/fairness/persistenceAudit.test.ts'],testTimeout:30000}});
