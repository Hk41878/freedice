import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

async function visit(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) await visit(path);
    else if (entry.isFile() && entry.name.endsWith('.d.ts')) {
      const source = await readFile(path, 'utf8');
      const output = source.replace(/((?:from\s*|import\s*\()\s*['"])(\.{1,2}(?:\/[^'"]*)?)(['"])/g,
        (_match, before, specifier, after) => {
          const resolved = specifier === '.' ? './index.js' : specifier;
          return `${before}${/\.[a-z\d]+$/i.test(resolved) ? resolved : `${resolved}.js`}${after}`;
        });
      if (output !== source) await writeFile(path, output);
    }
  }
}

await visit('dist');
