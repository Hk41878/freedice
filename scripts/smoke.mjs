import assert from 'node:assert/strict';
import { REVISION, Vector3 } from 'three';
import RAPIER from '@dimforge/rapier3d-compat';
import { foundationBuild } from '../dist/freedice.js';
assert.equal(foundationBuild, true);
assert.equal(new Vector3(1, 2, 3).lengthSq(), 14);
await RAPIER.init();
assert.equal(typeof RAPIER.version(), 'string');
console.log(`PASS: Three.js r${REVISION}, Rapier ${RAPIER.version()} WASM initialized; built ESM imported.`);
