import { build } from 'esbuild';
import fs from 'fs';

console.log('Creating production deployment...');

// Clean dist
if (fs.existsSync('dist')) {
  fs.rmSync('dist', { recursive: true, force: true });
}
fs.mkdirSync('dist', { recursive: true });

// Build with external handling for problematic dependencies
await build({
  entryPoints: ['server/index.ts'],
  bundle: true,
  platform: 'node',
  format: 'esm',
  outfile: 'dist/server.js',
  packages: 'external',
  target: 'node20',
  external: [
    '@replit/vite-plugin-runtime-error-modal', 
    '@replit/vite-plugin-cartographer',
    'vite'
  ]
});

// Fix __dirname issues in the built server
let serverContent = fs.readFileSync('dist/server.js', 'utf-8');

// Add __dirname compatibility after existing imports
const lines = serverContent.split('\n');
let insertIndex = 0;

// Find where to insert __dirname definition (after imports)
for (let i = 0; i < lines.length; i++) {
  if (!lines[i].startsWith('import ') && lines[i].trim() !== '') {
    insertIndex = i;
    break;
  }
}

const dirnameDefinition = `const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
`;

lines.splice(insertIndex, 0, dirnameDefinition);
serverContent = lines.join('\n');

// Fix path references
serverContent = serverContent.replace(/path2\.resolve\(__dirname/g, 'path.resolve(__dirname');
fs.writeFileSync('dist/server.js', serverContent);

// Create simple entry point
const entryPoint = `import './server.js';`;
fs.writeFileSync('dist/index.js', entryPoint);

// Create ESM package.json
const pkg = {
  "name": "portfolio-server",
  "version": "1.0.0", 
  "type": "module",
  "main": "index.js"
};
fs.writeFileSync('dist/package.json', JSON.stringify(pkg, null, 2));

console.log('Production build complete');
console.log('Testing deployment...');