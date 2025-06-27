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
  // Replace __dirname and __filename with ES module equivalents
  define: {
    '__dirname': 'import.meta.dirname',
    '__filename': 'import.meta.filename'
  }
});

console.log('✅ Build completed successfully!');
console.log('🚀 Ready for deployment');