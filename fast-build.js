#!/usr/bin/env node
// Fast build script optimized for deployment
import { build as viteBuild } from 'vite';
import { build as esbuild } from 'esbuild';

console.log('Starting optimized deployment build...');

try {
  // Build frontend with reduced output
  console.log('Building frontend (optimized)...');
  await viteBuild({
    logLevel: 'warn',
    build: {
      minify: 'esbuild',
      rollupOptions: {
        output: {
          manualChunks: undefined
        }
      }
    }
  });

  // Build backend with ES module compatibility
  console.log('Building backend with ES module support...');
  await esbuild({
    entryPoints: ['server/index.ts'],
    bundle: true,
    platform: 'node',
    format: 'esm',
    outdir: 'dist',
    packages: 'external',
    target: 'node20',
    minify: true,
    define: {
      '__dirname': 'import.meta.dirname',
      '__filename': 'import.meta.filename'
    },
    logLevel: 'warning'
  });

  console.log('Deployment build completed successfully');
  process.exit(0);
  
} catch (error) {
  console.error('Build failed:', error);
  process.exit(1);
}