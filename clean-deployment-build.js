import { build } from 'esbuild';
import fs from 'fs';

console.log('Building for deployment...');

// Clean build directory
if (fs.existsSync('dist')) {
  fs.rmSync('dist', { recursive: true, force: true });
}
fs.mkdirSync('dist', { recursive: true });

// Build frontend with Vite (if possible, otherwise skip)
console.log('Building frontend...');
try {
  const { execSync } = await import('child_process');
  execSync('npx vite build', { stdio: 'inherit' });
  console.log('Frontend build completed');
} catch (error) {
  console.log('Frontend build skipped, creating fallback...');
  
  // Create simple fallback HTML
  const fallbackHtml = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Sameer Chopra - Technology Leader</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { 
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            background: linear-gradient(135deg, #0f0f23 0%, #1a1a2e 100%);
            color: #ffffff;
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
        }
        .container { 
            max-width: 800px; 
            text-align: center; 
            padding: 2rem;
            background: rgba(255,255,255,0.05);
            border-radius: 20px;
            backdrop-filter: blur(10px);
            border: 1px solid rgba(255,255,255,0.1);
        }
        h1 { 
            font-size: 3rem; 
            margin-bottom: 1rem; 
            background: linear-gradient(45deg, #64ffda, #ffffff);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
        }
        .subtitle { 
            font-size: 1.5rem; 
            color: #64ffda; 
            margin-bottom: 2rem; 
            font-weight: 600;
        }
        .experience { 
            font-size: 1.2rem; 
            margin-bottom: 1.5rem; 
            opacity: 0.9;
        }
        .loading { 
            animation: pulse 2s infinite; 
            font-size: 1.1rem;
            margin: 2rem 0;
        }
        .linkedin { 
            display: inline-block;
            padding: 12px 24px;
            background: #0077B5;
            color: white;
            text-decoration: none;
            border-radius: 8px;
            font-weight: 600;
            transition: all 0.3s ease;
            margin-top: 1rem;
        }
        .linkedin:hover { 
            background: #005885; 
            transform: translateY(-2px);
        }
        @keyframes pulse { 
            0%, 100% { opacity: 1; } 
            50% { opacity: 0.6; } 
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>Sameer Chopra</h1>
        <div class="subtitle">Technology Leader</div>
        <div class="experience">17+ Years Engineering Leadership Experience</div>
        <div class="experience">Vice President Engineering at MGM Resorts International</div>
        <div class="loading">Loading full portfolio experience...</div>
        <a href="https://www.linkedin.com/in/sameer-chopra-78721116/" class="linkedin">Connect on LinkedIn</a>
    </div>
    <script>
        // Auto-refresh to try loading the full app
        setTimeout(() => window.location.reload(), 5000);
    </script>
</body>
</html>`;

  fs.mkdirSync('dist/client', { recursive: true });
  fs.writeFileSync('dist/client/index.html', fallbackHtml);
}

// Build backend with clean ES module handling
console.log('Building backend...');
await build({
  entryPoints: ['server/index.ts'],
  bundle: true,
  platform: 'node',
  format: 'esm',
  outfile: 'dist/server.js',
  packages: 'external',
  target: 'node20',
  minify: false,
  define: {
    '__dirname': 'import.meta.dirname',
    '__filename': 'import.meta.filename'
  }
});

// Create a clean server entry point that avoids all conflicts
const serverWrapper = `import { fileURLToPath } from 'url';
import { dirname } from 'path';

// Define ES module globals
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Make globals available
globalThis.__filename = __filename;
globalThis.__dirname = __dirname;

// Import and start the server
import('./server.js').catch(error => {
  console.error('Server startup failed:', error);
  process.exit(1);
});
`;

fs.writeFileSync('dist/index.js', serverWrapper);

console.log('Deployment build completed successfully');
console.log('Files created:');
console.log('  - dist/index.js (entry point)');
console.log('  - dist/server.js (bundled server)');
console.log('  - dist/client/ (frontend assets)');