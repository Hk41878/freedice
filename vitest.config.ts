import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/routine/**/*.test.ts'],
    passWithNoTests: false,
  },
});
