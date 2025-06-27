#!/bin/bash
set -e

echo "🔨 Building frontend..."
npx vite build

echo "🔨 Building backend with ES module compatibility..."
node esbuild.config.js

echo "✅ Build completed successfully!"
echo "🚀 Ready for deployment"