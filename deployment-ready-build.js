#!/usr/bin/env node
import { build } from 'esbuild';
import fs from 'fs';
import path from 'path';

console.log('🚀 Building deployment-ready application...');

// Step 1: Clean and prepare
if (fs.existsSync('dist')) {
  fs.rmSync('dist', { recursive: true, force: true });
}
fs.mkdirSync('dist', { recursive: true });

// Step 2: Build backend with complete ES module compatibility
console.log('⚙️ Building backend with full ES module support...');

await build({
  entryPoints: ['server/index.ts'],
  bundle: true,
  platform: 'node',
  format: 'esm',
  outfile: 'dist/index.js',
  packages: 'external',
  target: 'node20',
  minify: false,
  sourcemap: false,
  // Use import.meta.dirname directly in the build
  define: {
    '__dirname': 'import.meta.dirname',
    '__filename': 'import.meta.filename'
  },
  banner: {
    js: `// ES Module __dirname compatibility for Node.js
import { fileURLToPath } from 'url';
import { dirname } from 'path';

// Polyfill for import.meta.dirname (Node.js < 20.11)
if (typeof import.meta.dirname === 'undefined') {
  import.meta.dirname = dirname(fileURLToPath(import.meta.url));
}
if (typeof import.meta.filename === 'undefined') {
  import.meta.filename = fileURLToPath(import.meta.url);
}

// Global compatibility layer
globalThis.__dirname = import.meta.dirname;
globalThis.__filename = import.meta.filename;
`
  }
});

console.log('✅ Backend build completed with ES module compatibility');

// Step 3: Verify and fix the built file
const outputFile = 'dist/index.js';
let content = fs.readFileSync(outputFile, 'utf8');

// Count and fix any remaining issues
const dirnameMatches = content.match(/(?<!import\.meta\.)\b__dirname\b/g) || [];
const filenameMatches = content.match(/(?<!import\.meta\.)\b__filename\b/g) || [];

console.log(`🔍 Found ${dirnameMatches.length} __dirname and ${filenameMatches.length} __filename references to fix`);

// Replace any remaining problematic references
content = content.replace(/(?<!import\.meta\.)\b__dirname\b/g, 'globalThis.__dirname');
content = content.replace(/(?<!import\.meta\.)\b__filename\b/g, 'globalThis.__filename');

fs.writeFileSync(outputFile, content);

// Step 4: Create production package.json
const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
const prodPackageJson = {
  name: packageJson.name,
  version: packageJson.version,
  type: "module",
  main: "index.js",
  engines: packageJson.engines || { "node": ">=20.0.0" },
  dependencies: packageJson.dependencies
};

fs.writeFileSync('dist/package.json', JSON.stringify(prodPackageJson, null, 2));

console.log('✅ Production package.json created');
console.log('🎉 Deployment-ready build completed successfully!');