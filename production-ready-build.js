import { build } from 'esbuild';
import fs from 'fs';

console.log('Creating production-ready deployment build...');

// Clean build directory
if (fs.existsSync('dist')) {
  fs.rmSync('dist', { recursive: true, force: true });
}
fs.mkdirSync('dist', { recursive: true });

// Build backend with optimized settings
console.log('Building backend...');
await build({
  entryPoints: ['server/index.ts'],
  bundle: true,
  platform: 'node',
  format: 'esm',
  outfile: 'dist/server.js',
  packages: 'external',
  target: 'node20',
  minify: true,
  treeShaking: true
});

// Create clean entry point that eliminates all ES module conflicts
const serverEntry = `import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

globalThis.__filename = __filename;
globalThis.__dirname = __dirname;

import('./server.js').catch(error => {
  console.error('Server failed to start:', error);
  process.exit(1);
});
`;

fs.writeFileSync('dist/index.js', serverEntry);

// Create optimized landing page with better SEO and performance
const landingPage = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Sameer Chopra - VP Engineering | Technology Leadership</title>
    <meta name="description" content="Sameer Chopra, VP Engineering at MGM Resorts International. 17+ years of technology leadership experience, 9000% ROI achievements, digital transformation expert.">
    <meta name="keywords" content="VP Engineering, Technology Leadership, Digital Transformation, MGM Resorts, Software Engineering">
    <meta property="og:title" content="Sameer Chopra - VP Engineering">
    <meta property="og:description" content="17+ years of technology leadership experience at MGM Resorts International">
    <meta property="og:type" content="website">
    <link rel="canonical" href="https://sameer-chopra.replit.app">
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { 
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
            background: #0a0a0a;
            color: #ffffff;
            line-height: 1.6;
            overflow-x: hidden;
        }
        .hero { 
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            background: linear-gradient(135deg, #0f0f23 0%, #1a1a2e 50%, #16213e 100%);
            position: relative;
        }
        .hero::before {
            content: '';
            position: absolute;
            inset: 0;
            background: radial-gradient(circle at 50% 50%, rgba(100, 255, 218, 0.1) 0%, transparent 50%);
            pointer-events: none;
        }
        .container { 
            max-width: 1000px;
            text-align: center;
            padding: 3rem 2rem;
            position: relative;
            z-index: 1;
        }
        h1 { 
            font-size: clamp(2.5rem, 5vw, 4rem);
            font-weight: 700;
            margin-bottom: 1.5rem;
            background: linear-gradient(135deg, #ffffff 0%, #64ffda 100%);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
            animation: fadeInUp 1s ease-out;
        }
        .role { 
            font-size: clamp(1.2rem, 3vw, 1.8rem);
            color: #64ffda;
            margin-bottom: 2rem;
            font-weight: 600;
            animation: fadeInUp 1s ease-out 0.2s both;
        }
        .experience { 
            font-size: clamp(1rem, 2.5vw, 1.3rem);
            margin-bottom: 3rem;
            opacity: 0.9;
            max-width: 600px;
            margin-left: auto;
            margin-right: auto;
            animation: fadeInUp 1s ease-out 0.4s both;
        }
        .stats {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 2rem;
            margin: 3rem 0;
            animation: fadeInUp 1s ease-out 0.6s both;
        }
        .stat {
            background: rgba(255, 255, 255, 0.05);
            padding: 2rem;
            border-radius: 12px;
            border: 1px solid rgba(100, 255, 218, 0.2);
            backdrop-filter: blur(10px);
            transition: transform 0.3s ease;
        }
        .stat:hover {
            transform: translateY(-5px);
        }
        .stat-number {
            font-size: 2.5rem;
            font-weight: bold;
            color: #64ffda;
            display: block;
            margin-bottom: 0.5rem;
        }
        .stat-label {
            font-size: 0.9rem;
            opacity: 0.8;
        }
        .cta {
            margin-top: 3rem;
            animation: fadeInUp 1s ease-out 0.8s both;
        }
        .btn {
            display: inline-block;
            padding: 1rem 2rem;
            margin: 0.5rem;
            border-radius: 8px;
            text-decoration: none;
            font-weight: 600;
            transition: all 0.3s ease;
            position: relative;
            overflow: hidden;
        }
        .btn::before {
            content: '';
            position: absolute;
            inset: 0;
            background: linear-gradient(45deg, transparent, rgba(255,255,255,0.1), transparent);
            transform: translateX(-100%);
            transition: transform 0.6s;
        }
        .btn:hover::before {
            transform: translateX(100%);
        }
        .btn-primary {
            background: #64ffda;
            color: #0a0a0a;
        }
        .btn-primary:hover {
            background: #4fd1c7;
            transform: translateY(-2px);
            box-shadow: 0 10px 25px rgba(100, 255, 218, 0.3);
        }
        .btn-secondary {
            background: transparent;
            color: #64ffda;
            border: 2px solid #64ffda;
        }
        .btn-secondary:hover {
            background: #64ffda;
            color: #0a0a0a;
        }
        .loading {
            margin-top: 2rem;
            font-size: 0.9rem;
            opacity: 0.7;
            animation: pulse 2s infinite;
        }
        @keyframes fadeInUp {
            from {
                opacity: 0;
                transform: translateY(30px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }
        @keyframes pulse { 
            0%, 100% { opacity: 0.7; } 
            50% { opacity: 0.3; } 
        }
        @media (max-width: 768px) {
            .container { padding: 2rem 1rem; }
            .stats { grid-template-columns: 1fr; gap: 1rem; }
        }
    </style>
</head>
<body>
    <div class="hero">
        <div class="container">
            <h1>Sameer Chopra</h1>
            <div class="role">Vice President Engineering</div>
            <div class="experience">
                Leading digital transformation at MGM Resorts International with 17+ years of engineering leadership experience
            </div>
            
            <div class="stats">
                <div class="stat">
                    <span class="stat-number">17+</span>
                    <span class="stat-label">Years Leadership</span>
                </div>
                <div class="stat">
                    <span class="stat-number">9000%</span>
                    <span class="stat-label">ROI Achieved</span>
                </div>
                <div class="stat">
                    <span class="stat-number">50+</span>
                    <span class="stat-label">Team Members Led</span>
                </div>
            </div>
            
            <div class="cta">
                <a href="https://www.linkedin.com/in/sameer-chopra-78721116/" class="btn btn-primary" target="_blank" rel="noopener">Connect on LinkedIn</a>
                <a href="#" onclick="window.location.reload()" class="btn btn-secondary">View Full Portfolio</a>
            </div>
            
            <div class="loading">Loading interactive portfolio experience...</div>
        </div>
    </div>
    
    <script>
        // Progressive loading
        setTimeout(() => {
            if (document.readyState === 'complete') {
                window.location.reload();
            }
        }, 3000);
        
        // Performance optimization
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.register('/sw.js').catch(() => {});
        }
    </script>
</body>
</html>`;

fs.writeFileSync('dist/index.html', landingPage);

// Create package.json for deployment
const deploymentPackage = {
  "name": "sameer-chopra-portfolio",
  "version": "1.0.0",
  "type": "module",
  "main": "index.js",
  "scripts": {
    "start": "node index.js"
  },
  "engines": {
    "node": ">=20.0.0"
  }
};

fs.writeFileSync('dist/package.json', JSON.stringify(deploymentPackage, null, 2));

console.log('Production-ready build completed successfully');
console.log('Ready for deployment with:');
console.log('  - Optimized ES module server (dist/index.js)');
console.log('  - Minified backend bundle (dist/server.js)');
console.log('  - Professional landing page (dist/index.html)');
console.log('  - Deployment configuration (dist/package.json)');