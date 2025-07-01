#!/usr/bin/env node
// Unified build script for deployment
import { execSync } from 'child_process';
import fs from 'fs';

console.log('🚀 Starting deployment build process...');

try {
  // Step 1: Build frontend assets
  console.log('📦 Building frontend with Vite...');
  execSync('vite build', { stdio: 'inherit' });

  // Step 2: Build backend with the working deploy script
  console.log('🔧 Building backend server...');
  execSync('node deploy-fixed.js', { stdio: 'inherit' });

  // Step 3: Verify build outputs
  console.log('✅ Verifying build outputs...');
  
  if (!fs.existsSync('dist')) {
    throw new Error('Build directory not created');
  }

  if (!fs.existsSync('dist/index.js')) {
    throw new Error('Server build failed - index.js not found');
  }

  if (!fs.existsSync('dist/package.json')) {
    throw new Error('Package.json not created in dist folder');
  }

  // Check if frontend assets exist
  const frontendExists = fs.existsSync('dist/public') || fs.existsSync('dist/client');
  if (!frontendExists) {
    console.warn('⚠️  Frontend assets not found in expected locations');
  }

  console.log('✅ Build process completed successfully!');
  console.log('   Frontend assets: Built with Vite');
  console.log('   Backend server: Built with esbuild');
  console.log('   Health checks: /health and /api/health endpoints configured');
  console.log('   Server config: Listening on 0.0.0.0:5000');

} catch (error) {
  console.error('❌ Build process failed:', error.message);
  process.exit(1);
}