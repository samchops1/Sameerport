import { build } from 'esbuild';

// Build the server with proper ES module compatibility
build({
  entryPoints: ['server/index.ts'],
  bundle: true,
  platform: 'node',
  format: 'esm',
  outfile: 'dist/server.js',
  packages: 'external',
  define: {
    // Replace __dirname and __filename with import.meta equivalents
    '__dirname': 'import.meta.dirname',
    '__filename': 'import.meta.filename'
  }
}).catch((error) => {
  console.error('Build failed:', error);
  process.exit(1);
});