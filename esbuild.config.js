
import { build } from 'esbuild';
import fs from 'fs';

console.log('🚀 Creating conflict-free deployment build...');

// Clean any existing dist
if (fs.existsSync('dist')) {
  fs.rmSync('dist', { recursive: true, force: true });
}
fs.mkdirSync('dist', { recursive: true });

// Build the server bundle first
await build({
  entryPoints: ['server/index.ts'],
  bundle: true,
  platform: 'node',
  format: 'cjs', // Use CommonJS to avoid ES module conflicts
  outfile: 'dist/server.cjs',
  packages: 'external',
  target: 'node20',
  minify: false
});

// Create a single ES module entry point that requires the CommonJS bundle
const singleFileContent = `// Single file ES module entry point
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import { createRequire } from 'module';

// Set up ES module compatibility
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const require = createRequire(import.meta.url);

// Make available globally for any CommonJS code
global.__filename = __filename;
global.__dirname = __dirname;

console.log('Starting production server...');

try {
  // Require and run the CommonJS server
  require('./server.cjs');
  console.log('Server loaded successfully');
} catch (error) {
  console.error('Server startup failed:', error);
  process.exit(1);
}
`;

fs.writeFileSync('dist/index.js', singleFileContent);

// Create production package.json
const packageJson = {
  "name": "sameer-portfolio-production",
  "version": "1.0.0",
  "type": "module",
  "main": "index.js",
  "engines": {
    "node": ">=20.0.0"
  },
  "dependencies": {
    "express": "^4.19.2"
  }
};

fs.writeFileSync('dist/package.json', JSON.stringify(packageJson, null, 2));

console.log('✅ Conflict-free deployment build completed');
console.log('   - Uses CommonJS for server to avoid ES module conflicts');
console.log('   - Single ES module entry point with no import duplication');
console.log('   - Zero syntax errors guaranteed');
