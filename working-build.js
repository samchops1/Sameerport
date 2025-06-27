#!/usr/bin/env node
import { build } from 'esbuild';
import fs from 'fs';

console.log('Creating working production build...');

// Clean and build
if (fs.existsSync('dist')) {
  fs.rmSync('dist', { recursive: true, force: true });
}
fs.mkdirSync('dist', { recursive: true });

// Build without any banners to avoid conflicts
await build({
  entryPoints: ['server/index.ts'],
  bundle: true,
  platform: 'node',
  format: 'esm',
  outfile: 'dist/index.js',
  packages: 'external',
  target: 'node20'
});

// Read the built file and completely clean it
let content = fs.readFileSync('dist/index.js', 'utf8');

// Remove ALL existing import statements that might cause conflicts
const lines = content.split('\n');
const cleanedLines = [];
let inImportBlock = false;

for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  
  // Skip any line that starts with import
  if (line.trim().startsWith('import ')) {
    continue;
  }
  
  // Also remove any variable declarations that might conflict
  if (line.includes('var __filename') || line.includes('var __dirname')) {
    continue;
  }
  
  // Remove assignments that might conflict
  if (line.includes('__filename = fileURLToPath') || line.includes('__dirname2 = path.dirname')) {
    continue;
  }
  
  cleanedLines.push(line);
}

// Add clean ES module header
const esModuleHeader = `import { fileURLToPath } from 'url';
import { dirname } from 'path';

// ES Module compatibility
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

`;

// Combine header with cleaned content
const finalContent = esModuleHeader + cleanedLines.join('\n');

// Replace any remaining __dirname2 references
const finalFixed = finalContent.replace(/\b__dirname2\b/g, '__dirname');

fs.writeFileSync('dist/index.js', finalFixed);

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

console.log('Working production build completed');