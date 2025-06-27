#!/usr/bin/env node
import { build } from 'esbuild';
import fs from 'fs';

console.log('Creating deployment build...');

// Clean build directory
if (fs.existsSync('dist')) {
  fs.rmSync('dist', { recursive: true, force: true });
}
fs.mkdirSync('dist', { recursive: true });

// Build with esbuild - keep all packages external to avoid import conflicts
await build({
  entryPoints: ['server/index.ts'],
  bundle: true,
  platform: 'node',
  format: 'esm',
  outfile: 'dist/index.js',
  packages: 'external',
  target: 'node20',
  minify: false,
  banner: {
    js: `import { fileURLToPath } from 'url';
import { dirname } from 'path';
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);`
  }
});

// Read and fix the built file
let content = fs.readFileSync('dist/index.js', 'utf8');

// Replace __dirname usage with our defined variables
content = content.replace(/\bprocess\.cwd\(\)/g, '__dirname');

fs.writeFileSync('dist/index.js', content);

// Create production package.json
const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
fs.writeFileSync('dist/package.json', JSON.stringify({
  name: pkg.name,
  version: pkg.version,
  type: "module",
  main: "index.js",
  engines: { "node": ">=20.0.0" },
  dependencies: pkg.dependencies
}, null, 2));

console.log('Deployment build completed');