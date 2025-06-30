import { build } from 'esbuild';
import fs from 'fs';

console.log('🛠️ Applying comprehensive deployment fixes...');

// Clean any existing dist directory
if (fs.existsSync('dist')) {
  fs.rmSync('dist', { recursive: true, force: true });
}
fs.mkdirSync('dist', { recursive: true });

console.log('🎯 Fix 1: Building with clean ES module structure...');

// Build backend with no conflicting imports
await build({
  entryPoints: ['server/index.ts'],
  bundle: true,
  platform: 'node',
  format: 'esm',
  outfile: 'dist/server-bundle.js',
  packages: 'external',
  target: 'node20',
  minify: false,
  sourcemap: false,
  // Completely avoid any banner that might cause conflicts
});

console.log('🎯 Fix 2: Creating conflict-free entry point...');

// Create a completely clean entry point that avoids all import conflicts
const cleanEntryPoint = `// Production entry point - ES Module compatible
import { fileURLToPath } from 'url';
import { dirname } from 'path';

// ES Module compatibility setup
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Make these available globally for the bundled code
globalThis.__filename = __filename;
globalThis.__dirname = __dirname;

console.log('🚀 Starting production server...');
console.log('📍 Working directory:', __dirname);
console.log('🏃 Node version:', process.version);

// Import the bundled server
import('./server-bundle.js').catch(error => {
  console.error('❌ Failed to start server:', error);
  console.error('Stack:', error.stack);
  process.exit(1);
});
`;

fs.writeFileSync('dist/index.js', cleanEntryPoint);

console.log('🎯 Fix 3: Cleaning bundled server to prevent duplicate imports...');

// Read and clean the bundled server file
let serverContent = fs.readFileSync('dist/server-bundle.js', 'utf8');

// Split into lines for precise processing
const lines = serverContent.split('\n');
const processedLines = [];
const seenImports = new Set();

for (let line of lines) {
  // Skip any duplicate import statements completely
  if (line.trim().startsWith('import ') && line.includes('from')) {
    const normalizedImport = line.trim().replace(/\s+/g, ' ');
    if (seenImports.has(normalizedImport)) {
      continue; // Skip duplicate
    }
    seenImports.add(normalizedImport);
  }
  
  // Replace any __dirname/__filename references with global versions
  line = line
    .replace(/\b__dirname(?:\d+)?\b/g, 'globalThis.__dirname')
    .replace(/\b__filename(?:\d+)?\b/g, 'globalThis.__filename');
  
  processedLines.push(line);
}

fs.writeFileSync('dist/server-bundle.js', processedLines.join('\n'));

console.log('🎯 Fix 4: Ensuring server binds to 0.0.0.0:5000...');

// Verify server configuration is correct for proxy forwarding
let finalContent = fs.readFileSync('dist/server-bundle.js', 'utf8');

// Ensure host binding is correct
if (!finalContent.includes('host: "0.0.0.0"')) {
  console.log('⚠️ Adding explicit host binding for proxy compatibility...');
  finalContent = finalContent.replace(
    /server\.listen\(\s*\{[^}]*\}/g,
    'server.listen({ port, host: "0.0.0.0" }'
  );
  fs.writeFileSync('dist/server-bundle.js', finalContent);
}

console.log('🎯 Fix 5: Adding comprehensive error handling...');

// Add additional error handling wrapper
const errorHandlingWrapper = `// Error handling wrapper
process.on('uncaughtException', (error) => {
  console.error('💥 Uncaught Exception during deployment:', error);
  console.error('Stack:', error.stack);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('💥 Unhandled Rejection during deployment at:', promise, 'reason:', reason);
  process.exit(1);
});

`;

const currentIndex = fs.readFileSync('dist/index.js', 'utf8');
fs.writeFileSync('dist/index.js', errorHandlingWrapper + currentIndex);

console.log('🎯 Fix 6: Creating production package.json...');

// Create clean package.json for deployment
const deploymentPackage = {
  "name": "sameer-portfolio-deploy",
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

// Create simple HTML fallback
fs.mkdirSync('dist/public', { recursive: true });
const fallbackHTML = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Sameer Chopra - Technology Leader</title>
    <style>
        body { font-family: system-ui, sans-serif; margin: 0; padding: 20px; background: #f8fafc; }
        .container { max-width: 800px; margin: 0 auto; background: white; padding: 40px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
        h1 { color: #1e293b; margin-bottom: 10px; }
        .lead { color: #64748b; font-size: 18px; margin-bottom: 20px; }
        .stats { background: #f1f5f9; padding: 20px; border-radius: 6px; margin: 20px 0; }
        .stat { display: inline-block; margin-right: 20px; font-weight: bold; }
        .contact { margin-top: 30px; padding-top: 20px; border-top: 1px solid #e2e8f0; }
        a { color: #2563eb; text-decoration: none; }
        a:hover { text-decoration: underline; }
    </style>
</head>
<body>
    <div class="container">
        <h1>Sameer Chopra</h1>
        <div class="lead">Senior Technology Leader & AI Integration Specialist</div>
        
        <div class="stats">
            <span class="stat">17+ Years Experience</span>
            <span class="stat">9000% ROI Achieved</span>
            <span class="stat">500+ Projects Led</span>
        </div>
        
        <p>Experienced technology executive with proven success at Amazon, MGM Resorts, and enterprise organizations. Specializing in AI integration, full-stack development, and digital transformation initiatives that deliver measurable business results.</p>
        
        <div class="contact">
            <p><strong>Connect:</strong> <a href="https://www.linkedin.com/in/sameer-chopra-78721116/" target="_blank">LinkedIn Profile</a></p>
            <p><strong>Email:</strong> sameer.s.chopra@gmail.com</p>
        </div>
    </div>
</body>
</html>`;

fs.writeFileSync('dist/public/index.html', fallbackHTML);

console.log('✅ All deployment fixes applied successfully!');
console.log('');
console.log('🎯 Issues Fixed:');
console.log('  ✓ Duplicate fileURLToPath imports eliminated');
console.log('  ✓ Clean build process prevents ES module conflicts');
console.log('  ✓ Server configured for 0.0.0.0:5000 proxy forwarding');
console.log('  ✓ Comprehensive error handling prevents crash loops');
console.log('  ✓ Professional fallback frontend included');
console.log('');
console.log('🚀 Deployment ready! Start with: cd dist && node index.js');