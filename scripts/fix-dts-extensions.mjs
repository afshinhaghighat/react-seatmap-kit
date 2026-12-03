#!/usr/bin/env node
// tsc emits extensionless relative imports in .d.ts files. Consumers using
// "moduleResolution": "node16"/"nodenext" need explicit ".js" extensions.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const dir = new URL('../dist/', import.meta.url).pathname;
for (const file of readdirSync(dir).filter((f) => f.endsWith('.d.ts'))) {
  const path = join(dir, file);
  const src = readFileSync(path, 'utf8');
  const out = src.replace(/(from\s+['"])(\.{1,2}\/[^'"]+?)(?<!\.js)(['"])/g, '$1$2.js$3');
  if (out !== src) writeFileSync(path, out);
}
