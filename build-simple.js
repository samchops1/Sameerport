import { build } from 'esbuild';
import fs from 'fs';

console.log('Building simplified production server...');

// Clean dist
if (fs.existsSync('dist')) {
  fs.rmSync('dist', { recursive: true, force: true });
}
fs.mkdirSync('dist', { recursive: true });

// Build with minimal configuration - no define replacements
await build({
  entryPoints: ['server/index.ts'],
  bundle: true,
  platform: 'node',
  format: 'cjs',
  outfile: 'dist/index.js',
  packages: 'external',
  target: 'node20'
});

// Post-process the built file to fix import.meta issues
let content = fs.readFileSync('dist/index.js', 'utf-8');
// Replace import.meta.url with a working equivalent for CommonJS
content = content.replace(/import\.meta\.url/g, '"file://" + __filename');
content = content.replace(/fileURLToPath\(undefined\)/g, '__filename');
content = content.replace(/fileURLToPath\("file:\/\/" \+ __filename\)/g, '__filename');
fs.writeFileSync('dist/index.js', content);

// Create simple package.json
const pkg = {
  "name": "portfolio-server",
  "version": "1.0.0", 
  "main": "index.js"
};
fs.writeFileSync('dist/package.json', JSON.stringify(pkg, null, 2));

console.log('Build complete. Testing...');