import { build } from 'esbuild';
import fs from 'fs';

console.log('Creating final production deployment...');

// Clean dist directory
if (fs.existsSync('dist')) {
  fs.rmSync('dist', { recursive: true, force: true });
}
fs.mkdirSync('dist', { recursive: true });

// Build server with minimal bundling to avoid ES module conflicts
await build({
  entryPoints: ['server/index.ts'],
  bundle: true,
  platform: 'node',
  format: 'esm',
  outfile: 'dist/server-temp.js',
  packages: 'external',
  target: 'node20',
  external: [
    '@replit/vite-plugin-runtime-error-modal', 
    '@replit/vite-plugin-cartographer',
    'vite',
    'drizzle-kit'
  ],
  // Use define to replace __dirname usage
  define: {
    'process.env.NODE_ENV': '"production"'
  }
});

// Read and process the built file
let content = fs.readFileSync('dist/server-temp.js', 'utf-8');

// Add ES module compatibility header
const header = `import { fileURLToPath } from 'url';
import path from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

`;

// Fix specific __dirname usage patterns
content = content.replace(/path2\.resolve\(__dirname/g, 'path.resolve(__dirname');
content = content.replace(/path3\.resolve\(__dirname/g, 'path.resolve(__dirname');

// Remove duplicate import statements but keep variable declarations
const lines = content.split('\n');
const filteredLines = [];
let hasFileURLToPath = false;
let hasPathImport = false;

for (let line of lines) {
  // Skip duplicate imports
  if (line.includes('import { fileURLToPath }') && hasFileURLToPath) {
    continue;
  }
  if (line.includes('import path') && hasPathImport) {
    continue;
  }
  
  // Track what we've seen
  if (line.includes('import { fileURLToPath }')) hasFileURLToPath = true;
  if (line.includes('import path')) hasPathImport = true;
  
  // Skip const reassignments but keep var declarations
  if (line.includes('const __filename = fileURLToPath') || 
      line.includes('const __dirname = path.dirname')) {
    continue;
  }
  
  // Convert problematic assignments to declarations
  if (line.includes('__filename = fileURLToPath(import.meta.url)')) {
    line = line.replace('__filename = fileURLToPath(import.meta.url)', 'let __filename = fileURLToPath(import.meta.url)');
  }
  if (line.includes('__dirname2 = path.dirname(__filename)')) {
    line = line.replace('__dirname2 = path.dirname(__filename)', 'let __dirname2 = path.dirname(__filename)');
  }
  
  filteredLines.push(line);
}

// Combine everything
const finalContent = header + filteredLines.join('\n');
fs.writeFileSync('dist/index.js', finalContent);

// Clean up
fs.unlinkSync('dist/server-temp.js');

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

console.log('✅ Final production deployment ready');
console.log('   Fixed ES module imports and __dirname compatibility');
console.log('   Preserved all variable declarations and assignments');