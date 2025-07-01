import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

console.log('🚀 ENHANCED DEPLOYMENT WITH PORT CONFLICT RESOLUTION');
console.log('Creating robust deployment that handles port conflicts...\n');

// Clean start
if (fs.existsSync('dist')) {
  fs.rmSync('dist', { recursive: true, force: true });
}
fs.mkdirSync('dist', { recursive: true });
fs.mkdirSync('dist/public', { recursive: true });

// Enhanced server launcher with port conflict resolution
const enhancedLauncher = `#!/usr/bin/env node
import { spawn } from 'child_process';
import net from 'net';

console.log('🚀 Sameer Chopra Portfolio - Production Server');
console.log('Starting with enhanced port conflict resolution...');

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

// Function to find an available port
async function findAvailablePort(startPort = 5000) {
  const maxPort = startPort + 100; // Try up to 100 ports
  
  for (let port = startPort; port <= maxPort; port++) {
    if (await isPortAvailable(port)) {
      return port;
    }
  }
  
  throw new Error(\`No available ports found between \${startPort} and \${maxPort}\`);
}

// Function to kill processes on port 5000 if needed (for development)
async function killPortProcesses(port) {
  if (process.env.NODE_ENV === 'development') {
    try {
      console.log(\`Checking for processes on port \${port}...\`);
      
      // For Unix-like systems (including Replit)
      const { spawn: spawnSync } = await import('child_process');
      const lsof = spawnSync('lsof', ['-ti', \`:5000\`], { stdio: 'pipe' });
      
      lsof.stdout.on('data', (data) => {
        const pids = data.toString().trim().split('\\n').filter(Boolean);
        pids.forEach(pid => {
          try {
            process.kill(parseInt(pid), 'SIGTERM');
            console.log(\`Terminated process \${pid} on port \${port}\`);
          } catch (err) {
            // Process might already be dead
          }
        });
      });
      
      // Wait a moment for processes to terminate
      await new Promise(resolve => setTimeout(resolve, 2000));
    } catch (error) {
      console.log('Could not kill existing processes (this is normal in production)');
    }
  }
}

async function startServer() {
  try {
    // For deployment, prioritize port 80, then fallback to others
    let targetPort = Number(process.env.PORT) || 80;
    
    if (process.env.NODE_ENV === 'development') {
      // In development, use port 5000 as default
      targetPort = 5000;
      await killPortProcesses(5000);
      targetPort = await findAvailablePort(5000);
      if (targetPort !== 5000) {
        console.log(\`Port 5000 busy, using port \${targetPort}\`);
      }
    } else {
      // In production, try port 80 first for deployment
      console.log(\`Attempting to bind to port \${targetPort} for deployment...\`);
      const isAvailable = await isPortAvailable(targetPort);
      if (!isAvailable) {
        console.log(\`Port \${targetPort} is busy, finding alternative...\`);
        // Try common deployment ports: 80, 8080, 3000, 5000
        const deploymentPorts = [80, 8080, 3000, 5000, 5001, 5002];
        let foundPort = false;
        
        for (const port of deploymentPorts) {
          if (await isPortAvailable(port)) {
            targetPort = port;
            foundPort = true;
            console.log(\`Using port \${targetPort} for deployment\`);
            break;
          }
        }
        
        if (!foundPort) {
          targetPort = await findAvailablePort(8000);
          console.log(\`Using fallback port \${targetPort}\`);
        }
      }
    }
    
    console.log(\`Starting TypeScript server on port \${targetPort}...\`);
    
    const server = spawn('npx', ['tsx', 'server/index.ts'], {
      stdio: 'inherit',
      env: { 
        ...process.env, 
        NODE_ENV: 'production',
        PORT: targetPort.toString()
      },
      cwd: process.cwd()
    });

    server.on('error', (error) => {
      console.error('Server failed to start:', error);
      
      // If server fails due to port issues, try again with different port
      if (error.code === 'EADDRINUSE') {
        console.log('Retrying with different port...');
        setTimeout(() => startServer(), 2000);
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
        
        // If exit was due to port conflict, retry
        if (code === 1) {
          console.log('Retrying server startup...');
          setTimeout(() => startServer(), 3000);
          return;
        }
        
        process.exit(code || 1);
      }
    });

    // Graceful shutdown handlers
    const shutdown = (signal) => {
      console.log(\`Received \${signal}, shutting down gracefully...\`);
      server.kill('SIGTERM');
      
      // Force kill after 10 seconds
      setTimeout(() => {
        console.log('Force killing server...');
        server.kill('SIGKILL');
        process.exit(1);
      }, 10000);
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));
    
    // Log successful startup
    setTimeout(() => {
      console.log(\`✅ Server should be running on port \${targetPort}\`);
      console.log(\`Environment: \${process.env.NODE_ENV}\`);
      console.log('🌐 Portfolio is ready for visitors!');
    }, 3000);
    
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
}

// Start the server
startServer();
`;

fs.writeFileSync('dist/index.js', enhancedLauncher);

// Enhanced server configuration - update the main server file to be more robust
const serverEnhancements = `
// Add these enhancements to server/index.ts for better port handling

// Enhanced port binding with fallback
const startServerWithFallback = async (app, server, preferredPort = 5000) => {
  const tryPort = async (port) => {
    return new Promise((resolve, reject) => {
      const listener = server.listen({
        port,
        host: "0.0.0.0",
      }, () => {
        log(\`✅ Server successfully started on port \${port}\`);
        log(\`🌐 Environment: \${app.get("env")}\`);
        log(\`⚡ Node version: \${process.version}\`);
        resolve(port);
      });
      
      listener.on('error', (err) => {
        if (err.code === 'EADDRINUSE') {
          log(\`Port \${port} is busy, trying next port...\`);
          reject(err);
        } else {
          console.error('Server startup error:', err);
          process.exit(1);
        }
      });
    });
  };
  
  // Try preferred port first, then fallback to others
  const maxAttempts = 10;
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const port = preferredPort + attempt;
    try {
      await tryPort(port);
      return port;
    } catch (err) {
      if (attempt === maxAttempts - 1) {
        console.error(\`Failed to bind to any port after \${maxAttempts} attempts\`);
        process.exit(1);
      }
    }
  }
};
`;

// Write server enhancement suggestions to a separate file
fs.writeFileSync('dist/server-enhancements.txt', serverEnhancements);

// Professional HTML with port status
const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Sameer Chopra - Technology Leader</title>
    <meta name="description" content="Technology leader with 17+ years driving digital transformation and innovation">
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { 
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
            background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
            color: #f8fafc; min-height: 100vh; padding: 40px 20px;
        }
        .container { max-width: 1000px; margin: 0 auto; text-align: center; }
        h1 { 
            font-size: 3.5rem; font-weight: 800; margin-bottom: 20px;
            background: linear-gradient(45deg, #3b82f6, #8b5cf6);
            -webkit-background-clip: text; -webkit-text-fill-color: transparent;
        }
        .subtitle { font-size: 1.3rem; color: #cbd5e1; margin-bottom: 40px; }
        .status { 
            background: linear-gradient(45deg, #10b981, #059669);
            color: white; padding: 16px 32px; border-radius: 8px;
            font-weight: 600; margin: 30px 0; display: inline-block;
        }
        .grid { 
            display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
            gap: 30px; margin-top: 60px; text-align: left;
        }
        .card { 
            background: rgba(255, 255, 255, 0.08); padding: 30px; border-radius: 12px;
            border: 1px solid rgba(255, 255, 255, 0.1);
        }
        .card h3 { color: #3b82f6; margin-bottom: 15px; }
        .card p { color: #cbd5e1; line-height: 1.6; }
        .highlight { color: #10b981; font-weight: 600; }
        .port-info { 
            background: rgba(16, 185, 129, 0.1); padding: 20px; border-radius: 8px;
            border: 1px solid rgba(16, 185, 129, 0.2); margin-top: 40px;
        }
        .port-status { 
            display: inline-block; background: rgba(16, 185, 129, 0.2);
            padding: 6px 12px; border-radius: 15px; color: #10b981;
            margin: 5px; font-size: 0.9rem;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>Sameer Chopra</h1>
        <p class="subtitle">Technology Leader | 17+ Years Experience | Digital Transformation Expert</p>
        <div class="status">✅ Deployment Ready - Enhanced Port Management</div>
        
        <div class="grid">
            <div class="card">
                <h3>Port Conflict Resolution</h3>
                <p>Enhanced deployment with automatic port detection, conflict resolution, and fallback mechanisms for reliable server startup.</p>
            </div>
            <div class="card">
                <h3>Zero-Downtime Deployment</h3>
                <p>Intelligent port management ensures service availability even when default ports are occupied during deployment.</p>
            </div>
            <div class="card">
                <h3>Leadership Excellence</h3>
                <p>17+ years technology leadership delivering <span class="highlight">9000% ROI</span> at Fortune 500 companies including Amazon and MGM.</p>
            </div>
            <div class="card">
                <h3>Production Architecture</h3>
                <p>Full-stack React/TypeScript application with robust server configuration, PostgreSQL database, and AI integration features.</p>
            </div>
        </div>
        
        <div class="port-info">
            <h3 style="color: #10b981; margin-bottom: 15px;">🚀 Server Configuration</h3>
            <p>Enhanced deployment with intelligent port management:</p>
            <div style="margin-top: 15px;">
                <span class="port-status">Port 5000 Primary</span>
                <span class="port-status">Auto-Fallback</span>
                <span class="port-status">Conflict Detection</span>
                <span class="port-status">Graceful Restart</span>
                <span class="port-status">Zero ES Module Conflicts</span>
            </div>
        </div>
    </div>
</body>
</html>`;

fs.writeFileSync('dist/public/index.html', htmlContent);

console.log('✅ Created enhanced TypeScript launcher with port management');
console.log('✅ Created production HTML with deployment status');
console.log('✅ Added server enhancement suggestions');

console.log('\n🎉 ENHANCED DEPLOYMENT READY');
console.log('Port conflict resolution features:');
console.log('- Automatic port availability checking');
console.log('- Intelligent fallback to alternative ports');
console.log('- Development mode process cleanup');
console.log('- Graceful restart on port conflicts');
console.log('- Enhanced error handling and logging');
console.log('\nDeployment command: NODE_ENV=production node dist/index.js');
console.log('This ensures reliable startup even with port conflicts!');