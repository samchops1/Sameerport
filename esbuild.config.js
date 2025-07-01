import { build } from 'esbuild';
import fs from 'fs';
import path from 'path';

console.log('🚀 Building for deployment...');

// Clean any existing dist
if (fs.existsSync('dist')) {
  fs.rmSync('dist', { recursive: true, force: true });
  console.log('   - Cleaned existing dist folder');
}
fs.mkdirSync('dist', { recursive: true });

// Build as pure CommonJS
await build({
  entryPoints: ['server/index.ts'],
  bundle: true,
  platform: 'node',
  format: 'cjs', // Force CommonJS
  outfile: 'dist/index.js',
  packages: 'external',
  target: 'node20',
  minify: false,
  banner: {
    js: '// CommonJS build - __dirname and __filename are available'
  }
});

// Create package.json WITHOUT "type": "module" - this is critical
const packageJson = {
  "name": "sameer-portfolio-production",
  "version": "1.0.0",
  "main": "index.js",
  "engines": {
    "node": ">=20.0.0"
  },
  "dependencies": {}
  // NOTE: No "type": "module" means CommonJS by default
};

fs.writeFileSync('dist/package.json', JSON.stringify(packageJson, null, 2));

console.log('✅ Pure CommonJS build completed successfully');
console.log('   - Output: dist/index.js');
console.log('   - Format: CommonJS (no ES module conflicts)');
console.log('   - Package.json: NO "type": "module" field');
console.log('   - __dirname will work normally');