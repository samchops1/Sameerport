#!/usr/bin/env node
// Build script with comprehensive ES module compatibility
import { build as viteBuild } from 'vite';
import { build as esbuild } from 'esbuild';
import fs from 'fs';
import path from 'path';

console.log('Starting deployment build...');

try {
  // Build frontend
  console.log('Building frontend...');
  await viteBuild({
    logLevel: 'warn',
    build: {
      outDir: 'dist/public'
    }
  });

  // Build backend with ES module compatibility
  console.log('Building backend with ES module support...');
  await esbuild({
    entryPoints: ['server/index.ts'],
    bundle: true,
    platform: 'node',
    format: 'esm',
    outfile: 'dist/index.js',
    packages: 'external',
    target: 'node20',
    minify: false,
    banner: {
      js: `
import { fileURLToPath } from 'url';
import { dirname } from 'path';
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
      `.trim()
    }
  });

  // Additional fix for any remaining __dirname references
  console.log('Applying final ES module fixes...');
  let content = fs.readFileSync('dist/index.js', 'utf8');

  // Replace any remaining __dirname references that might have been missed
  content = content.replace(
    /(?<!const\s+)__dirname/g,
    'dirname(fileURLToPath(import.meta.url))'
  );

  content = content.replace(
    /(?<!const\s+)__filename/g,
    'fileURLToPath(import.meta.url)'
  );

  fs.writeFileSync('dist/index.js', content);

  // Step 5: Copy package.json for production dependencies
  console.log('📦 Copying package.json for production...');
  const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
  const prodPackageJson = {
    name: packageJson.name,
    version: packageJson.version,
    type: "module",
    main: "index.js",
    engines: packageJson.engines,
    dependencies: packageJson.dependencies
  };

  fs.writeFileSync('dist/package.json', JSON.stringify(prodPackageJson, null, 2));

  console.log('Build completed successfully');
  console.log('🎉 Deployment build process completed successfully!');
  console.log('📝 Production files ready in dist/ directory');

} catch (error) {
  console.error('Build failed:', error);
  process.exit(1);
}