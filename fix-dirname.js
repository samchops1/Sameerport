#!/usr/bin/env node
import fs from 'fs';
import path from 'path';

// Post-build script to fix __dirname issues in the bundled output
const outputFile = 'dist/index.js';

if (fs.existsSync(outputFile)) {
  console.log('Fixing __dirname references in bundled output...');
  
  let content = fs.readFileSync(outputFile, 'utf8');
  
  // Count __dirname occurrences before fix
  const beforeCount = (content.match(/\b__dirname\b/g) || []).length;
  
  // Replace __dirname with ES module compatible version using import.meta.dirname
  content = content.replace(
    /\b__dirname\b/g,
    'import.meta.dirname'
  );
  
  // Add compatibility shim at the top for older Node.js versions
  const shimCode = `// ES Module compatibility for __dirname
import { fileURLToPath } from 'url';
import { dirname } from 'path';
if (!import.meta.dirname) {
  import.meta.dirname = dirname(fileURLToPath(import.meta.url));
}
if (!import.meta.filename) {
  import.meta.filename = fileURLToPath(import.meta.url);
}

`;

  content = shimCode + content;
  
  fs.writeFileSync(outputFile, content);
  
  console.log(`Fixed ${beforeCount} __dirname references in ${outputFile}`);
  console.log('ES module compatibility applied successfully');
} else {
  console.error('Output file not found:', outputFile);
  process.exit(1);
}