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
  target: 'node20',
  // Use Node.js 20.11+ native import.meta.dirname when available
  define: {
    '__dirname': 'import.meta.dirname',
    '__filename': 'import.meta.filename'
  }
});

console.log('✅ Build completed successfully!');
console.log('🚀 Ready for deployment');