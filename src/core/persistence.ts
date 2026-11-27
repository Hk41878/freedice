import type { RollResult } from '../results/rollSession';

export interface StorageAdapter {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}
export type PersistenceOptions = Readonly<{ key: string; storage?: StorageAdapter }>;
export type PersistenceConfig = false | PersistenceOptions;
const PREFIX = 'freedice:v1:';
export function validatePersistence(value: unknown): PersistenceConfig {
  if (value === false) return false;
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new TypeError('Invalid persistence options');
  const input = value as Record<string, unknown>;
  if (Object.keys(input).some(key => key !== 'key' && key !== 'storage')
    || typeof input['key'] !== 'string' || !input['key'].trim() || input['key'] !== input['key'].trim() || input['key'].length > 160) throw new TypeError('Persistence requires a stable, nonempty key (maximum 160 characters)');
  const storage = input['storage'] as StorageAdapter | undefined;
  if (storage !== undefined && (!storage || typeof storage.getItem !== 'function' || typeof storage.setItem !== 'function')) throw new TypeError('Invalid persistence storage adapter');
  return Object.freeze({ key: input['key'], ...(storage === undefined ? {} : { storage }) });
}
/** Untrusted local display cache. Never supplies a physical launch, seed or result event. */
export function createResultStore(config: PersistenceConfig, fallback: () => StorageAdapter | undefined,
  report: (error: Error) => void = () => {}) {
  const guarded = <T>(operation: (storage: StorageAdapter, key: string) => T): T | undefined => {
    if (!config) return undefined;
    try {
      const storage = config.storage ?? fallback();
      if (!storage) throw new Error('Local result storage is unavailable');
      return operation(storage, PREFIX + config.key);
    } catch (cause) { report(cause instanceof Error ? cause : new Error(String(cause))); return undefined; }
  };
  return {
    read(): RollResult | undefined {
      return guarded((storage, key) => {
        const raw = storage.getItem(key);
        if (raw === null) return undefined;
        if (typeof raw !== 'string' || raw.length > 1024) throw new Error('Invalid saved FreeDice record');
        const value: unknown = JSON.parse(raw);
        if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Invalid saved FreeDice record');
        const record = value as Record<string, unknown>;
        const faces = record['values'];
        if (record['version'] !== 1 || typeof record['id'] !== 'string' || !record['id'] || record['id'].length > 200
          || !Array.isArray(faces) || faces.length !== 2 || !faces.every(face => Number.isInteger(face) && face >= 1 && face <= 6)
          || record['total'] !== faces[0] + faces[1]) throw new Error('Invalid saved FreeDice record');
        const values = Object.freeze([faces[0] as number, faces[1] as number] as const);
        return Object.freeze({ id: record['id'], values, total: values[0] + values[1] });
      });
    },
    write(result: RollResult): void {
      guarded((storage, key) => storage.setItem(key, JSON.stringify({ version: 1, id: result.id, values: result.values, total: result.total })));
    },
  };
}
