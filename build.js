#!/usr/bin/env node

import { build as viteBuild } from 'vite';
import { build as esbuild } from 'esbuild';

console.log('🔨 Building frontend...');
await viteBuild();

console.log('🔨 Building backend with ES module compatibility...');
await esbuild({
  entryPoints: ['server/index.ts'],
  bundle: true,
  platform: 'node',
  format: 'esm',
  outdir: 'dist',
  packages: 'external',
  target: 'node18',
  // Banner to inject ES module compatibility at the top of the bundle
  banner: {
    js: `import { fileURLToPath } from 'url';
import { dirname } from 'path';
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);`
  }
});

console.log('✅ Build completed successfully!');
console.log('🚀 Ready for deployment');