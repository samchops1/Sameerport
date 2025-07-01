import { build } from 'esbuild';
import fs from 'fs';

console.log('Creating production deployment with environment handling...');

// Clean dist directory
if (fs.existsSync('dist')) {
  fs.rmSync('dist', { recursive: true, force: true });
}
fs.mkdirSync('dist', { recursive: true });

// Build server with proper environment variable handling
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
  // Inject ES module compatibility and environment variables
  banner: {
    js: `import { fileURLToPath } from 'url';
import path from 'path';
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure environment variables are available
process.env.NODE_ENV = process.env.NODE_ENV || 'production';`
  },
  // Define constants to prevent undefined variable errors
  define: {
    'process.env.NODE_ENV': '"production"'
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
  },
  "scripts": {
    "start": "node index.js"
  }
};
fs.writeFileSync('dist/package.json', JSON.stringify(pkg, null, 2));

console.log('✅ Production deployment ready');
console.log('   Fixed ES modules with proper __dirname handling');
console.log('   Configured environment variables for production');
console.log('   Server will listen on port 5000 as required');