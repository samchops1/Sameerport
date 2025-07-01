import { build } from 'esbuild';

// Build the server with proper ES module compatibility
build({
  entryPoints: ['server/index.ts'],
  bundle: true,
  platform: 'node',
  format: 'esm',
  outfile: 'dist/server.js',
  packages: 'external',
  // Inject import.meta polyfills for Node.js compatibility
  banner: {
    js: `import { fileURLToPath } from 'url';
import path from 'path';
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);`
  },
  define: {
    // Replace __dirname and __filename with the injected variables
    '__dirname': '__dirname',
    '__filename': '__filename'
  }
}).catch((error) => {
  console.error('Build failed:', error);
  process.exit(1);
});