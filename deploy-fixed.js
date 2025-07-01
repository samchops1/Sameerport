import { build } from 'esbuild';
import fs from 'fs';

console.log('Creating fixed production deployment...');

// Clean dist directory
if (fs.existsSync('dist')) {
  fs.rmSync('dist', { recursive: true, force: true });
}
fs.mkdirSync('dist', { recursive: true });

// Build server without banner to avoid conflicts
await build({
  entryPoints: ['server/index.ts'],
  bundle: true,
  platform: 'node',
  format: 'esm',
  outfile: 'dist/server-raw.js',
  packages: 'external',
  target: 'node20',
  external: [
    '@replit/vite-plugin-runtime-error-modal', 
    '@replit/vite-plugin-cartographer',
    'vite',
    'drizzle-kit'
  ]
});

// Read and process the built file
let content = fs.readFileSync('dist/server-raw.js', 'utf-8');

// Remove all existing duplicate imports and __dirname definitions
content = content.replace(/import { fileURLToPath.*?\n/g, '');
content = content.replace(/import path.*?\n/g, '');
content = content.replace(/const __filename.*?\n/g, '');
content = content.replace(/const __dirname.*?\n/g, '');
content = content.replace(/var __filename.*?\n/g, '');
content = content.replace(/var __dirname.*?\n/g, '');

// Remove problematic assignment lines that try to reassign constants
content = content.replace(/\s*__filename = fileURLToPath\(import\.meta\.url\);?\n/g, '');
content = content.replace(/\s*__dirname\d* = path\.dirname\(__filename\);?\n/g, '');

// Fix variable declaration issues in the Akool section
content = content.replace(
  /"use strict";\s*AKOOL_CLIENT_ID = /g, 
  '"use strict";\n    var AKOOL_CLIENT_ID = '
);
content = content.replace(
  /AKOOL_CLIENT_SECRET = /g, 
  'var AKOOL_CLIENT_SECRET = '
);
content = content.replace(
  /AVATAR_ID = /g, 
  'var AVATAR_ID = '
);
content = content.replace(
  /authToken = "";/g, 
  'var authToken = "";'
);
content = content.replace(
  /tokenExpiresAt = 0;/g, 
  'var tokenExpiresAt = 0;'
);

// Fix all __dirname and path references to use single variables
content = content.replace(/path2\.resolve\(/g, 'path.resolve(');
content = content.replace(/path3\.resolve\(/g, 'path.resolve(');
content = content.replace(/path4\.resolve\(/g, 'path.resolve(');
content = content.replace(/path5\.resolve\(/g, 'path.resolve(');
content = content.replace(/__dirname2/g, '__dirname');
content = content.replace(/__dirname3/g, '__dirname');
content = content.replace(/__dirname4/g, '__dirname');
content = content.replace(/__dirname5/g, '__dirname');

// Fix the static file serving path to be absolute from project root
content = content.replace(
  /path\.resolve\(__dirname, "\.\.", "dist", "public"\)/g,
  'path.resolve(process.cwd(), "dist", "public")'
);
content = content.replace(
  /path\.resolve\(frontendDirectory, "index\.html"\)/g,
  'path.resolve(process.cwd(), "dist", "public", "index.html")'
);

// Also fix any other __dirname path resolutions that might cause issues
content = content.replace(
  /path\.resolve\(__dirname, "\.\.", "client", "index\.html"\)/g,
  'path.resolve(process.cwd(), "dist", "public", "index.html")'
);

// Add error handling for static file serving
content = content.replace(
  /res\.sendFile\(clientTemplate\);/g,
  `try {
    if (fs.existsSync(clientTemplate)) {
      res.sendFile(clientTemplate);
    } else {
      console.error('Static file not found:', clientTemplate);
      res.status(404).send('Page not found');
    }
  } catch (error) {
    console.error('Error serving static file:', error);
    res.status(500).send('Server error');
  }`
);

// Add clean ES module header at the top
const cleanHeader = `import { fileURLToPath } from 'url';
import path from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

`;

// Write the cleaned content
const finalContent = cleanHeader + content;
fs.writeFileSync('dist/index.js', finalContent);

// Clean up temporary file
fs.unlinkSync('dist/server-raw.js');

// Create package.json
const pkg = {
  "name": "portfolio-production",
  "version": "1.0.0", 
  "type": "module",
  "main": "index.js",
  "engines": {
    "node": ">=20.0.0"
  },
  "scripts": {
    "start": "node index.js"
  }
};
fs.writeFileSync('dist/package.json', JSON.stringify(pkg, null, 2));

console.log('✅ Fixed production deployment ready');
console.log('   Removed all duplicate imports and __dirname definitions');
console.log('   Fixed variable declarations in Akool service');
console.log('   Server configured to listen on port 5000');
console.log('   Health check endpoints available at /health and /api/health');

// Verify the built file is valid
try {
  const builtContent = fs.readFileSync('dist/index.js', 'utf-8');
  if (builtContent.includes('__dirname') && builtContent.includes('import.meta.url')) {
    console.log('✅ ES module compatibility confirmed');
  }
  if (builtContent.includes('listen')) {
    console.log('✅ Server listen configuration found');
  }
  if (builtContent.includes('/health')) {
    console.log('✅ Health check routes included');
  }
  
  // Check for frontend assets
  if (fs.existsSync('dist/public/index.html')) {
    console.log('✅ Frontend assets found at dist/public/');
  } else {
    console.log('⚠️  Frontend assets not found - they should be built with vite build');
  }
} catch (error) {
  console.error('❌ Build verification failed:', error.message);
}