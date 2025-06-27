import { build } from 'esbuild';
import fs from 'fs';

// Build the server with proper ES module compatibility
const result = await build({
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

// Post-process the output to fix any remaining __dirname issues
const outputFile = 'dist/index.js';
if (fs.existsSync(outputFile)) {
  let content = fs.readFileSync(outputFile, 'utf8');
  
  // Replace any remaining __dirname references with ES module compatible version
  content = content.replace(
    /\b__dirname\b/g,
    '(import.meta.dirname || (() => { const { fileURLToPath } = require("url"); const { dirname } = require("path"); return dirname(fileURLToPath(import.meta.url)); })())'
  );
  
  fs.writeFileSync(outputFile, content);
  console.log('Applied ES module compatibility fixes to bundled output');
}