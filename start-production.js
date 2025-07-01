// First build the production files, then start the server
import { execSync } from 'child_process';
import { spawn } from 'child_process';

console.log('Building production deployment...');
execSync('node deploy-fixed.js', { stdio: 'inherit' });

console.log('Starting production server...');
const server = spawn('node', ['dist/index.js'], { 
  stdio: 'inherit',
  cwd: process.cwd()
});

server.on('close', (code) => {
  console.log(`Server exited with code ${code}`);
});

process.on('SIGINT', () => {
  console.log('Shutting down server...');
  server.kill();
  process.exit(0);
});