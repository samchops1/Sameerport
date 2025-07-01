#!/usr/bin/env node

import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

async function build() {
  try {
    console.log('Building frontend...');
    await execAsync('vite build');
    
    console.log('Building backend with CommonJS format...');
    await execAsync('esbuild server/index.ts --platform=node --packages=external --bundle --format=cjs --outdir=dist');
    
    console.log('Build completed successfully!');
  } catch (error) {
    console.error('Build failed:', error);
    process.exit(1);
  }
}

build();