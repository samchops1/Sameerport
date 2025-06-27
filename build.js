#!/usr/bin/env node
import { build } from 'esbuild';
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

console.log('🚀 Starting comprehensive build process...');

// Step 1: Clean previous builds
console.log('📁 Cleaning previous builds...');
if (fs.existsSync('dist')) {
  fs.rmSync('dist', { recursive: true, force: true });
}
fs.mkdirSync('dist', { recursive: true });

// Step 2: Build frontend
console.log('🎨 Building frontend...');
try {
  execSync('npm run build:frontend', { stdio: 'inherit' });
  console.log('✅ Frontend build completed');
} catch (error) {
  console.log('⚠️  Frontend build failed, continuing with backend...');
}

// Step 3: Build backend with ES module compatibility
console.log('⚙️  Building backend with ES module compatibility...');

await build({
  entryPoints: ['server/index.ts'],
  bundle: true,
  platform: 'node',
  format: 'esm',
  outfile: 'dist/index.js',
  packages: 'external',
  target: 'node20',
  minify: false,
  sourcemap: false,
  define: {
    '__dirname': 'import.meta.dirname',
    '__filename': 'import.meta.filename'
  },
  banner: {
    js: `// ES Module compatibility for Node.js < 20.11
if (typeof import.meta.dirname === 'undefined') {
  const { fileURLToPath } = await import('url');
  const { dirname } = await import('path');
  import.meta.dirname = dirname(fileURLToPath(import.meta.url));
  import.meta.filename = fileURLToPath(import.meta.url);
}
`
  }
});

console.log('✅ Backend build completed');

// Step 4: Post-process the built file to fix any remaining __dirname references
console.log('🔧 Applying post-build ES module fixes...');

const outputFile = 'dist/index.js';
if (fs.existsSync(outputFile)) {
  let content = fs.readFileSync(outputFile, 'utf8');
  
  // Count issues before fix
  const dirnameCount = (content.match(/\b__dirname\b/g) || []).length;
  const filenameCount = (content.match(/\b__filename\b/g) || []).length;
  
  // Replace any remaining __dirname with import.meta.dirname
  content = content.replace(/\b__dirname\b/g, 'import.meta.dirname');
  content = content.replace(/\b__filename\b/g, 'import.meta.filename');
  
  fs.writeFileSync(outputFile, content);
  
  console.log(`✅ Fixed ${dirnameCount} __dirname and ${filenameCount} __filename references`);
} else {
  console.error('❌ Backend build output not found');
  process.exit(1);
}

// Step 5: Copy package.json for production dependencies
console.log('📦 Copying package.json for production...');
const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
const prodPackageJson = {
  name: packageJson.name,
  version: packageJson.version,
  type: "module",
  main: "index.js",
  engines: packageJson.engines,
  dependencies: packageJson.dependencies
};

fs.writeFileSync('dist/package.json', JSON.stringify(prodPackageJson, null, 2));

console.log('🎉 Build process completed successfully!');
console.log('📝 Production files ready in dist/ directory');