import { build } from 'esbuild';
import fs from 'fs';

console.log('Creating production-ready deployment...');

// Clean dist directory
if (fs.existsSync('dist')) {
  fs.rmSync('dist', { recursive: true, force: true });
}
fs.mkdirSync('dist', { recursive: true });

// Build with comprehensive external handling
await build({
  entryPoints: ['server/index.ts'],
  bundle: true,
  platform: 'node',
  format: 'esm',
  outfile: 'dist/index.js',
  packages: 'external',
  target: 'node20',
  external: [
    '@replit/vite-plugin-runtime-error-modal', 
    '@replit/vite-plugin-cartographer',
    'vite',
    'drizzle-kit'
  ],
  // Use banner to inject working __dirname at the top
  banner: {
    js: `import { fileURLToPath } from 'url';
import path from 'path';
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);`
  },
  // Replace problematic imports with safer alternatives
  define: {
    '__dirname': '__dirname'
  }
});

// Create proper ESM package.json
const pkg = {
  "name": "portfolio-production",
  "version": "1.0.0", 
  "type": "module",
  "main": "index.js",
  "engines": {
    "node": ">=20.0.0"
  }
};
fs.writeFileSync('dist/package.json', JSON.stringify(pkg, null, 2));

console.log('✅ Production deployment ready');
console.log('   Files: dist/index.js, dist/package.json');
console.log('   Format: ES Module with proper __dirname handling');
console.log('   External deps: Excluded problematic Replit plugins');