import { build } from 'esbuild';
import { fileURLToPath } from 'url';
import path from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Build the server with proper ES module compatibility
build({
  entryPoints: ['server/index.ts'],
  bundle: true,
  platform: 'node',
  format: 'esm',
  outdir: 'dist',
  packages: 'external',
  define: {
    // Replace __dirname and __filename with ES module equivalents
    '__dirname': 'import.meta.dirname',
    '__filename': 'import.meta.filename'
  },
  // Inject import.meta polyfills for Node.js compatibility
  banner: {
    js: `
import { fileURLToPath } from 'url';
import path from 'path';
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
`
  }
}).catch(() => process.exit(1));