const { spawn } = require('child_process');
const path = require('path');

const root = __dirname;
const node = process.execPath;

const serverFile = path.join(root, 'server.js');
const viteFile = path.join(root, 'node_modules', 'vite', 'bin', 'vite.js');

console.log('Starting Technovate backend...');
const server = spawn(node, [serverFile], {
  cwd: root,
  stdio: 'inherit',
  windowsHide: false,
});

console.log('Starting Technovate frontend...');
const client = spawn(node, [viteFile, '--host', '0.0.0.0'], {
  cwd: root,
  stdio: 'inherit',
  windowsHide: false,
});

function stopChild(child) {
  if (!child || child.killed) return;
  try { child.kill(); } catch {}
}

function stopAll() {
  stopChild(server);
  stopChild(client);
}

process.on('SIGINT', () => {
  stopAll();
  process.exit(0);
});

process.on('SIGTERM', () => {
  stopAll();
  process.exit(0);
});

server.on('error', (err) => {
  console.error('Backend launch error:', err.message);
});

client.on('error', (err) => {
  console.error('Frontend launch error:', err.message);
});

server.on('exit', (code) => {
  if (code && code !== 0) console.error('Backend stopped:', code);
});

client.on('exit', (code) => {
  if (code && code !== 0) console.error('Frontend stopped:', code);
});
