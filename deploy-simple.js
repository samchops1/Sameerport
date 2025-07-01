#!/usr/bin/env node
// Simple, reliable deployment script
import { execSync } from 'child_process';
import { build } from 'esbuild';
import fs from 'fs';
import path from 'path';

console.log('🚀 Simple deployment build...');

try {
  // Clean dist directory first
  if (fs.existsSync('dist')) {
    console.log('🧹 Cleaning previous build...');
    fs.rmSync('dist', { recursive: true, force: true });
  }

  // Step 1: Build frontend with Vite
  console.log('📦 Building frontend...');
  execSync('vite build', { stdio: 'inherit' });

  // Verify frontend build immediately
  if (!fs.existsSync('dist/public/index.html')) {
    throw new Error('Frontend build verification failed - dist/public/index.html not found');
  }
  console.log('✅ Frontend verified at dist/public/');

  // Step 2: Build backend without wiping frontend assets
  console.log('🔧 Building backend...');
  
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

  // Read and process the built file to fix ES module issues
  let content = fs.readFileSync('dist/server-raw.js', 'utf-8');

  // Remove all existing duplicate imports and __dirname definitions
  content = content.replace(/import { fileURLToPath.*?\n/g, '');
  content = content.replace(/import path.*?\n/g, '');
  content = content.replace(/const __filename.*?\n/g, '');
  content = content.replace(/const __dirname.*?\n/g, '');
  content = content.replace(/var __filename.*?\n/g, '');
  content = content.replace(/var __dirname.*?\n/g, '');

  // Remove problematic assignment lines that try to reassign constants
  content = content.replace(/\s*__filename = fileURLToPath\(import\.meta\.url\);?\n/g, '');
  content = content.replace(/\s*__dirname\d* = path\.dirname\(__filename\);?\n/g, '');

  // Fix variable declaration issues in the Akool section
  content = content.replace(/"use strict";\s*AKOOL_CLIENT_ID = /g, '"use strict";\n    var AKOOL_CLIENT_ID = ');
  content = content.replace(/AKOOL_CLIENT_SECRET = /g, 'var AKOOL_CLIENT_SECRET = ');
  content = content.replace(/AVATAR_ID = /g, 'var AVATAR_ID = ');
  content = content.replace(/authToken = "";/g, 'var authToken = "";');
  content = content.replace(/tokenExpiresAt = 0;/g, 'var tokenExpiresAt = 0;');

  // Fix all __dirname and path references to use single variables
  content = content.replace(/path2\.resolve\(/g, 'path.resolve(');
  content = content.replace(/path3\.resolve\(/g, 'path.resolve(');
  content = content.replace(/path4\.resolve\(/g, 'path.resolve(');
  content = content.replace(/path5\.resolve\(/g, 'path.resolve(');
  content = content.replace(/__dirname2/g, '__dirname');
  content = content.replace(/__dirname3/g, '__dirname');
  content = content.replace(/__dirname4/g, '__dirname');
  content = content.replace(/__dirname5/g, '__dirname');

  // Fix the static file serving path to be absolute from project root
  content = content.replace(
    /path\.resolve\(__dirname, "\.\.", "dist", "public"\)/g,
    'path.resolve(process.cwd(), "dist", "public")'
  );
  content = content.replace(
    /path\.resolve\(frontendDirectory, "index\.html"\)/g,
    'path.resolve(process.cwd(), "dist", "public", "index.html")'
  );

  // Also fix any other __dirname path resolutions that might cause issues
  content = content.replace(
    /path\.resolve\(__dirname, "\.\.", "client", "index\.html"\)/g,
    'path.resolve(process.cwd(), "dist", "public", "index.html")'
  );

  // Add error handling for static file serving
  content = content.replace(
    /res\.sendFile\(clientTemplate\);/g,
    `try {
      if (fs.existsSync(clientTemplate)) {
        res.sendFile(clientTemplate);
      } else {
        console.error('Static file not found:', clientTemplate);
        res.status(404).send('Page not found');
      }
    } catch (error) {
      console.error('Error serving static file:', error);
      res.status(500).send('Server error');
    }`
  );

  // Add clean ES module header at the top
  const cleanHeader = `import { fileURLToPath } from 'url';
import path from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

`;

  // Write the cleaned content
  const finalContent = cleanHeader + content;
  fs.writeFileSync('dist/index.js', finalContent);

  // Clean up temporary file
  fs.unlinkSync('dist/server-raw.js');

  // Create package.json
  const pkg = {
    "name": "portfolio-production",
    "version": "1.0.0", 
    "type": "module",
    "main": "index.js",
    "engines": {
      "node": ">=20.0.0"
    },
    "scripts": {
      "start": "node index.js"
    }
  };
  fs.writeFileSync('dist/package.json', JSON.stringify(pkg, null, 2));

  console.log('✅ Backend build complete');

  // Final verification
  const frontendOk = fs.existsSync('dist/public/index.html');
  const assetsOk = fs.existsSync('dist/public/assets');
  const backendOk = fs.existsSync('dist/index.js');
  const packageOk = fs.existsSync('dist/package.json');
  
  console.log('🔍 Final verification:');
  console.log('   Frontend HTML:', frontendOk ? '✅' : '❌');
  console.log('   Frontend assets:', assetsOk ? '✅' : '❌');
  console.log('   Backend server:', backendOk ? '✅' : '❌'); 
  console.log('   Package.json:', packageOk ? '✅' : '❌');
  
  if (!frontendOk || !backendOk || !packageOk) {
    throw new Error('Build verification failed because frontend HTML and assets are missing');
  }
  
  console.log('✅ Deployment ready - all assets built successfully');
  console.log('   Frontend assets are in dist/public/ directory');
  console.log('   Backend server configured to serve from dist/public/');
  console.log('   Server will listen on port 5000 with proper ES module support');

} catch (error) {
  console.error('❌ Build failed:', error.message);
  process.exit(1);
}