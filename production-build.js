#!/usr/bin/env node
import { build } from 'esbuild';
import fs from 'fs';

console.log('Creating production build...');

// Clean dist directory
if (fs.existsSync('dist')) {
  fs.rmSync('dist', { recursive: true, force: true });
}
fs.mkdirSync('dist', { recursive: true });

// Build with minimal configuration
await build({
  entryPoints: ['server/index.ts'],
  bundle: true,
  platform: 'node',
  format: 'esm',
  outfile: 'dist/index.js',
  packages: 'external',
  target: 'node20',
  minify: false
});

// Fix the generated file
let content = fs.readFileSync('dist/index.js', 'utf8');

// Remove problematic variable declarations
content = content.replace(/var __filename,/g, 'var');
content = content.replace(/var __dirname2,/g, 'var');
content = content.replace(/,\s*__filename,/g, ',');
content = content.replace(/,\s*__dirname2,/g, ',');

// Remove problematic assignments
content = content.replace(/__filename = fileURLToPath\(import\.meta\.url\);/g, '// removed');
content = content.replace(/__dirname2 = path\.dirname\(__filename\);/g, '// removed');

// Add ES module compatibility at the top
const esHeader = `import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

`;

// Prepend the header
content = esHeader + content;

// Replace all __dirname2 references with __dirname
content = content.replace(/\b__dirname2\b/g, '__dirname');

fs.writeFileSync('dist/index.js', content);

// Create package.json
const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
fs.writeFileSync('dist/package.json', JSON.stringify({
  name: pkg.name,
  version: pkg.version,
  type: "module",
  main: "index.js",
  engines: { "node": ">=20.0.0" },
  dependencies: pkg.dependencies
}, null, 2));

console.log('Production build completed');