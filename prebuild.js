#!/usr/bin/env node
// Pre-build script to prepare esbuild with ES module compatibility
import fs from 'fs';

// Create a temporary esbuild command that includes ES module fixes
const originalEsbuildArgs = process.argv.slice(2);
const enhancedArgs = [
  ...originalEsbuildArgs,
  '--define:__dirname=import.meta.dirname',
  '--define:__filename=import.meta.filename',
  '--target=node20'
];

console.log('Running esbuild with ES module compatibility...');
console.log('Arguments:', enhancedArgs.join(' '));

// Import and run esbuild directly
import { build } from 'esbuild';

const config = {
  entryPoints: ['server/index.ts'],
  bundle: true,
  platform: 'node',
  format: 'esm',
  outdir: 'dist',
  packages: 'external',
  target: 'node20',
  define: {
    '__dirname': 'import.meta.dirname',
    '__filename': 'import.meta.filename'
  }
};

try {
  await build(config);
  console.log('ES module compatible build completed successfully');
} catch (error) {
  console.error('Build failed:', error);
  process.exit(1);
}