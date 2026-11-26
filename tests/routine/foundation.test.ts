import { expect, test } from 'vitest';
import { foundationBuild } from '../../src/index';

test('temporary entry is available through TypeScript module imports', () => {
  expect(foundationBuild).toBe(true);
});
