const { spawn } = require('child_process');
const path = require('path');

const cmd = process.platform === 'win32' ? 'npx.cmd' : 'npx';
const args = ['localtunnel', '--port', '5173', '--subdomain', 'myfreelancerapp'];

const child = spawn(cmd, args, {
  cwd: path.join(__dirname, '..', 'client'),
  stdio: ['ignore', 'pipe', 'pipe'],
  shell: true
});

child.stdout.on('data', (data) => {
  process.stdout.write(data);
});

child.stderr.on('data', (data) => {
  process.stderr.write(data);
});

child.on('error', (err) => {
  console.error('Failed to start tunnel:', err.message);
});

child.on('close', (code) => {
  console.log('Tunnel process exited with code:', code);
});

console.log('Starting localtunnel on port 5173...');
