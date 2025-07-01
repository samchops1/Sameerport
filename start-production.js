// Production startup script with proper error handling and health checks
import { execSync } from 'child_process';
import { spawn } from 'child_process';
import fs from 'fs';

console.log('🚀 Starting production deployment process...');

// Ensure we have required environment variables
process.env.NODE_ENV = 'production';

try {
  // Use complete deployment script that builds both frontend and backend
  console.log('📦 Running complete deployment build...');
  execSync('node deploy-complete.js', { stdio: 'inherit' });

  // Step 3: Verify build output exists
  if (!fs.existsSync('dist/index.js')) {
    throw new Error('Build failed - dist/index.js not found');
  }

  if (!fs.existsSync('dist/public/index.html')) {
    throw new Error('Frontend build failed - dist/public/index.html not found');
  }

  // Debug: Show the actual paths
  console.log('📁 Verifying file structure:');
  console.log('   Current working directory:', process.cwd());
  console.log('   Backend server:', fs.existsSync('dist/index.js') ? '✅' : '❌', 'dist/index.js');
  console.log('   Frontend assets:', fs.existsSync('dist/public') ? '✅' : '❌', 'dist/public/');
  console.log('   Frontend index:', fs.existsSync('dist/public/index.html') ? '✅' : '❌', 'dist/public/index.html');

  console.log('✅ Build complete, starting server...');

  // Step 4: Start the production server
  const server = spawn('node', ['dist/index.js'], { 
    stdio: 'inherit',
    cwd: process.cwd(),
    env: {
      ...process.env,
      NODE_ENV: 'production',
      PORT: '5000'
    }
  });

  // Handle server lifecycle
  server.on('close', (code) => {
    if (code !== 0) {
      console.error(`❌ Server exited with code ${code}`);
      process.exit(code);
    }
    console.log('Server stopped gracefully');
  });

  server.on('error', (err) => {
    console.error('❌ Server error:', err);
    process.exit(1);
  });

  // Graceful shutdown
  process.on('SIGINT', () => {
    console.log('\n🛑 Shutting down server...');
    server.kill('SIGTERM');
    setTimeout(() => {
      server.kill('SIGKILL');
      process.exit(0);
    }, 5000);
  });

  process.on('SIGTERM', () => {
    console.log('🛑 Received SIGTERM, shutting down...');
    server.kill('SIGTERM');
    setTimeout(() => {
      server.kill('SIGKILL');
      process.exit(0);
    }, 5000);
  });

} catch (error) {
  console.error('❌ Production startup failed:', error.message);
  process.exit(1);
}