#!/usr/bin/env node
// Simple, reliable deployment script
import { execSync } from 'child_process';
import fs from 'fs';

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
    throw new Error('Frontend build verification failed');
  }
  console.log('✅ Frontend verified');

  // Step 2: Build backend
  console.log('🔧 Building backend...');
  execSync('node deploy-fixed.js', { stdio: 'inherit' });

  // Final verification
  const frontendOk = fs.existsSync('dist/public/index.html');
  const assetsOk = fs.existsSync('dist/public/assets');
  const backendOk = fs.existsSync('dist/index.js');
  
  console.log('🔍 Final verification:');
  console.log('   Frontend HTML:', frontendOk ? '✅' : '❌');
  console.log('   Frontend assets:', assetsOk ? '✅' : '❌');
  console.log('   Backend server:', backendOk ? '✅' : '❌');
  
  if (!frontendOk || !backendOk) {
    throw new Error('Build verification failed');
  }
  
  console.log('✅ Deployment ready');

} catch (error) {
  console.error('❌ Build failed:', error.message);
  process.exit(1);
}