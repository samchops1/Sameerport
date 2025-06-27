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
  // Use string replacement for __dirname and __filename
  define: {
    '__dirname': 'import.meta.dirname',
    '__filename': 'import.meta.filename'
  },
  // Inject compatibility for older Node.js versions
  banner: {
    js: `import { fileURLToPath } from 'url';
import { dirname } from 'path';
if (!import.meta.dirname) {
  import.meta.dirname = dirname(fileURLToPath(import.meta.url));
}
if (!import.meta.filename) {
  import.meta.filename = fileURLToPath(import.meta.url);
}`
  }
}).catch(() => process.exit(1));