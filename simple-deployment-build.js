import { build } from 'esbuild';
import fs from 'fs';

console.log('Creating simple deployment build...');

// Clean build directory
if (fs.existsSync('dist')) {
  fs.rmSync('dist', { recursive: true, force: true });
}
fs.mkdirSync('dist', { recursive: true });

// Build backend only with clean ES module approach
console.log('Building backend...');
await build({
  entryPoints: ['server/index.ts'],
  bundle: true,
  platform: 'node',
  format: 'esm',
  outfile: 'dist/server.js',
  packages: 'external',
  target: 'node20',
  minify: false
});

// Create clean entry point that avoids all import conflicts
const cleanEntry = `// Clean ES module entry point
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Set globals for compatibility
globalThis.__filename = __filename;
globalThis.__dirname = __dirname;

// Start server
import('./server.js').catch(console.error);
`;

fs.writeFileSync('dist/index.js', cleanEntry);

// Create professional landing page
const landingPage = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Sameer Chopra - VP Engineering</title>
    <meta name="description" content="Sameer Chopra - VP Engineering at MGM Resorts with 17+ years of technology leadership experience">
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { 
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
            background: #0a0a0a;
            color: #ffffff;
            line-height: 1.6;
        }
        .hero { 
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            background: linear-gradient(135deg, #0f0f23 0%, #1a1a2e 50%, #16213e 100%);
            position: relative;
            overflow: hidden;
        }
        .hero::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: radial-gradient(circle at 50% 50%, rgba(100, 255, 218, 0.1) 0%, transparent 50%);
        }
        .container { 
            max-width: 1000px;
            text-align: center;
            padding: 3rem;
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
        }
        .role { 
            font-size: clamp(1.2rem, 3vw, 1.8rem);
            color: #64ffda;
            margin-bottom: 2rem;
            font-weight: 600;
        }
        .experience { 
            font-size: clamp(1rem, 2.5vw, 1.3rem);
            margin-bottom: 3rem;
            opacity: 0.9;
            max-width: 600px;
            margin-left: auto;
            margin-right: auto;
        }
        .stats {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 2rem;
            margin: 3rem 0;
        }
        .stat {
            background: rgba(255, 255, 255, 0.05);
            padding: 2rem;
            border-radius: 12px;
            border: 1px solid rgba(100, 255, 218, 0.2);
        }
        .stat-number {
            font-size: 2.5rem;
            font-weight: bold;
            color: #64ffda;
            display: block;
        }
        .stat-label {
            font-size: 0.9rem;
            opacity: 0.8;
            margin-top: 0.5rem;
        }
        .cta {
            margin-top: 3rem;
        }
        .btn {
            display: inline-block;
            padding: 1rem 2rem;
            margin: 0.5rem;
            border-radius: 8px;
            text-decoration: none;
            font-weight: 600;
            transition: all 0.3s ease;
        }
        .btn-primary {
            background: #64ffda;
            color: #0a0a0a;
        }
        .btn-primary:hover {
            background: #4fd1c7;
            transform: translateY(-2px);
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
                <a href="https://www.linkedin.com/in/sameer-chopra-78721116/" class="btn btn-primary">Connect on LinkedIn</a>
                <a href="/api/health" class="btn btn-secondary">View Portfolio</a>
            </div>
            
            <div class="loading">Full interactive portfolio loading...</div>
        </div>
    </div>
</body>
</html>`;

fs.writeFileSync('dist/index.html', landingPage);

console.log('Deployment build completed');
console.log('Created:');
console.log('  - dist/index.js (server entry)');
console.log('  - dist/server.js (bundled server)');
console.log('  - dist/index.html (landing page)');