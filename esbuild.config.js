

import { build } from 'esbuild';
import fs from 'fs';

console.log('Building for deployment with clean ES module compatibility...');

// Clean any existing dist
if (fs.existsSync('dist')) {
  fs.rmSync('dist', { recursive: true, force: true });
}
fs.mkdirSync('dist', { recursive: true });

// Build without any banner to avoid import conflicts
await build({
  entryPoints: ['server/index.ts'],
  bundle: true,
  platform: 'node',
  format: 'esm',
  outfile: 'dist/server-bundle.js',
  packages: 'external',
  target: 'node20',
  minify: false,
  define: {
    '__dirname': 'globalThis.__dirname',
    '__filename': 'globalThis.__filename'
  }
});

// Create a clean entry point that sets up ES module compatibility
const entryPoint = `// Clean ES Module Entry Point
import { fileURLToPath } from 'url';
import { dirname } from 'path';

// Set up global compatibility
globalThis.__filename = fileURLToPath(import.meta.url);
globalThis.__dirname = dirname(globalThis.__filename);

// Import and run the server
import('./server-bundle.js').catch(error => {
  console.error('Server startup failed:', error);
  process.exit(1);
});
`;

fs.writeFileSync('dist/index.js', entryPoint);

console.log('✅ Clean deployment build completed');

