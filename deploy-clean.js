import { build } from 'esbuild';
import fs from 'fs';

console.log('Creating clean production deployment...');

// Clean dist directory
if (fs.existsSync('dist')) {
  fs.rmSync('dist', { recursive: true, force: true });
}
fs.mkdirSync('dist', { recursive: true });

// Build server without banner to avoid duplicate imports
await build({
  entryPoints: ['server/index.ts'],
  bundle: true,
  platform: 'node',
  format: 'esm',
  outfile: 'dist/server-raw.js',
  packages: 'external',
  target: 'node20',
  external: [
    '@replit/vite-plugin-runtime-error-modal', 
    '@replit/vite-plugin-cartographer',
    'vite',
    'drizzle-kit'
  ]
});

// Read the built file and fix ES module issues
let content = fs.readFileSync('dist/server-raw.js', 'utf-8');

// Remove all existing duplicate imports and __dirname definitions
content = content.replace(/import { fileURLToPath.*?\n/g, '');
content = content.replace(/import path.*?\n/g, '');
content = content.replace(/const __filename.*?\n/g, '');
content = content.replace(/const __dirname.*?\n/g, '');
content = content.replace(/var __filename.*?\n/g, '');
content = content.replace(/var __dirname.*?\n/g, '');

// Remove problematic assignment lines that try to reassign constants
content = content.replace(/\s*__filename = fileURLToPath\(import\.meta\.url\);?\n/g, '');
content = content.replace(/\s*__dirname\d* = path\.dirname\(__filename\);?\n/g, '');

// Fix all __dirname references to use a single variable
content = content.replace(/path2\.resolve\(__dirname/g, 'path.resolve(__dirname');
content = content.replace(/path3\.resolve\(__dirname3/g, 'path.resolve(__dirname');
content = content.replace(/__dirname2/g, '__dirname');
content = content.replace(/__dirname3/g, '__dirname');

// Add clean ES module header at the top
const cleanHeader = `import { fileURLToPath } from 'url';
import path from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

`;

// Write the cleaned content
const finalContent = cleanHeader + content;
fs.writeFileSync('dist/index.js', finalContent);

// Clean up temporary file
fs.unlinkSync('dist/server-raw.js');

// Create package.json
const pkg = {
  "name": "portfolio-production",
  "version": "1.0.0", 
  "type": "module",
  "main": "index.js",
  "engines": {
    "node": ">=20.0.0"
  }
};
fs.writeFileSync('dist/package.json', JSON.stringify(pkg, null, 2));

console.log('✅ Clean production deployment ready');
console.log('   Removed all duplicate imports and __dirname definitions');
console.log('   Fixed all path references to use single __dirname variable');