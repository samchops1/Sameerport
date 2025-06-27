#!/usr/bin/env node
import { build } from 'esbuild';
import fs from 'fs';

console.log('Creating clean production build...');

// Clean build directory
if (fs.existsSync('dist')) {
  fs.rmSync('dist', { recursive: true, force: true });
}
fs.mkdirSync('dist', { recursive: true });

// Build with esbuild
await build({
  entryPoints: ['server/index.ts'],
  bundle: true,
  platform: 'node',
  format: 'esm',
  outfile: 'dist/index.js',
  packages: 'external',
  target: 'node20',
  minify: false
});

// Read and completely reconstruct the file
let content = fs.readFileSync('dist/index.js', 'utf8');

// Remove ALL import statements from the bundled code
content = content.replace(/^import\s+.*?from\s+["'].*?["'];?\s*$/gm, '');

// Remove problematic variable declarations
content = content.replace(/var __filename[^;]*;/g, '');
content = content.replace(/var __dirname2[^;]*;/g, '');
content = content.replace(/__filename = [^;]*;/g, '');
content = content.replace(/__dirname2 = [^;]*;/g, '');

// Replace __dirname2 with __dirname throughout
content = content.replace(/\b__dirname2\b/g, '__dirname');

// Create clean file with proper imports at top
const cleanContent = `import { fileURLToPath } from 'url';
import { dirname } from 'path';
import { pgTable, text, serial, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import express from "express";
import { createServer } from "http";
import fs from "fs";
import path from "path";
import { createServer as createViteServer, createLogger } from "vite";
import { nanoid } from "nanoid";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

${content}`;

fs.writeFileSync('dist/index.js', cleanContent);

// Create production package.json
const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
fs.writeFileSync('dist/package.json', JSON.stringify({
  name: pkg.name,
  version: pkg.version,
  type: "module",
  main: "index.js",
  engines: { "node": ">=20.0.0" },
  dependencies: pkg.dependencies
}, null, 2));

console.log('Clean production build completed');