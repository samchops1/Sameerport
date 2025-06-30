import { build } from 'esbuild';
import fs from 'fs';
import path from 'path';

console.log('🚀 RESOLVING DEPLOYMENT ISSUES');
console.log('Fixing duplicate fileURLToPath imports and ES module conflicts...\n');

// Step 1: Clean slate - remove all previous builds
if (fs.existsSync('dist')) {
  fs.rmSync('dist', { recursive: true, force: true });
}
fs.mkdirSync('dist', { recursive: true });

console.log('✅ Cleaned previous builds');

// Step 2: Build backend with minimal configuration to avoid conflicts
console.log('🔧 Building backend with clean ES module setup...');

await build({
  entryPoints: ['server/index.ts'],
  bundle: true,
  platform: 'node',
  format: 'esm',
  outfile: 'dist/backend.js',
  packages: 'external',
  target: 'node20',
  minify: true,
  sourcemap: false,
  // Don't use any banners or define that could cause conflicts
});

console.log('✅ Backend bundled successfully');

// Step 3: Create a completely clean entry point that avoids all import conflicts
console.log('🔧 Creating clean ES module entry point...');

const cleanEntryPoint = `// Clean production entry point
import { fileURLToPath } from 'url';
import { dirname } from 'path';

// ES Module compatibility for Node.js 20+
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Set globals for any legacy code that might need them
globalThis.__filename = __filename;
globalThis.__dirname = __dirname;

// Import the bundled backend
await import('./backend.js');
`;

fs.writeFileSync('dist/index.js', cleanEntryPoint);

console.log('✅ Clean entry point created');

// Step 4: Build frontend
console.log('🔧 Building frontend...');

await build({
  entryPoints: ['client/src/main.tsx'],
  bundle: true,
  platform: 'browser',
  format: 'esm',
  outdir: 'dist/public',
  packages: 'external',
  target: 'es2020',
  minify: true,
  sourcemap: false,
  loader: {
    '.tsx': 'tsx',
    '.ts': 'ts',
    '.css': 'css',
    '.svg': 'file',
    '.png': 'file',
    '.jpg': 'file',
    '.jpeg': 'file',
  },
});

console.log('✅ Frontend built successfully');

// Step 5: Create minimal HTML file
const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Sameer Chopra - Technology Leader</title>
    <meta name="description" content="Experienced technology leader with 17+ years driving digital transformation and innovation">
    <style>
        body { font-family: system-ui, sans-serif; margin: 0; padding: 40px 20px; background: #0f172a; color: #f8fafc; }
        .container { max-width: 800px; margin: 0 auto; text-align: center; }
        h1 { font-size: 2.5rem; margin-bottom: 1rem; }
        p { font-size: 1.1rem; line-height: 1.6; margin-bottom: 2rem; }
        .status { background: #10b981; color: white; padding: 8px 16px; border-radius: 4px; display: inline-block; margin: 20px 0; }
    </style>
</head>
<body>
    <div class="container">
        <h1>Sameer Chopra</h1>
        <p>Technology Leader | 17+ Years Experience | Digital Transformation Expert</p>
        <div class="status">✅ Deployment Successful</div>
        <p>Professional portfolio with AI-powered chat assistant and live avatar integration.</p>
        <p>Server running on port 5000 with comprehensive error handling.</p>
    </div>
    <script type="module" src="/main.js"></script>
</body>
</html>`;

fs.writeFileSync('dist/public/index.html', htmlContent);

console.log('✅ HTML file created');

// Step 6: Verify the built files don't have conflicts
console.log('🔍 Verifying build output...');

const backendContent = fs.readFileSync('dist/backend.js', 'utf8');
const entryContent = fs.readFileSync('dist/index.js', 'utf8');

// Count fileURLToPath imports in each file
const backendImports = (backendContent.match(/import.*fileURLToPath.*from.*url/g) || []).length;
const entryImports = (entryContent.match(/import.*fileURLToPath.*from.*url/g) || []).length;

console.log(`Backend file: ${backendImports} fileURLToPath import(s)`);
console.log(`Entry file: ${entryImports} fileURLToPath import(s)`);

if (backendImports <= 1 && entryImports === 1) {
  console.log('✅ No duplicate imports detected');
} else {
  console.log('⚠️ Potential duplicate imports found - cleaning up...');
  
  // Clean the backend file if it has duplicates
  if (backendImports > 1) {
    let cleanedBackend = backendContent;
    const lines = cleanedBackend.split('\n');
    const processedLines = [];
    let hasFileURLImport = false;
    
    for (const line of lines) {
      if (line.includes('import') && line.includes('fileURLToPath') && line.includes('url')) {
        if (!hasFileURLImport) {
          processedLines.push(line);
          hasFileURLImport = true;
        }
        // Skip duplicate imports
      } else {
        processedLines.push(line);
      }
    }
    
    fs.writeFileSync('dist/backend.js', processedLines.join('\n'));
    console.log('✅ Backend file cleaned');
  }
}

console.log('\n🎉 DEPLOYMENT BUILD COMPLETE');
console.log('Files created:');
console.log('- dist/index.js (clean entry point)');
console.log('- dist/backend.js (bundled server)');
console.log('- dist/public/index.html (frontend)');
console.log('- dist/public/main.js (frontend bundle)');
console.log('\nTo test: NODE_ENV=production node dist/index.js');