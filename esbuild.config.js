import { build } from 'esbuild';

// Build the server with proper ES module compatibility
build({
  entryPoints: ['server/index.ts'],
  bundle: true,
  platform: 'node',
  format: 'esm',
  outdir: 'dist',
  packages: 'external',
  // Use target that supports import.meta
  target: 'node18',
  // Define globals to replace __dirname and __filename
  define: {
    '__dirname': 'import.meta.dirname',
    '__filename': 'import.meta.filename'
  }
}).catch(() => process.exit(1));