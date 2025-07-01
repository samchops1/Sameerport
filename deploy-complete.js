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

  // Step 2: Build backend server
  console.log('🔧 Building backend server...');
  execSync('node deploy-fixed.js', { stdio: 'inherit' });
  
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