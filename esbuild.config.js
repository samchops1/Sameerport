
import { build } from 'esbuild';
import fs from 'fs';
import path from 'path';

console.log('🚀 Building for deployment...');

// Log source file analysis
console.log('\n📋 SOURCE CODE ANALYSIS:');
const sourceContent = fs.readFileSync('server/index.ts', 'utf-8');
console.log('   - ES6 imports found:', (sourceContent.match(/^import .* from/gm) || []).length);
console.log('   - import.meta usage:', sourceContent.includes('import.meta') ? 'YES' : 'NO');
console.log('   - __dirname usage:', sourceContent.includes('__dirname') ? 'YES' : 'NO');
console.log('   - export statements:', (sourceContent.match(/^export /gm) || []).length);

// Check if vite.ts has ES module syntax
const viteContent = fs.readFileSync('server/vite.ts', 'utf-8');
console.log('   - vite.ts has ES imports:', viteContent.includes('import ') ? 'YES' : 'NO');
console.log('   - vite.ts has __dirname:', viteContent.includes('__dirname') ? 'YES' : 'NO');

// Clean any existing dist completely
if (fs.existsSync('dist')) {
  fs.rmSync('dist', { recursive: true, force: true });
  console.log('   - Cleaned existing dist folder');
}
fs.mkdirSync('dist', { recursive: true });

// Build as pure CommonJS with define replacements for import.meta usage
console.log('\n🔨 BUILDING WITH ESBUILD:');
const buildResult = await build({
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
  },
  metafile: true
});

console.log('   - Build completed successfully');
console.log('   - Metafile generated:', !!buildResult.metafile);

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

// Analyze the built output
console.log('\n🔍 ANALYZING BUILD OUTPUT:');
const builtContent = fs.readFileSync('dist/index.js', 'utf-8');
const first200Chars = builtContent.substring(0, 200);
console.log('   - First 200 chars:', JSON.stringify(first200Chars));
console.log('   - Contains "import ":', builtContent.includes('import ') ? 'YES ⚠️' : 'NO ✅');
console.log('   - Contains "export ":', builtContent.includes('export ') ? 'YES ⚠️' : 'NO ✅');
console.log('   - Contains "import.meta":', builtContent.includes('import.meta') ? 'YES ⚠️' : 'NO ✅');
console.log('   - Contains "__dirname":', builtContent.includes('__dirname') ? 'YES ✅' : 'NO ⚠️');
console.log('   - Contains "require(":', builtContent.includes('require(') ? 'YES ✅' : 'NO ⚠️');
console.log('   - Contains "module.exports":', builtContent.includes('module.exports') ? 'YES ✅' : 'NO ⚠️');
console.log('   - File size:', Math.round(builtContent.length / 1024) + 'KB');

// Check for problematic patterns
const problemPatterns = [
  { pattern: /import\s+.*\s+from\s+['"]/, name: 'ES6 import statements' },
  { pattern: /export\s+(default\s+)?/, name: 'ES6 export statements' },
  { pattern: /import\.meta/, name: 'import.meta usage' }
];

let hasProblems = false;
problemPatterns.forEach(({ pattern, name }) => {
  const matches = builtContent.match(pattern);
  if (matches) {
    console.log(`   - ⚠️ FOUND: ${name} (${matches.length} occurrences)`);
    console.log(`     Example: ${matches[0]}`);
    hasProblems = true;
  }
});

if (!hasProblems) {
  console.log('   - ✅ No problematic ES module patterns found');
}

// Verify the package.json doesn't have "type": "module"
const createdPackageJson = JSON.parse(fs.readFileSync('dist/package.json', 'utf-8'));
console.log('\n📦 PACKAGE.JSON ANALYSIS:');
console.log('   - Content:', JSON.stringify(createdPackageJson, null, 2));
if (createdPackageJson.type) {
  console.error('   - ❌ ERROR: package.json still contains "type" field!');
  process.exit(1);
} else {
  console.log('   - ✅ Verified: package.json has no "type" field');
}

console.log('\n✅ Pure CommonJS build completed successfully');
console.log('   - Output: dist/index.js');
console.log('   - Format: CommonJS (no ES module conflicts)');
console.log('   - Package.json: Clean CommonJS configuration');
