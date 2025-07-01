import { build } from 'esbuild';
import fs from 'fs';

console.log('Building simplified production server...');

// Clean dist
if (fs.existsSync('dist')) {
  fs.rmSync('dist', { recursive: true, force: true });
}
fs.mkdirSync('dist', { recursive: true });

// Build with minimal configuration - use ESM format to avoid compatibility issues
await build({
  entryPoints: ['server/index.ts'],
  bundle: true,
  platform: 'node',
  format: 'esm',
  outfile: 'dist/index.js',
  packages: 'external',
  target: 'node20',
  external: ['@replit/vite-plugin-runtime-error-modal', '@replit/vite-plugin-cartographer']
});

// Post-process the built file to fix ES module issues
let content = fs.readFileSync('dist/index.js', 'utf-8');

// Add import.meta compatibility at the top
const esmHeader = `import { fileURLToPath } from 'url';
import path from 'path';
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

`;

// Add the header and fix any remaining __dirname issues
content = esmHeader + content;

// Replace any other problematic __dirname references
content = content.replace(/path2\.resolve\(__dirname,/g, 'path.resolve(__dirname,');

fs.writeFileSync('dist/index.js', content);

// Create ESM package.json
const pkg = {
  "name": "portfolio-server",
  "version": "1.0.0", 
  "type": "module",
  "main": "index.js"
};
fs.writeFileSync('dist/package.json', JSON.stringify(pkg, null, 2));

console.log('Build complete. Testing...');