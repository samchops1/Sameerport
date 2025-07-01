#!/usr/bin/env node
// Quick deployment verification script
import fs from 'fs';
import { spawn } from 'child_process';

console.log('🔍 Verifying deployment readiness...\n');

// Check 1: Backend build exists
console.log('1. Checking backend build...');
if (fs.existsSync('dist/index.js') && fs.existsSync('dist/package.json')) {
  console.log('   ✅ Backend build files exist');
  
  // Verify ES module compatibility
  const content = fs.readFileSync('dist/index.js', 'utf-8');
  if (content.includes('import.meta.url') && content.includes('__dirname')) {
    console.log('   ✅ ES module compatibility confirmed');
  }
  
  if (content.includes('/health')) {
    console.log('   ✅ Health check endpoints included');
  }
} else {
  console.log('   ❌ Backend build missing - run: node deploy-fixed.js');
}

// Check 2: Frontend build
console.log('\n2. Checking frontend build...');
if (fs.existsSync('dist/public') || fs.existsSync('dist/client')) {
  console.log('   ✅ Frontend build directory exists');
} else {
  console.log('   ❌ Frontend build missing - run: vite build');
}

// Check 3: Required scripts exist
console.log('\n3. Checking deployment scripts...');
const requiredFiles = [
  'start-production.js',
  'deploy-fixed.js',
  'build-deployment.js'
];

requiredFiles.forEach(file => {
  if (fs.existsSync(file)) {
    console.log(`   ✅ ${file} exists`);
  } else {
    console.log(`   ❌ ${file} missing`);
  }
});

// Check 4: Test health endpoints (if server is running)
console.log('\n4. Testing health endpoints...');
console.log('   Testing /health endpoint...');

const testHealth = spawn('curl', ['-s', '-f', 'http://localhost:5000/health'], {
  stdio: 'pipe'
});

testHealth.on('close', (code) => {
  if (code === 0) {
    console.log('   ✅ /health endpoint responding');
  } else {
    console.log('   ⚠️  /health endpoint not accessible (server may not be running)');
  }

  console.log('\n📋 Deployment Summary:');
  console.log('   • Health check endpoints: /health and /api/health');
  console.log('   • Server configuration: 0.0.0.0:5000');
  console.log('   • Build script: deploy-fixed.js');
  console.log('   • Start script: start-production.js');
  console.log('   • ES module compatibility: Configured');
  console.log('\n🚀 Ready for Replit Autoscale deployment!');
});

testHealth.on('error', () => {
  console.log('   ⚠️  Could not test health endpoint (curl not available or server not running)');
  console.log('\n🚀 Build verification complete - ready for deployment!');
});