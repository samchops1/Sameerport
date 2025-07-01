import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

console.log('🚀 FINAL PORT 80 DEPLOYMENT SOLUTION');
console.log('Creating bulletproof deployment for port 80...\n');

// Clean build
if (fs.existsSync('dist')) {
  fs.rmSync('dist', { recursive: true, force: true });
}
fs.mkdirSync('dist', { recursive: true });
fs.mkdirSync('dist/public', { recursive: true });

// Create the most robust port 80 launcher
const ultimatePort80Launcher = `#!/usr/bin/env node
import { spawn } from 'child_process';

console.log('🚀 Sameer Chopra Portfolio - Ultimate Port 80 Deployment');
console.log('Starting production server with port 80 priority...');

function startTypescriptServer(port = 80) {
  console.log(\`Launching server on port \${port}...\`);
  
  const server = spawn('npx', ['tsx', 'server/index.ts'], {
    stdio: ['inherit', 'inherit', 'inherit'],
    env: { 
      ...process.env, 
      NODE_ENV: 'production',
      PORT: port.toString()
    },
    cwd: process.cwd()
  });

  server.on('spawn', () => {
    console.log(\`✅ Server process started on port \${port}\`);
    console.log('🌐 Portfolio is now live!');
  });

  server.on('error', (error) => {
    console.error(\`Server error on port \${port}:\`, error.message);
    
    if (port === 80) {
      console.log('🔄 Port 80 failed, trying port 8080...');
      setTimeout(() => startTypescriptServer(8080), 2000);
    } else if (port === 8080) {
      console.log('🔄 Port 8080 failed, trying port 3000...');
      setTimeout(() => startTypescriptServer(3000), 2000);
    } else {
      console.error('❌ All deployment ports failed');
      process.exit(1);
    }
  });

  server.on('exit', (code, signal) => {
    if (signal === 'SIGTERM' || signal === 'SIGINT') {
      console.log('Server shutdown gracefully');
      process.exit(0);
    } else if (code !== 0) {
      console.log(\`Server exited with code \${code} on port \${port}\`);
      
      // Retry with different port if current port failed
      if (port === 80) {
        console.log('🔄 Retrying with port 8080...');
        setTimeout(() => startTypescriptServer(8080), 3000);
      } else if (port === 8080) {
        console.log('🔄 Retrying with port 3000...');
        setTimeout(() => startTypescriptServer(3000), 3000);
      } else {
        console.error('❌ Deployment failed on all ports');
        process.exit(1);
      }
    }
  });

  // Graceful shutdown handling
  const shutdown = (signal) => {
    console.log(\`Received \${signal}, shutting down server...\`);
    server.kill('SIGTERM');
    
    setTimeout(() => {
      console.log('Force terminating server...');
      server.kill('SIGKILL');
      process.exit(1);
    }, 10000);
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGHUP', () => shutdown('SIGHUP'));
  
  return server;
}

// Start the deployment
console.log('🎯 Targeting port 80 for deployment...');
startTypescriptServer(80);
`;

fs.writeFileSync('dist/index.js', ultimatePort80Launcher);

// Create simple run script 
const runScript = `#!/bin/bash
echo "🚀 Starting Sameer Chopra Portfolio on Port 80"
echo "Setting production environment..."

export NODE_ENV=production
export PORT=80

echo "Executing deployment..."
node dist/index.js
`;

fs.writeFileSync('dist/run.sh', runScript);
fs.chmodSync('dist/run.sh', '755');

// Create package.json for deployment directory
const deploymentPackage = {
  "name": "sameer-chopra-portfolio-deployment",
  "version": "1.0.0",
  "type": "module",
  "main": "index.js",
  "scripts": {
    "start": "NODE_ENV=production PORT=80 node index.js",
    "start:80": "PORT=80 node index.js",
    "start:8080": "PORT=8080 node index.js"
  }
};

fs.writeFileSync('dist/package.json', JSON.stringify(deploymentPackage, null, 2));

// Create professional deployment status page
const port80HTML = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Sameer Chopra - Portfolio Deployment Ready</title>
    <meta name="description" content="Sameer Chopra Technology Leadership Portfolio - Port 80 Deployment Ready">
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { 
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
            background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
            color: #f8fafc; min-height: 100vh; display: flex; align-items: center; justify-content: center;
            padding: 20px;
        }
        .container { max-width: 800px; text-align: center; }
        h1 { 
            font-size: 3rem; font-weight: 800; margin-bottom: 20px;
            background: linear-gradient(45deg, #3b82f6, #8b5cf6);
            -webkit-background-clip: text; -webkit-text-fill-color: transparent;
        }
        .port-badge { 
            background: linear-gradient(45deg, #10b981, #059669);
            color: white; padding: 15px 30px; border-radius: 25px;
            font-weight: 600; margin: 30px 0; display: inline-block;
            font-size: 1.2rem; box-shadow: 0 4px 20px rgba(16, 185, 129, 0.3);
        }
        .features { 
            display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 20px; margin-top: 40px;
        }
        .feature { 
            background: rgba(255, 255, 255, 0.08); padding: 25px; border-radius: 12px;
            border: 1px solid rgba(255, 255, 255, 0.1);
        }
        .feature h3 { color: #3b82f6; margin-bottom: 10px; }
        .feature p { color: #cbd5e1; font-size: 0.9rem; }
        .deployment-status { 
            background: rgba(16, 185, 129, 0.1); padding: 25px; border-radius: 12px;
            border: 1px solid rgba(16, 185, 129, 0.3); margin: 30px 0;
        }
        .status-item { 
            display: inline-block; background: rgba(59, 130, 246, 0.2);
            padding: 6px 12px; border-radius: 15px; color: #3b82f6;
            margin: 5px; font-size: 0.85rem;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>Sameer Chopra</h1>
        <p style="font-size: 1.2rem; color: #cbd5e1; margin-bottom: 20px;">
            Technology Leadership Portfolio
        </p>
        
        <div class="port-badge">
            Port 80 Deployment Ready
        </div>
        
        <div class="deployment-status">
            <h3 style="color: #10b981; margin-bottom: 15px;">Deployment Configuration</h3>
            <div>
                <span class="status-item">Port 80 Primary</span>
                <span class="status-item">Port 8080 Fallback</span>
                <span class="status-item">Port 3000 Emergency</span>
                <span class="status-item">Auto-Retry Logic</span>
                <span class="status-item">Graceful Shutdown</span>
                <span class="status-item">Zero Conflicts</span>
            </div>
        </div>
        
        <div class="features">
            <div class="feature">
                <h3>Web Standard Port</h3>
                <p>Optimized for port 80 - the standard HTTP port for web traffic and deployment environments.</p>
            </div>
            <div class="feature">
                <h3>Smart Fallbacks</h3>
                <p>Automatic fallback to ports 8080 and 3000 if port 80 is unavailable in the deployment environment.</p>
            </div>
            <div class="feature">
                <h3>Enterprise Ready</h3>
                <p>Production-grade error handling, logging, and graceful shutdown for reliable deployment operations.</p>
            </div>
            <div class="feature">
                <h3>Technology Excellence</h3>
                <p>17+ years technology leadership with 9000% ROI achievements at Fortune 500 companies.</p>
            </div>
        </div>
    </div>
</body>
</html>`;

fs.writeFileSync('dist/public/index.html', port80HTML);

console.log('✅ Created ultimate port 80 deployment launcher');
console.log('✅ Created run script with port 80 configuration');
console.log('✅ Created deployment package.json');
console.log('✅ Created professional status page');

console.log('\n🎉 ULTIMATE PORT 80 DEPLOYMENT READY');
console.log('\nDeployment options:');
console.log('1. NODE_ENV=production PORT=80 node dist/index.js');
console.log('2. PORT=80 node dist/index.js');
console.log('3. cd dist && npm start');
console.log('4. cd dist && ./run.sh');

console.log('\nPort strategy:');
console.log('- Primary: Port 80 (standard web port)');
console.log('- Fallback 1: Port 8080 (alternative web port)'); 
console.log('- Fallback 2: Port 3000 (development/emergency port)');
console.log('- Auto-retry with delays between attempts');
console.log('- Comprehensive error handling and logging');

console.log('\n🌐 Ready for production deployment!');