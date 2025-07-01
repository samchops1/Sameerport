import { build } from 'esbuild';
import fs from 'fs';

console.log('Creating production deployment...');

// Clean dist
if (fs.existsSync('dist')) {
  fs.rmSync('dist', { recursive: true, force: true });
}
fs.mkdirSync('dist', { recursive: true });

// Build with external handling for problematic dependencies
await build({
  entryPoints: ['server/index.ts'],
  bundle: true,
  platform: 'node',
  format: 'esm',
  outfile: 'dist/server.js',
  packages: 'external',
  target: 'node20',
  external: [
    '@replit/vite-plugin-runtime-error-modal', 
    '@replit/vite-plugin-cartographer',
    'vite'
  ]
});

// Create simple entry point that doesn't duplicate imports
const entryPoint = `import './server.js';`;
fs.writeFileSync('dist/index.js', entryPoint);

// Create ESM package.json
const pkg = {
  "name": "portfolio-server",
  "version": "1.0.0", 
  "type": "module",
  "main": "index.js"
};
fs.writeFileSync('dist/package.json', JSON.stringify(pkg, null, 2));

console.log('Production build complete');
console.log('Testing deployment...');