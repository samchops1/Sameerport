#!/usr/bin/env node
// Test deployment server functionality
import { spawn } from 'child_process';
import http from 'http';

console.log('🧪 Testing deployment server...');

// Start the server in background
const serverProcess = spawn('node', ['index.js'], {
  cwd: 'dist',
  stdio: 'pipe'
});

let serverOutput = '';
serverProcess.stdout.on('data', (data) => {
  serverOutput += data.toString();
  console.log('Server:', data.toString().trim());
});

serverProcess.stderr.on('data', (data) => {
  console.error('Server Error:', data.toString().trim());
});

// Wait for server to start
setTimeout(async () => {
  try {
    console.log('\n🔍 Testing health endpoints...');
    
    // Test /health endpoint
    const healthResponse = await makeRequest('/health');
    console.log('✅ /health:', healthResponse.statusCode === 200 ? 'OK' : 'FAIL');
    
    // Test /api/health endpoint
    const apiHealthResponse = await makeRequest('/api/health');
    console.log('✅ /api/health:', apiHealthResponse.statusCode === 200 ? 'OK' : 'FAIL');
    
    // Test root path
    const rootResponse = await makeRequest('/');
    console.log('✅ / (root):', rootResponse.statusCode === 200 ? 'OK' : 'FAIL');
    
    console.log('\n🎯 Server startup detection:');
    console.log('Server output contains "serving on port":', serverOutput.includes('serving on port') ? 'YES' : 'NO');
    
    if (healthResponse.statusCode === 200 && apiHealthResponse.statusCode === 200 && rootResponse.statusCode === 200) {
      console.log('\n✅ All deployment health checks PASSED');
    } else {
      console.log('\n❌ Some deployment health checks FAILED');
    }
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  } finally {
    // Clean up
    serverProcess.kill();
    console.log('\n🛑 Test completed');
  }
}, 3000); // Wait 3 seconds for server to start

function makeRequest(path) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 5000,
      path: path,
      method: 'GET',
      timeout: 5000
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => resolve({ statusCode: res.statusCode, data }));
    });

    req.on('error', reject);
    req.on('timeout', () => reject(new Error('Request timeout')));
    req.setTimeout(5000);
    req.end();
  });
}