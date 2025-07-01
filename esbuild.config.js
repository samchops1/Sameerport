
import { build } from 'esbuild';
import fs from 'fs';
import path from 'path';

console.log('🚀 Building for deployment...');

// Clean any existing dist completely
if (fs.existsSync('dist')) {
  fs.rmSync('dist', { recursive: true, force: true });
  console.log('   - Cleaned existing dist folder');
}
fs.mkdirSync('dist', { recursive: true });

// Build as pure CommonJS with define replacements for import.meta usage
await build({
  entryPoints: ['server/index.ts'],
  bundle: true,
  platform: 'node',
  format: 'cjs', // Force CommonJS
  outfile: 'dist/index.js',
  packages: 'external',
  target: 'node20',
  minify: false,
  define: {
    // Replace import.meta.url with __filename equivalent for CommonJS
    'import.meta.url': '"file://" + __filename',
    'import.meta.dirname': '__dirname'
  },
  banner: {
    js: '// Pure CommonJS build - __dirname and __filename are available'
  }
});

// Create minimal package.json WITHOUT any ES module indicators
const packageJson = {
  "name": "sameer-portfolio-production",
  "version": "1.0.0",
  "main": "index.js",
  "engines": {
    "node": ">=20.0.0"
  }
  // CRITICAL: No "type": "module" field - ensures CommonJS
};

fs.writeFileSync('dist/package.json', JSON.stringify(packageJson, null, 2));

console.log('✅ Pure CommonJS build completed successfully');
console.log('   - Output: dist/index.js');
console.log('   - Format: CommonJS (no ES module conflicts)');
console.log('   - Package.json: Clean CommonJS configuration');
console.log('   - import.meta usage replaced with CommonJS equivalents');

// Verify the package.json doesn't have "type": "module"
const createdPackageJson = JSON.parse(fs.readFileSync('dist/package.json', 'utf-8'));
if (createdPackageJson.type) {
  console.error('❌ ERROR: package.json still contains "type" field!');
  process.exit(1);
} else {
  console.log('✅ Verified: package.json has no "type" field');
}
