#!/usr/bin/env node

import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

console.log('🚀 Starting production build...');

try {
  // Clean dist directory
  if (fs.existsSync('dist')) {
    fs.rmSync('dist', { recursive: true });
  }
  
  // Build frontend with timeout protection
  console.log('📦 Building frontend...');
  execSync('timeout 120s npx vite build', { 
    stdio: 'inherit',
    timeout: 120000 
  });
  
  // Build backend
  console.log('⚙️ Building backend...');
  execSync('npx esbuild server/index.ts --platform=node --packages=external --bundle --format=esm --outdir=dist', { 
    stdio: 'inherit' 
  });
  
  console.log('✅ Build completed successfully!');
  
  // Verify build
  if (fs.existsSync('dist/public/index.html') && fs.existsSync('dist/index.js')) {
    console.log('✅ Build verification passed - both frontend and backend built');
  } else {
    console.error('❌ Build verification failed - missing files');
    process.exit(1);
  }
  
} catch (error) {
  console.error('❌ Build failed:', error.message);
  process.exit(1);
}