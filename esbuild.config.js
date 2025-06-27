import { build } from 'esbuild';

// Build the server with proper ES module compatibility
await build({
  entryPoints: ['server/index.ts'],
  bundle: true,
  platform: 'node',
  format: 'esm',
  outdir: 'dist',
  packages: 'external',
  target: 'node20',
  // Use Node.js 20.11+ native import.meta.dirname when available
  define: {
    '__dirname': 'import.meta.dirname',
    '__filename': 'import.meta.filename'
  }
}).catch(() => process.exit(1));