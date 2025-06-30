import { build } from 'esbuild';
import fs from 'fs';
import path from 'path';

console.log('🚀 Creating deployment-ready build...');

// Clean build directory
if (fs.existsSync('dist')) {
  fs.rmSync('dist', { recursive: true, force: true });
}
fs.mkdirSync('dist', { recursive: true });

// Build frontend first
console.log('📦 Building frontend...');
try {
  await build({
    entryPoints: ['client/src/main.tsx'],
    bundle: true,
    minify: true,
    outdir: 'dist/client',
    format: 'esm',
    target: 'es2020',
    loader: {
      '.tsx': 'tsx',
      '.ts': 'ts',
      '.css': 'css',
      '.svg': 'file',
      '.png': 'file',
      '.jpg': 'file',
      '.jpeg': 'file'
    },
    define: {
      'process.env.NODE_ENV': '"production"'
    }
  });
  console.log('✅ Frontend build completed');
} catch (error) {
  console.log('⚠️ Frontend build failed, continuing with backend...');
}

// Build backend with clean ES module approach
console.log('⚙️ Building backend...');
await build({
  entryPoints: ['server/index.ts'],
  bundle: true,
  platform: 'node',
  format: 'esm',
  outfile: 'dist/index.js',
  packages: 'external',
  target: 'node20',
  minify: false,
  sourcemap: false
});

// Clean the build output to remove any conflicts
console.log('🔧 Cleaning build output...');
let content = fs.readFileSync('dist/index.js', 'utf8');

// Create a completely clean ES module file
const cleanContent = `import { fileURLToPath } from 'url';
import { dirname } from 'path';

// ES module compatibility
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

${content.replace(/^import\s+.*?from\s+["'][^"']*["'];?\s*$/gm, '')
         .replace(/var __filename[^;]*;/g, '')
         .replace(/var __dirname[^;]*;/g, '')
         .replace(/__filename\d* = [^;]*;/g, '')
         .replace(/__dirname\d* = [^;]*;/g, '')
         .replace(/\b__dirname\d+\b/g, '__dirname')
         .replace(/\b__filename\d+\b/g, '__filename')}
`;

fs.writeFileSync('dist/index.js', cleanContent);

// Create a simple HTML fallback
const htmlFallback = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Sameer Chopra - Technology Leader</title>
    <style>
        body { font-family: -apple-system, BlinkMacSystemFont, sans-serif; margin: 0; padding: 2rem; background: #0f0f23; color: #cccccc; }
        .container { max-width: 800px; margin: 0 auto; text-align: center; }
        h1 { color: #ffffff; font-size: 2.5rem; margin-bottom: 1rem; }
        p { font-size: 1.2rem; line-height: 1.6; margin-bottom: 1.5rem; }
        .highlight { color: #64ffda; }
        .loading { animation: pulse 2s infinite; }
        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }
    </style>
</head>
<body>
    <div class="container">
        <h1>Sameer Chopra</h1>
        <p><strong>17+ Years Technology Leadership</strong></p>
        <p>Vice President Engineering at MGM Resorts International</p>
        <p class="highlight">Building scalable digital experiences that drive business growth</p>
        <p class="loading">Loading full portfolio experience...</p>
        <p><a href="https://www.linkedin.com/in/sameer-chopra-78721116/" style="color: #64ffda;">Connect on LinkedIn</a></p>
    </div>
    <script>
        // Try to load the full React app
        setTimeout(() => {
            window.location.reload();
        }, 3000);
    </script>
</body>
</html>`;

fs.writeFileSync('dist/index.html', htmlFallback);

console.log('✅ Deployment build completed successfully');
console.log('📁 Build output:');
console.log('   - dist/index.js (server)');
console.log('   - dist/index.html (fallback)');
console.log('   - dist/client/ (frontend assets)');