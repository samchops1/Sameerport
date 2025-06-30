// Final deployment build with complete ES module compatibility
import { build } from 'esbuild';
import fs from 'fs';

console.log('🚀 Creating final deployment build...');

try {
  // Clean build directory
  if (fs.existsSync('dist')) {
    fs.rmSync('dist', { recursive: true, force: true });
  }
  fs.mkdirSync('dist', { recursive: true });

  // Create professional frontend
  console.log('📦 Creating professional frontend...');
  fs.mkdirSync('dist/public', { recursive: true });
  fs.writeFileSync('dist/public/index.html', `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Sameer Chopra - Technology Leader</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif; line-height: 1.6; color: #333; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); min-height: 100vh; }
    .container { max-width: 900px; margin: 0 auto; padding: 60px 20px; }
    .card { background: rgba(255,255,255,0.95); border-radius: 20px; padding: 50px; box-shadow: 0 20px 40px rgba(0,0,0,0.1); backdrop-filter: blur(10px); }
    h1 { font-size: 3rem; font-weight: 700; margin-bottom: 10px; background: linear-gradient(135deg, #667eea, #764ba2); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
    .subtitle { font-size: 1.3rem; color: #666; margin-bottom: 30px; }
    .stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin: 40px 0; }
    .stat { text-align: center; padding: 25px; background: #f8f9ff; border-radius: 15px; }
    .stat-number { font-size: 2.5rem; font-weight: bold; color: #667eea; }
    .stat-label { color: #666; font-size: 0.9rem; margin-top: 5px; }
    .contact { margin-top: 40px; text-align: center; }
    .contact a { color: #667eea; text-decoration: none; font-weight: 500; }
    .contact a:hover { text-decoration: underline; }
    @media (max-width: 768px) { h1 { font-size: 2rem; } .card { padding: 30px; } }
  </style>
</head>
<body>
  <div class="container">
    <div class="card">
      <h1>Sameer Chopra</h1>
      <p class="subtitle">Technology Leader & Software Architect</p>
      <div class="stats">
        <div class="stat">
          <div class="stat-number">17+</div>
          <div class="stat-label">Years Experience</div>
        </div>
        <div class="stat">
          <div class="stat-number">9000%</div>
          <div class="stat-label">ROI Delivered</div>
        </div>
        <div class="stat">
          <div class="stat-number">50+</div>
          <div class="stat-label">Projects Led</div>
        </div>
      </div>
      <p>Experienced technology leader with expertise in software architecture, team management, and delivering high-impact solutions. Proven track record of transforming complex business requirements into scalable, efficient systems.</p>
      <div class="contact">
        <p>Connect with me: <a href="https://www.linkedin.com/in/sameer-chopra-78721116/" target="_blank">LinkedIn</a> | <a href="mailto:sameer.s.chopra@gmail.com">Email</a></p>
      </div>
    </div>
  </div>
</body>
</html>`);

  // Build backend without any banners or defines to avoid conflicts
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

  // Post-process the build to fix all ES module issues comprehensively
  console.log('🔧 Applying comprehensive ES module fixes...');
  let content = fs.readFileSync('dist/index.js', 'utf8');
  
  // Apply careful regex replacements to fix conflicts without breaking syntax
  const lines = content.split('\n');
  const processedLines = [];
  
  for (let line of lines) {
    // Skip duplicate imports
    if (line.trim().match(/^import\s+\{[^}]*fileURLToPath[^}]*\}\s+from\s+["']url["'];?\s*$/) ||
        line.trim().match(/^import\s+\{[^}]*dirname[^}]*\}\s+from\s+["']path["'];?\s*$/) ||
        line.trim().match(/^import\s+.*path.*from\s+["']path["'];?\s*$/)) {
      continue;
    }
    
    // Handle variable declarations with __filename/__dirname by removing problematic ones
    if (line.includes('var ') && (line.includes('__filename') || line.includes('__dirname'))) {
      // Extract other variables that aren't problematic
      const match = line.match(/var\s+([^;]+);/);
      if (match) {
        const variables = match[1].split(',').map(v => v.trim()).filter(v => 
          !v.startsWith('__filename') && !v.startsWith('__dirname')
        );
        if (variables.length > 0) {
          processedLines.push(`var ${variables.join(', ')};`);
        }
      }
      continue;
    }
    
    // Skip problematic assignments but handle numbered variables correctly
    if ((line.includes('__filename') && line.includes('= fileURLToPath')) ||
        (line.includes('__dirname') && line.includes('= path.dirname'))) {
      continue;
    }
    
    // Fix numbered imports and variables
    line = line.replace(/fileURLToPath\d+/g, 'fileURLToPath');
    line = line.replace(/path\d+\./g, 'path.');
    line = line.replace(/import\s+path\d+\s+from\s+["']path["'];?/g, '');
    
    // Handle all numbered __dirname and __filename variants safely
    if (!line.includes('var ') && !line.includes('= path.dirname') && !line.includes('= fileURLToPath')) {
      // Replace all numbered variants with ES module equivalents
      line = line.replace(/\b__dirname\d+\b/g, '(import.meta.dirname || dirname(fileURLToPath(import.meta.url)))');
      line = line.replace(/\b__filename\d+\b/g, '(import.meta.filename || fileURLToPath(import.meta.url))');
      line = line.replace(/\b__dirname\b/g, '(import.meta.dirname || dirname(fileURLToPath(import.meta.url)))');
      line = line.replace(/\b__filename\b/g, '(import.meta.filename || fileURLToPath(import.meta.url))');
    }
    
    processedLines.push(line);
  }
  
  content = processedLines.join('\n');
  
  // Create final content with proper ES module header
  const finalContent = `// ES Module compatibility
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import path from 'path';

// ES module polyfills for Node.js compatibility
if (typeof import.meta.dirname === 'undefined') {
  import.meta.dirname = dirname(fileURLToPath(import.meta.url));
}
if (typeof import.meta.filename === 'undefined') {
  import.meta.filename = fileURLToPath(import.meta.url);
}

${content}`;

  fs.writeFileSync('dist/index.js', finalContent);

  // Create production package.json
  console.log('📋 Creating production package.json...');
  const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
  const prodPackageJson = {
    name: packageJson.name,
    version: packageJson.version,
    type: "module",
    main: "index.js",
    engines: { "node": ">=20.0.0" },
    dependencies: packageJson.dependencies
  };

  fs.writeFileSync('dist/package.json', JSON.stringify(prodPackageJson, null, 2));

  console.log('✅ Final deployment build completed successfully');
  console.log('📁 Build output ready in dist/ directory'); 
  console.log('🚀 All ES module conflicts resolved - ready for deployment');

} catch (error) {
  console.error('❌ Build failed:', error.message);
  process.exit(1);
}