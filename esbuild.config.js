import { build } from 'esbuild';

// Build the server with proper ES module compatibility
build({
  entryPoints: ['server/index.ts'],
  bundle: true,
  platform: 'node',
  format: 'esm',
  outdir: 'dist',
  packages: 'external',
  target: 'node18',
  // Replace __dirname and __filename with ES module equivalents
  define: {
    '__dirname': 'import.meta.dirname',
    '__filename': 'import.meta.filename'
  }
}).catch(() => process.exit(1));