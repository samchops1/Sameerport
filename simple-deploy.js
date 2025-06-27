#!/usr/bin/env node
import { execSync } from 'child_process';
import fs from 'fs';

console.log('Creating simple deployment build...');

// Clean dist
if (fs.existsSync('dist')) {
  fs.rmSync('dist', { recursive: true, force: true });
}
fs.mkdirSync('dist', { recursive: true });

// Build just the backend using the existing esbuild configuration
console.log('Building backend...');
execSync(`npx esbuild server/index.ts --platform=node --packages=external --bundle --format=esm --outfile=dist/server.js --target=node20`, { stdio: 'inherit' });

// Create a simple ES module wrapper that handles __dirname
const wrapperContent = `import { fileURLToPath } from 'url';
import { dirname } from 'path';

// Set up __dirname and __filename for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Make them globally available
globalThis.__dirname = __dirname;
globalThis.__filename = __filename;

// Import and run the server
import('./server.js');
`;

fs.writeFileSync('dist/index.js', wrapperContent);

// Copy package.json
const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
fs.writeFileSync('dist/package.json', JSON.stringify({
  name: pkg.name,
  version: pkg.version,
  type: "module",
  main: "index.js",
  engines: { "node": ">=20.0.0" },
  dependencies: pkg.dependencies
}, null, 2));

console.log('Simple deployment build completed');