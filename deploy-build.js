// CommonJS wrapper for ES module build script
const { spawn } = require('child_process');
const path = require('path');

console.log('🚀 Starting deployment build wrapper...');

// Execute the ES module build script
const buildProcess = spawn('node', ['build.js'], {
  stdio: 'inherit',
  cwd: process.cwd()
});

buildProcess.on('close', (code) => {
  if (code === 0) {
    console.log('✅ Build completed successfully');
    process.exit(0);
  } else {
    console.error('❌ Build failed with exit code:', code);
    process.exit(code);
  }
});

buildProcess.on('error', (error) => {
  console.error('❌ Failed to start build process:', error.message);
  process.exit(1);
});