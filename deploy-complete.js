#!/usr/bin/env node
// Complete deployment script that handles both frontend and backend
import { execSync } from 'child_process';
import fs from 'fs';

console.log('🚀 Starting complete deployment build...');

// Clean and create dist directory
if (fs.existsSync('dist')) {
  fs.rmSync('dist', { recursive: true, force: true });
}
fs.mkdirSync('dist', { recursive: true });

try {
  // Step 1: Build frontend assets
  console.log('📦 Building frontend assets with Vite...');
  execSync('vite build', { stdio: 'inherit' });
  
  // Verify frontend build
  if (!fs.existsSync('dist/public/index.html')) {
    throw new Error('Frontend build failed - dist/public/index.html not found');
  }
  console.log('✅ Frontend assets built successfully');

  // Step 2: Build backend server (without running vite build again)
  console.log('🔧 Building backend server...');
  
  // Import and run deploy-fixed logic directly to avoid double build
  const { build } = await import('esbuild');
  const fs = await import('fs');
  
  // Build server without banner to avoid conflicts
  await build({
    entryPoints: ['server/index.ts'],
    bundle: true,
    platform: 'node',
    format: 'esm',
    outfile: 'dist/server-raw.js',
    packages: 'external',
    target: 'node20',
    external: [
      '@replit/vite-plugin-runtime-error-modal', 
      '@replit/vite-plugin-cartographer',
      'vite',
      'drizzle-kit'
    ]
  });

  // Process the built file
  let content = fs.readFileSync('dist/server-raw.js', 'utf-8');
  
  // Clean up duplicate imports and fix paths
  content = content.replace(/import { fileURLToPath.*?\n/g, '');
  content = content.replace(/import path.*?\n/g, '');
  content = content.replace(/const __filename.*?\n/g, '');
  content = content.replace(/const __dirname.*?\n/g, '');
  content = content.replace(/var __filename.*?\n/g, '');
  content = content.replace(/var __dirname.*?\n/g, '');
  content = content.replace(/\s*__filename = fileURLToPath\(import\.meta\.url\);?\n/g, '');
  content = content.replace(/\s*__dirname\d* = path\.dirname\(__filename\);?\n/g, '');
  
  // Fix variable declarations
  content = content.replace(/"use strict";\s*AKOOL_CLIENT_ID = /g, '"use strict";\n    var AKOOL_CLIENT_ID = ');
  content = content.replace(/AKOOL_CLIENT_SECRET = /g, 'var AKOOL_CLIENT_SECRET = ');
  content = content.replace(/AVATAR_ID = /g, 'var AVATAR_ID = ');
  content = content.replace(/authToken = "";/g, 'var authToken = "";');
  content = content.replace(/tokenExpiresAt = 0;/g, 'var tokenExpiresAt = 0;');
  
  // Fix path references
  content = content.replace(/path2\.resolve\(/g, 'path.resolve(');
  content = content.replace(/path3\.resolve\(/g, 'path.resolve(');
  content = content.replace(/path4\.resolve\(/g, 'path.resolve(');
  content = content.replace(/path5\.resolve\(/g, 'path.resolve(');
  content = content.replace(/__dirname2/g, '__dirname');
  content = content.replace(/__dirname3/g, '__dirname');
  content = content.replace(/__dirname4/g, '__dirname');
  content = content.replace(/__dirname5/g, '__dirname');
  
  // Fix static file serving paths
  content = content.replace(
    /path\.resolve\(__dirname, "\.\.", "dist", "public"\)/g,
    'path.resolve(process.cwd(), "dist", "public")'
  );
  content = content.replace(
    /path\.resolve\(frontendDirectory, "index\.html"\)/g,
    'path.resolve(process.cwd(), "dist", "public", "index.html")'
  );
  
  // Add ES module header
  const cleanHeader = `import { fileURLToPath } from 'url';
import path from 'path';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

`;
  
  fs.writeFileSync('dist/index.js', cleanHeader + content);
  fs.unlinkSync('dist/server-raw.js');
  
  // Create package.json
  const pkg = {
    "name": "portfolio-production",
    "version": "1.0.0", 
    "type": "module",
    "main": "index.js",
    "engines": { "node": ">=20.0.0" },
    "scripts": { "start": "node index.js" }
  };
  fs.writeFileSync('dist/package.json', JSON.stringify(pkg, null, 2));
  
  // Verify backend build
  if (!fs.existsSync('dist/index.js')) {
    throw new Error('Backend build failed - dist/index.js not found');
  }
  console.log('✅ Backend server built successfully');

  // Step 3: Final verification
  console.log('🔍 Final deployment verification:');
  console.log('   Frontend index.html:', fs.existsSync('dist/public/index.html') ? '✅' : '❌');
  console.log('   Frontend assets dir:', fs.existsSync('dist/public/assets') ? '✅' : '❌');
  console.log('   Backend server:', fs.existsSync('dist/index.js') ? '✅' : '❌');
  console.log('   Package.json:', fs.existsSync('dist/package.json') ? '✅' : '❌');

  console.log('🎉 Complete deployment build successful!');
  console.log('   Ready for production deployment');

} catch (error) {
  console.error('❌ Deployment build failed:', error.message);
  process.exit(1);
}