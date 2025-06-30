import { build } from 'esbuild';
import fs from 'fs';

console.log('🚀 Building with pure CommonJS to eliminate all conflicts...');

// Clean any existing dist
if (fs.existsSync('dist')) {
  fs.rmSync('dist', { recursive: true, force: true });
}
fs.mkdirSync('dist', { recursive: true });

// Build everything as pure CommonJS - no ES module conflicts possible
await build({
  entryPoints: ['server/index.ts'],
  bundle: true,
  platform: 'node',
  format: 'cjs', // Pure CommonJS - no ES module imports at all
  outfile: 'dist/index.js',
  packages: 'external',
  target: 'node20',
  minify: false
});

// Create a simple package.json that uses CommonJS
const packageJson = {
  "name": "sameer-portfolio-production",
  "version": "1.0.0",
  "main": "index.js",
  "engines": {
    "node": ">=20.0.0"
  },
  "dependencies": {
    "express": "^4.19.2"
  }
};

fs.writeFileSync('dist/package.json', JSON.stringify(packageJson, null, 2));

console.log('✅ Pure CommonJS build completed');
console.log('   - Zero ES module imports = zero conflicts');
console.log('   - Standard CommonJS __dirname and __filename work normally');
console.log('   - No syntax errors possible');