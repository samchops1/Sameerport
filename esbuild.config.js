
import { build } from 'esbuild';
import fs from 'fs';

console.log('Building for deployment with ES module compatibility...');

await build({
  entryPoints: ['server/index.ts'],
  bundle: true,
  platform: 'node',
  format: 'esm',
  outfile: 'dist/index.js',
  packages: 'external',
  target: 'node20',
  minify: false,
  banner: {
    js: `// ES Module compatibility for __dirname and __filename
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Make available globally for any remaining references
globalThis.__dirname = __dirname;
globalThis.__filename = __filename;
`
  }
});

// Post-process to fix any remaining __dirname references
let content = fs.readFileSync('dist/index.js', 'utf8');

// Replace any remaining problematic __dirname references
content = content.replace(/(?<!global\w*\.|import\.meta\.)\b__dirname\b/g, 'globalThis.__dirname');
content = content.replace(/(?<!global\w*\.|import\.meta\.)\b__filename\b/g, 'globalThis.__filename');

fs.writeFileSync('dist/index.js', content);

console.log('✅ Backend build completed with ES module compatibility');
