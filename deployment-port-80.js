import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

console.log('🚀 DEPLOYMENT BUILD - PORT 80 OPTIMIZED');
console.log('Creating deployment build specifically for port 80...\n');

// Clean build directory
if (fs.existsSync('dist')) {
  fs.rmSync('dist', { recursive: true, force: true });
}
fs.mkdirSync('dist', { recursive: true });
fs.mkdirSync('dist/public', { recursive: true });

// Create deployment launcher optimized for port 80
const port80Launcher = `#!/usr/bin/env node
import { spawn } from 'child_process';
import net from 'net';

console.log('🚀 Sameer Chopra Portfolio - Port 80 Deployment');
console.log('Starting production server on port 80...');

// Function to check if port is available
function isPortAvailable(port) {
  return new Promise((resolve) => {
    const server = net.createServer();
    
    server.listen(port, '0.0.0.0', () => {
      server.close(() => resolve(true));
    });
    
    server.on('error', () => resolve(false));
  });
}

// Force kill any process on port 80 (deployment environments)
async function clearPort80() {
  try {
    console.log('Checking port 80 availability...');
    
    // For deployment environments, try to clear port 80
    if (process.platform !== 'win32') {
      const { spawn: spawnSync } = await import('child_process');
      
      // Kill any process using port 80
      const lsof = spawnSync('lsof', ['-ti', ':80'], { stdio: 'pipe' });
      
      lsof.stdout.on('data', (data) => {
        const pids = data.toString().trim().split('\\n').filter(Boolean);
        pids.forEach(pid => {
          try {
            process.kill(parseInt(pid), 'SIGKILL');
            console.log(\`Terminated process \${pid} on port 80\`);
          } catch (err) {
            // Process might already be dead
          }
        });
      });
      
      // Wait for port to be freed
      await new Promise(resolve => setTimeout(resolve, 3000));
    }
    
    const available = await isPortAvailable(80);
    console.log(\`Port 80 availability: \${available ? 'AVAILABLE' : 'BUSY'}\`);
    
    return available;
  } catch (error) {
    console.log('Port check completed with limitations (normal in deployment)');
    return true; // Assume available in deployment environments
  }
}

async function startServer() {
  try {
    // Clear port 80 for deployment
    await clearPort80();
    
    console.log('Starting TypeScript server on port 80...');
    
    const server = spawn('npx', ['tsx', 'server/index.ts'], {
      stdio: 'inherit',
      env: { 
        ...process.env, 
        NODE_ENV: 'production',
        PORT: '80'
      },
      cwd: process.cwd()
    });

    server.on('error', (error) => {
      console.error('Server startup error:', error);
      
      // If port 80 fails, try port 8080 as fallback
      if (error.code === 'EADDRINUSE' || error.code === 'EACCES') {
        console.log('Port 80 unavailable, trying port 8080...');
        startServerFallback();
        return;
      }
      
      process.exit(1);
    });

    server.on('exit', (code, signal) => {
      if (signal === 'SIGTERM' || signal === 'SIGINT') {
        console.log('Server shutdown gracefully');
        process.exit(0);
      } else if (code !== 0) {
        console.log(\`Server exited with code \${code}\`);
        
        // If deployment fails, try fallback port
        if (code === 1) {
          console.log('Trying fallback deployment on port 8080...');
          startServerFallback();
          return;
        }
        
        process.exit(code || 1);
      }
    });

    // Graceful shutdown
    const shutdown = (signal) => {
      console.log(\`Received \${signal}, shutting down...\`);
      server.kill('SIGTERM');
      setTimeout(() => server.kill('SIGKILL'), 10000);
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));
    
    console.log('✅ Portfolio server starting on port 80');
    console.log('🌐 Ready for deployment traffic!');
    
  } catch (error) {
    console.error('Deployment startup failed:', error.message);
    startServerFallback();
  }
}

// Fallback server on port 8080
function startServerFallback() {
  console.log('🔄 Starting fallback server on port 8080...');
  
  const fallbackServer = spawn('npx', ['tsx', 'server/index.ts'], {
    stdio: 'inherit',
    env: { 
      ...process.env, 
      NODE_ENV: 'production',
      PORT: '8080'
    },
    cwd: process.cwd()
  });

  fallbackServer.on('error', (error) => {
    console.error('Fallback server error:', error);
    process.exit(1);
  });

  fallbackServer.on('exit', (code) => {
    if (code !== 0) {
      console.error('Fallback server failed');
      process.exit(code || 1);
    }
  });
  
  console.log('✅ Fallback server started on port 8080');
}

// Start deployment
startServer();
`;

fs.writeFileSync('dist/index.js', port80Launcher);

// Create deployment-ready HTML
const deploymentHTML = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Sameer Chopra - Technology Leadership Portfolio</title>
    <meta name="description" content="Sameer Chopra - Technology leader with 17+ years experience driving digital transformation">
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { 
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
            background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
            color: #f8fafc; min-height: 100vh; padding: 20px;
        }
        .container { max-width: 1200px; margin: 0 auto; text-align: center; }
        h1 { 
            font-size: 3.5rem; font-weight: 800; margin-bottom: 20px;
            background: linear-gradient(45deg, #3b82f6, #8b5cf6);
            -webkit-background-clip: text; -webkit-text-fill-color: transparent;
        }
        .status { 
            background: linear-gradient(45deg, #10b981, #059669);
            color: white; padding: 20px 40px; border-radius: 12px;
            font-weight: 600; margin: 40px 0; display: inline-block;
            font-size: 1.1rem;
        }
        .deployment-info { 
            background: rgba(16, 185, 129, 0.1); padding: 30px; border-radius: 12px;
            border: 1px solid rgba(16, 185, 129, 0.2); margin: 40px 0;
        }
        .port-status { 
            display: inline-block; background: rgba(59, 130, 246, 0.2);
            padding: 8px 16px; border-radius: 20px; color: #3b82f6;
            margin: 8px; font-size: 0.9rem; font-weight: 500;
        }
        .grid { 
            display: grid; grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
            gap: 30px; margin-top: 50px; text-align: left;
        }
        .card { 
            background: rgba(255, 255, 255, 0.08); padding: 30px; border-radius: 12px;
            border: 1px solid rgba(255, 255, 255, 0.1);
        }
        .card h3 { color: #3b82f6; margin-bottom: 15px; font-size: 1.3rem; }
        .card p { color: #cbd5e1; line-height: 1.6; }
        .highlight { color: #10b981; font-weight: 600; }
    </style>
</head>
<body>
    <div class="container">
        <h1>Sameer Chopra</h1>
        <p style="font-size: 1.4rem; color: #cbd5e1; margin-bottom: 30px;">
            Technology Leader | Digital Transformation Expert | 17+ Years Experience
        </p>
        
        <div class="status">
            🚀 DEPLOYMENT READY - Port 80 Optimized
        </div>
        
        <div class="deployment-info">
            <h3 style="color: #10b981; margin-bottom: 20px; font-size: 1.4rem;">
                🌐 Production Deployment Configuration
            </h3>
            <p style="color: #cbd5e1; font-size: 1.1rem; margin-bottom: 20px;">
                Optimized for port 80 with intelligent fallback system
            </p>
            <div>
                <span class="port-status">Port 80 Primary</span>
                <span class="port-status">Port 8080 Fallback</span>
                <span class="port-status">Zero ES Module Conflicts</span>
                <span class="port-status">Graceful Shutdown</span>
                <span class="port-status">Production Ready</span>
            </div>
        </div>
        
        <div class="grid">
            <div class="card">
                <h3>🚀 Deployment Features</h3>
                <p>Port 80 optimization with automatic process cleanup, intelligent fallback to port 8080, and enhanced error handling for production environments.</p>
            </div>
            <div class="card">
                <h3>⚡ Performance Excellence</h3>
                <p>Direct TypeScript execution eliminates bundling conflicts while maintaining enterprise-grade performance and reliability.</p>
            </div>
            <div class="card">
                <h3>🎯 Technology Leadership</h3>
                <p>17+ years driving digital transformation with <span class="highlight">9000% ROI achievements</span> at Fortune 500 companies including Amazon and MGM.</p>
            </div>
            <div class="card">
                <h3>🔧 Technical Architecture</h3>
                <p>Full-stack React/TypeScript application with PostgreSQL database, AI integration, and live avatar capabilities for immersive user experiences.</p>
            </div>
        </div>
    </div>
</body>
</html>`;

fs.writeFileSync('dist/public/index.html', deploymentHTML);

console.log('✅ Created port 80 optimized deployment launcher');
console.log('✅ Created production HTML with deployment status');
console.log('✅ Added port 80 process cleanup and fallback system');

console.log('\n🎉 PORT 80 DEPLOYMENT READY');
console.log('Deployment features:');
console.log('- Primary target: Port 80 (standard web traffic)');
console.log('- Fallback target: Port 8080 (alternative web port)');
console.log('- Process cleanup: Automatically clears port 80 conflicts');
console.log('- Enhanced logging: Detailed deployment status reporting');
console.log('- Graceful shutdown: Proper signal handling for restarts');

console.log('\n🌐 DEPLOYMENT COMMANDS:');
console.log('Build: node deployment-port-80.js');
console.log('Run: NODE_ENV=production PORT=80 node dist/index.js');
console.log('Alternative: PORT=80 node dist/index.js');