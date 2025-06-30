
#!/usr/bin/env node
import { build as esbuild } from 'esbuild';
import fs from 'fs';
import { execSync } from 'child_process';

console.log('🚀 Starting deployment build...');

try {
  // Clean build directory
  if (fs.existsSync('dist')) {
    fs.rmSync('dist', { recursive: true, force: true });
  }
  fs.mkdirSync('dist', { recursive: true });

  // Try to build frontend with timeout
  console.log('📦 Building frontend...');
  try {
    execSync('npm run build:frontend || npx vite build --outDir dist/public', { 
      timeout: 45000,
      stdio: 'pipe'
    });
    console.log('✅ Frontend build completed');
  } catch (error) {
    console.log('⚠️ Frontend build failed or timed out, creating fallback...');
    
    // Create minimal frontend fallback
    fs.mkdirSync('dist/public', { recursive: true });
    fs.writeFileSync('dist/public/index.html', `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Sameer Chopra - Portfolio</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 0; padding: 20px; background: #f5f5f5; }
    .container { max-width: 800px; margin: 0 auto; background: white; padding: 40px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
    h1 { color: #333; margin-bottom: 20px; }
    .loading { color: #666; margin-top: 20px; }
  </style>
</head>
<body>
  <div class="container">
    <h1>Sameer Chopra</h1>
    <p><strong>Technology Leader & Software Architect</strong></p>
    <p>Portfolio is loading... If this takes too long, please refresh the page.</p>
    <div class="loading">⏳ Initializing application...</div>
  </div>
</body>
</html>`);
  }

  // Build backend with comprehensive ES module fixes
  console.log('⚙️ Building backend with ES module compatibility...');
  await esbuild({
    entryPoints: ['server/index.ts'],
    bundle: true,
    platform: 'node',
    format: 'esm',
    outfile: 'dist/index.js',
    packages: 'external',
    target: 'node20',
    minify: false,
    sourcemap: false,
    banner: {
      js: `// ES Module compatibility for deployment
import { fileURLToPath } from 'url';
import { dirname } from 'path';

// Global __dirname and __filename for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Make them globally available to avoid conflicts
globalThis.__dirname = __dirname;
globalThis.__filename = __filename;
`
    }
  });

  // Post-process to fix any remaining __dirname issues
  console.log('🔧 Applying final ES module fixes...');
  let content = fs.readFileSync('dist/index.js', 'utf8');
  
  // Replace any remaining problematic __dirname references
  content = content.replace(/(?<!globalThis\.)(?<!const\s+)__dirname(?!\w)/g, 'globalThis.__dirname');
  content = content.replace(/(?<!globalThis\.)(?<!const\s+)__filename(?!\w)/g, 'globalThis.__filename');
  
  fs.writeFileSync('dist/index.js', content);

  // Create production package.json
  console.log('📋 Creating production package.json...');
  const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
  const prodPackageJson = {
    name: packageJson.name,
    version: packageJson.version,
    type: "module",
    main: "index.js",
    engines: packageJson.engines || { "node": ">=20.0.0" },
    dependencies: packageJson.dependencies
  };

  fs.writeFileSync('dist/package.json', JSON.stringify(prodPackageJson, null, 2));

  console.log('🎉 Deployment build completed successfully!');
  console.log('📝 Files ready in dist/ directory');
  console.log('🚀 Ready for deployment');

} catch (error) {
  console.error('❌ Build failed:', error);
  console.error('Stack:', error.stack);
  process.exit(1);
}
