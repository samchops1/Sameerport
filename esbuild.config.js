
<old_str>
import { build } from 'esbuild';

// Build the server with proper ES module compatibility
build({
  entryPoints: ['server/index.ts'],
  bundle: true,
  platform: 'node',
  format: 'esm',
  outfile: 'dist/server.js',
  packages: 'external',
  define: {
    // Replace __dirname and __filename with import.meta equivalents
    '__dirname': 'import.meta.dirname',
    '__filename': 'import.meta.filename'
  }
}).catch((error) => {
  console.error('Build failed:', error);
  process.exit(1);
});
</old_str>
<new_str>
import { build } from 'esbuild';
import fs from 'fs';

console.log('🚀 Building for deployment...');

// Clean any existing dist
if (fs.existsSync('dist')) {
  fs.rmSync('dist', { recursive: true, force: true });
}
fs.mkdirSync('dist', { recursive: true });

// Build everything as pure CommonJS to avoid all ES module issues
await build({
  entryPoints: ['server/index.ts'],
  bundle: true,
  platform: 'node',
  format: 'cjs', // Pure CommonJS - no ES module conflicts
  outfile: 'dist/index.js', // Match package.json start script
  packages: 'external',
  target: 'node20',
  minify: false
});

// Create a simple package.json without "type": "module"
const packageJson = {
  "name": "sameer-portfolio-production",
  "version": "1.0.0",
  "main": "index.js",
  "engines": {
    "node": ">=20.0.0"
  }
};

fs.writeFileSync('dist/package.json', JSON.stringify(packageJson, null, 2));

console.log('✅ Pure CommonJS build completed');
console.log('   - Output: dist/index.js (matches npm start)');
console.log('   - Format: CommonJS (no __dirname issues)');
console.log('   - No ES module conflicts');
</new_str>
