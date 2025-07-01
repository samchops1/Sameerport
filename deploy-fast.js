#!/usr/bin/env node
// Fast deployment script optimized for Replit
import { execSync } from 'child_process';
import { build } from 'esbuild';
import fs from 'fs';
import path from 'path';

console.log('🚀 Fast deployment build...');

try {
  // Clean dist directory first
  if (fs.existsSync('dist')) {
    console.log('🧹 Cleaning previous build...');
    fs.rmSync('dist', { recursive: true, force: true });
  }

  // Step 1: Build frontend with optimized settings
  console.log('📦 Building frontend with optimized settings...');
  
  // Set environment variables for faster build
  process.env.NODE_ENV = 'production';
  
  // Use a more aggressive timeout and specific settings
  execSync('vite build --mode production --logLevel warn', { 
    stdio: 'inherit',
    timeout: 300000 // 5 minutes max
  });

  // Verify frontend build
  if (!fs.existsSync('dist/public/index.html')) {
    throw new Error('Frontend build verification failed - dist/public/index.html not found');
  }
  console.log('✅ Frontend built successfully at dist/public/');

  // Step 2: Build backend efficiently
  console.log('🔧 Building backend...');
  
  // Build server with optimized settings
  await build({
    entryPoints: ['server/index.ts'],
    bundle: true,
    platform: 'node',
    format: 'esm',
    outfile: 'dist/server-temp.js',
    packages: 'external',
    target: 'node20',
    minify: false, // Keep readable for debugging
    sourcemap: false, // Skip sourcemap for faster build
    external: [
      '@replit/vite-plugin-runtime-error-modal', 
      '@replit/vite-plugin-cartographer',
      'vite',
      'drizzle-kit'
    ]
  });

  // Process the server file
  let serverContent = fs.readFileSync('dist/server-temp.js', 'utf-8');

  // Clean up imports and variables
  serverContent = serverContent.replace(/import { fileURLToPath.*?\n/g, '');
  serverContent = serverContent.replace(/import path.*?\n/g, '');
  serverContent = serverContent.replace(/const __filename.*?\n/g, '');
  serverContent = serverContent.replace(/const __dirname.*?\n/g, '');
  serverContent = serverContent.replace(/var __filename.*?\n/g, '');
  serverContent = serverContent.replace(/var __dirname.*?\n/g, '');

  // Fix variable declarations
  serverContent = serverContent.replace(/"use strict";\s*AKOOL_CLIENT_ID = /g, '"use strict";\nvar AKOOL_CLIENT_ID = ');
  serverContent = serverContent.replace(/AKOOL_CLIENT_SECRET = /g, 'var AKOOL_CLIENT_SECRET = ');
  serverContent = serverContent.replace(/AVATAR_ID = /g, 'var AVATAR_ID = ');
  serverContent = serverContent.replace(/authToken = "";/g, 'var authToken = "";');
  serverContent = serverContent.replace(/tokenExpiresAt = 0;/g, 'var tokenExpiresAt = 0;');

  // Fix path references
  serverContent = serverContent.replace(/path\.resolve\(__dirname, "\.\.", "dist", "public"\)/g, 'path.resolve(process.cwd(), "dist/public")');
  serverContent = serverContent.replace(/path\.resolve\(frontendDirectory, "index\.html"\)/g, 'path.resolve(process.cwd(), "dist/public/index.html")');
  serverContent = serverContent.replace(/path\.resolve\(__dirname, "\.\.", "client", "index\.html"\)/g, 'path.resolve(process.cwd(), "dist/public/index.html")');

  // Add ES module header
  const header = `import { fileURLToPath } from 'url';
import path from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

`;

  // Write final server file
  fs.writeFileSync('dist/index.js', header + serverContent);
  fs.unlinkSync('dist/server-temp.js');

  // Create package.json
  const packageJson = {
    "name": "portfolio-production",
    "version": "1.0.0",
    "type": "module",
    "main": "index.js",
    "engines": { "node": ">=20.0.0" },
    "scripts": { "start": "node index.js" }
  };
  fs.writeFileSync('dist/package.json', JSON.stringify(packageJson, null, 2));

  // Final verification
  const checks = {
    frontendHtml: fs.existsSync('dist/public/index.html'),
    frontendAssets: fs.existsSync('dist/public/assets'),
    backendServer: fs.existsSync('dist/index.js'),
    packageJson: fs.existsSync('dist/package.json')
  };

  console.log('🔍 Final verification:');
  console.log(`   Frontend HTML: ${checks.frontendHtml ? '✅' : '❌'}`);
  console.log(`   Frontend assets: ${checks.frontendAssets ? '✅' : '❌'}`);
  console.log(`   Backend server: ${checks.backendServer ? '✅' : '❌'}`);
  console.log(`   Package.json: ${checks.packageJson ? '✅' : '❌'}`);

  if (!checks.frontendHtml || !checks.backendServer || !checks.packageJson) {
    throw new Error('Build verification failed - missing required files');
  }

  console.log('✅ Fast deployment ready!');
  console.log('   Frontend assets: dist/public/ directory');
  console.log('   Backend server: dist/index.js');
  console.log('   Server configured for port 5000');

} catch (error) {
  console.error('❌ Fast build failed:', error.message);
  process.exit(1);
}