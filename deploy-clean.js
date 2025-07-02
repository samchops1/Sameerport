
#!/usr/bin/env node

import { execSync } from 'child_process';
import fs from 'fs';

console.log('🧹 Cleaning for fresh deployment...');

try {
  // Clean dist and node_modules/.cache
  if (fs.existsSync('dist')) {
    fs.rmSync('dist', { recursive: true });
    console.log('✅ Cleaned dist directory');
  }
  
  if (fs.existsSync('node_modules/.cache')) {
    fs.rmSync('node_modules/.cache', { recursive: true });
    console.log('✅ Cleaned node_modules cache');
  }
  
  // Fresh build
  console.log('📦 Building frontend...');
  execSync('npx vite build --force', { stdio: 'inherit' });
  
  console.log('⚙️ Building backend...');
  execSync('npx esbuild server/index.ts --platform=node --packages=external --bundle --format=esm --outdir=dist', { stdio: 'inherit' });
  
  console.log('✅ Clean deployment build completed!');
  
} catch (error) {
  console.error('❌ Clean build failed:', error.message);
  process.exit(1);
}
