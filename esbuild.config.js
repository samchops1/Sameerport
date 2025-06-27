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
  // Banner to inject ES module compatibility at the top of the bundle
  banner: {
    js: `import { fileURLToPath } from 'url';
import { dirname } from 'path';
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);`
  }
}).catch(() => process.exit(1));