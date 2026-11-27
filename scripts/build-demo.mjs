import { build } from 'vite';
import process from 'node:process';
import { fileURLToPath, URL } from 'node:url';
import { resolve } from 'node:path';
const project = fileURLToPath(new URL('../', import.meta.url));
await build({ configFile: false, root: resolve(project, 'demo'), build: {
  outDir: resolve(project, process.argv[2] ?? 'build/demo'), emptyOutDir: false,
  rolldownOptions: { input: { playground: resolve(project, 'demo/playground/index.html'), diagnostics: resolve(project, 'demo/diagnostics/index.html'), demo: resolve(project, 'demo/index.html'), multiplayer: resolve(project, 'demo/multiplayer/index.html') } },
} });
