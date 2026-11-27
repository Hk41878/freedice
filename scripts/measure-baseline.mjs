// Opt-in terminal baseline; excluded from the routine verification suite.
import process from 'node:process';
import { Buffer } from 'node:buffer';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { arch, cpus, release, tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { performance } from 'node:perf_hooks';
import { brotliCompressSync, constants, gzipSync } from 'node:zlib';
import { build } from 'vite';

const project = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const temporary = mkdtempSync(join(tmpdir(), 'freedice-baseline-'));
function sizes(bytes) {
  return { raw: bytes.length, gzip9: gzipSync(bytes, { level: 9 }).length,
    brotli5: brotliCompressSync(bytes, { params: { [constants.BROTLI_PARAM_QUALITY]: 5 } }).length };
}
function assets(directory, prefix = '') {
  return readdirSync(join(directory, prefix), { withFileTypes: true }).flatMap(entry => {
    const path = join(prefix, entry.name);
    return entry.isDirectory() ? assets(directory, path) : [{ path, ...sizes(readFileSync(join(directory, path))) }];
  });
}
const aggregate = list => list.reduce((sum, item) => ({ raw: sum.raw + item.raw,
  gzip9: sum.gzip9 + item.gzip9, brotli5: sum.brotli5 + item.brotli5 }), { raw: 0, gzip9: 0, brotli5: 0 });
const summary = samples => ({ samples, minimum: Math.min(...samples), median: [...samples].sort((a, b) => a - b)[Math.floor(samples.length / 2)], maximum: Math.max(...samples) });

// Build the actual demo and physics implementation locally, without listening on a port.
const demoDirectory = join(temporary, 'demo');
await build({ configFile: false, root: join(project, 'demo'), logLevel: 'silent', build: { outDir: demoDirectory, emptyOutDir: false } });
const physicsDirectory = join(temporary, 'physics');
await build({ configFile: false, root: project, logLevel: 'silent', build: {
  outDir: physicsDirectory, emptyOutDir: false, minify: false,
  lib: { entry: join(project, 'src/physics/createPhysics.ts'), formats: ['es'], fileName: () => 'physics.mjs' },
} });
const initialization = Array.from({ length: 5 }, () => JSON.parse(execFileSync(process.execPath, ['--input-type=module', '-e', `
  const importStart = performance.now();
  const { default: RAPIER } = await import('@dimforge/rapier3d-compat');
  const importMs = performance.now() - importStart;
  const initStart = performance.now();
  await RAPIER.init();
  console.log(JSON.stringify({ importMs, initMs: performance.now() - initStart }));
`], { cwd: project, encoding: 'utf8' })));
const { createPhysics, PHYSICS } = await import(pathToFileURL(join(physicsDirectory, 'physics.mjs')).href);
const result = await createPhysics();
if (!result.ok) throw result.error;
const simulation = result.physics;
const impulses = [
  { linear: { x: 0.0004, y: 0.0008, z: -0.0012 }, angular: { x: 0.0000015, y: 0.000001, z: -0.000001 } },
  { linear: { x: -0.0005, y: 0.0009, z: -0.0014 }, angular: { x: -0.000001, y: 0.0000015, z: 0.000001 } },
];
let physics;
try {
  simulation.launch(impulses);
  for (let i = 0; i < 120; i++) simulation.advance(PHYSICS.timestep); // warm-up
  const batches = [];
  for (let batch = 0; batch < 10; batch++) {
    simulation.launch(impulses);
    let steps = 0;
    const start = performance.now();
    for (let i = 0; i < 120; i++) steps += simulation.advance(PHYSICS.timestep);
    const elapsed = performance.now() - start;
    if (steps !== 120) throw new Error('Unexpected step count');
    batches.push(elapsed);
  }
  const totalMs = batches.reduce((sum, ms) => sum + ms, 0);
  physics = { scenario: 'two rounded dice, floor/four walls, first simulated second of each repeated fixed-impulse throw; may include sleeping',
    warmupSteps: 120, batches: 10, stepsPerBatch: 120, totalMeasuredSteps: 1200,
    batchMs: summary(batches), totalMs, meanMsPerStep: totalMs / 1200,
    scope: 'advance() plus loop overhead; excludes launch/reset, rendering, snapshots, gesture, settling/results and browser overhead' };
} finally { simulation.dispose(); }
const production = assets(join(project, 'dist'));
const demo = assets(demoDirectory);
const rapierSource = readFileSync(join(project, 'node_modules/@dimforge/rapier3d-compat/dist/rapier.mjs'));
const encodedWasm = rapierSource.toString().match(/["'](AGFzbQ[A-Za-z0-9+/=]+)["']/)?.[1];
const manifest = JSON.parse(readFileSync(join(project, 'package.json'), 'utf8'));
const report = {
  versions: { runtime: manifest.dependencies, development: manifest.devDependencies },
  rapierEmbeddedWasm: encodedWasm ? { scope: 'decoded embedded binary, not an additional network asset', ...sizes(Buffer.from(encodedWasm, 'base64')) } : null,
  measuredAt: new Date().toISOString(), environment: { node: process.version, platform: process.platform, architecture: arch(), osRelease: release(), cpu: cpus()[0]?.model },
  method: { sizeUnit: 'bytes; compressed totals sum independent per-file streams (no archive overhead)', compression: 'gzip level 9; Brotli quality 5',
    initialization: '5 fresh Node processes; timed package import and init separately, excluding process startup; OS/filesystem caches may be warm',
    caveat: 'terminal measurements, not browser cold-start, browser FPS or mobile timings', temporaryArtifacts: temporary },
  production: { scope: 'complete packaged runtime JS chunks plus declarations; runtime transfer totals exclude declarations', files: production,
    js: aggregate(production.filter(file => file.path.endsWith('.js'))), allFiles: aggregate(production) },
  demo: { scope: 'full static demo including Three.js and embedded Rapier WASM', files: demo, allFiles: aggregate(demo),
    warning: 'demo JS exceeds default 500 kB chunk warning threshold' },
  rapierPackageEntry: { path: 'node_modules/@dimforge/rapier3d-compat/dist/rapier.mjs', ...sizes(rapierSource) },
  rapierImportMs: summary(initialization.map(item => item.importMs)), rapierInitMs: summary(initialization.map(item => item.initMs)), physics,
};
console.log(JSON.stringify(report, null, 2));
rmSync(temporary, { recursive: true, force: true });
