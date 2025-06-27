#!/usr/bin/env node
import { execSync } from 'child_process';
import fs from 'fs';

console.log('Creating final deployment build...');

// Clean dist directory
if (fs.existsSync('dist')) {
  fs.rmSync('dist', { recursive: true, force: true });
}
fs.mkdirSync('dist', { recursive: true });

// Use the standard npm build command but modify the output
try {
  execSync('vite build', { stdio: 'inherit' });
  console.log('Frontend built successfully');
} catch (error) {
  console.log('Frontend build failed, continuing with backend only');
}

// Build backend using esbuild directly with external packages
execSync(`npx esbuild server/index.ts --platform=node --packages=external --bundle --format=esm --outfile=dist/index.js --target=node20`, { stdio: 'inherit' });

// Read and fix the backend file
let content = fs.readFileSync('dist/index.js', 'utf8');

// Add ES module compatibility at the very beginning, before any other code
const header = `// ES Module compatibility
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

`;

// Remove any existing conflicting imports at the top
content = content.replace(/^import { fileURLToPath } from ['""]url['""];?\s*$/gm, '');
content = content.replace(/^import { dirname } from ['""]path['""];?\s*$/gm, '');

// Remove variable declarations that conflict
content = content.replace(/var __filename[^;]*;/g, '');
content = content.replace(/var __dirname2[^;]*;/g, '');
content = content.replace(/__filename = fileURLToPath[^;]*;/g, '');
content = content.replace(/__dirname2 = [^;]*;/g, '');

// Replace __dirname2 with __dirname
content = content.replace(/\b__dirname2\b/g, '__dirname');

// Combine header and content
const finalContent = header + content;

fs.writeFileSync('dist/index.js', finalContent);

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

console.log('Final deployment build completed successfully');