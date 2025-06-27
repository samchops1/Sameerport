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
  // Simply remove the duplicate imports by not adding a banner
  // The server/vite.ts already has the correct ES module compatibility
});

console.log('✅ Build completed successfully!');
console.log('🚀 Ready for deployment');