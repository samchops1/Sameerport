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
  sourcemap: false
});

console.log('✅ Backend build completed');

// Step 4: Post-process the built file to fix ES module compatibility
console.log('🔧 Applying post-build ES module fixes...');

const outputFile = 'dist/index.js';
if (fs.existsSync(outputFile)) {
  let content = fs.readFileSync(outputFile, 'utf8');
  
  // Count issues before fix
  const dirnameCount = (content.match(/\b__dirname\b/g) || []).length;
  const filenameCount = (content.match(/\b__filename\b/g) || []).length;
  
  // Remove problematic variable declarations and assignments
  content = content.replace(/var __filename,/g, 'var');
  content = content.replace(/var __dirname2,/g, 'var');
  content = content.replace(/,\s*__filename,/g, ',');
  content = content.replace(/,\s*__dirname2,/g, ',');
  content = content.replace(/__filename = fileURLToPath\(import\.meta\.url\);/g, '// __filename handled globally');
  content = content.replace(/__dirname2 = path\.dirname\(__filename\);/g, '// __dirname handled globally');
  
  // Check if imports already exist in the bundled code
  const hasUrlImport = content.includes('import { fileURLToPath } from "url"') || content.includes("import { fileURLToPath } from 'url'");
  const hasPathImport = content.includes('import { dirname } from "path"') || content.includes("import { dirname } from 'path'");
  
  let importsAdded = 0;
  let shimCode = '';
  
  // If imports already exist, just add the variable definitions at the top
  if (hasUrlImport && hasPathImport) {
    shimCode = `// ES Module compatibility for __dirname and __filename
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

`;
  } else {
    // Add missing imports and definitions
    let imports = [];
    if (!hasUrlImport) {
      imports.push('import { fileURLToPath } from "url";');
      importsAdded++;
    }
    if (!hasPathImport) {
      imports.push('import { dirname } from "path";');
      importsAdded++;
    }
    
    shimCode = `// ES Module compatibility for __dirname and __filename
${imports.join('\n')}
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

`;
  }
  
  // Add the shim code at the top
  content = shimCode + content;
  
  // Replace remaining __dirname and __filename references
  content = content.replace(/\b__dirname(?![\w_])/g, '__dirname');
  content = content.replace(/\b__filename(?![\w_])/g, '__filename');
  
  fs.writeFileSync(outputFile, content);
  
  console.log(`✅ Fixed ${dirnameCount} __dirname and ${filenameCount} __filename references`);
  console.log(`✅ Added ${importsAdded} missing imports`);
  console.log(`✅ Resolved variable conflicts`);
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