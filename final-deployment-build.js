#!/usr/bin/env node
import { build } from 'esbuild';
import fs from 'fs';
import path from 'path';

console.log('Building final deployment version...');

// Clean dist directory
if (fs.existsSync('dist')) {
  fs.rmSync('dist', { recursive: true, force: true });
}
fs.mkdirSync('dist', { recursive: true });

// Build backend without any banner that could conflict
await build({
  entryPoints: ['server/index.ts'],
  bundle: true,
  platform: 'node',
  format: 'esm',
  outfile: 'dist/index.js',
  packages: 'external',
  target: 'node20',
  minify: false,
  sourcemap: false
});

// Read the built file
let content = fs.readFileSync('dist/index.js', 'utf8');

// Find all existing import statements
const importLines = [];
const otherLines = [];
const lines = content.split('\n');

for (const line of lines) {
  if (line.trim().startsWith('import ')) {
    importLines.push(line);
  } else {
    otherLines.push(line);
  }
}

// Check if we need url and path imports
const hasFileUrl = importLines.some(line => line.includes('fileURLToPath'));
const hasDirname = importLines.some(line => line.includes('dirname'));

// Add missing imports only if needed
if (!hasFileUrl) {
  importLines.push('import { fileURLToPath } from "url";');
}
if (!hasDirname) {
  importLines.push('import { dirname } from "path";');
}

// Create the ES module compatibility section
const compatibilityCode = [
  '// ES Module compatibility',
  'const __filename = fileURLToPath(import.meta.url);',
  'const __dirname = dirname(__filename);',
  ''
];

// Replace __dirname and __filename in the code
const fixedOtherLines = otherLines.map(line => {
  return line
    .replace(/\b__dirname\b/g, '__dirname')
    .replace(/\b__filename\b/g, '__filename');
});

// Reconstruct the file
const finalContent = [
  ...importLines,
  '',
  ...compatibilityCode,
  ...fixedOtherLines
].join('\n');

fs.writeFileSync('dist/index.js', finalContent);

// Create production package.json
const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
const prodPackageJson = {
  name: packageJson.name,
  version: packageJson.version,
  type: "module",
  main: "index.js",
  engines: { "node": ">=20.0.0" },
  dependencies: packageJson.dependencies
};

fs.writeFileSync('dist/package.json', JSON.stringify(prodPackageJson, null, 2));

console.log('Final deployment build completed successfully');