#!/usr/bin/env node
// Post-build script to fix ES module compatibility issues
import fs from 'fs';
import path from 'path';

const distFile = 'dist/index.js';

try {
  if (!fs.existsSync(distFile)) {
    console.error('Build output not found:', distFile);
    process.exit(1);
  }

  console.log('Applying ES module compatibility fixes...');
  
  let content = fs.readFileSync(distFile, 'utf8');
  
  // Count issues before fix
  const dirnameMatches = content.match(/\b__dirname\b/g) || [];
  const filenameMatches = content.match(/\b__filename\b/g) || [];
  
  // Replace __dirname with import.meta.dirname fallback
  content = content.replace(
    /\b__dirname\b/g,
    '(import.meta.dirname || (() => { const { fileURLToPath } = require("url"); const { dirname } = require("path"); return dirname(fileURLToPath(import.meta.url)); })())'
  );
  
  // Replace __filename with import.meta.filename fallback  
  content = content.replace(
    /\b__filename\b/g,
    '(import.meta.filename || (() => { const { fileURLToPath } = require("url"); return fileURLToPath(import.meta.url); })())'
  );
  
  fs.writeFileSync(distFile, content);
  
  console.log(`Fixed ${dirnameMatches.length} __dirname and ${filenameMatches.length} __filename references`);
  console.log('ES module deployment compatibility applied successfully');
  
} catch (error) {
  console.error('Post-build fix failed:', error);
  process.exit(1);
}