const { readdirSync } = require('node:fs');
const { homedir } = require('node:os');
const path = require('node:path');

const nodeVersionsPath = path.join(homedir(), '.nvm', 'versions', 'node');
const nodeVersion = readdirSync(nodeVersionsPath)
  .filter((version) => /^v22\./.test(version))
  .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
  .at(-1);

if (!nodeVersion) {
  throw new Error('Install Node.js 22 with nvm before starting hub-landing.');
}

module.exports = {
  apps: [
    {
      name: 'hub-landing',
      cwd: __dirname,
      script: path.join(__dirname, 'node_modules', 'next', 'dist', 'bin', 'next'),
      args: ['start', '-p', '4317', '-H', '127.0.0.1'],
      interpreter: path.join(nodeVersionsPath, nodeVersion, 'bin', 'node'),
      instances: 1,
      exec_mode: 'fork',
      autorestart: true,
      max_restarts: 10,
      min_uptime: '10s',
      kill_timeout: 5000,
      time: true,
      env: {
        NODE_ENV: 'production',
        NEXT_TELEMETRY_DISABLED: '1',
      },
    },
  ],
};
