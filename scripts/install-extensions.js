#!/usr/bin/env node
// Team Panchayat — Cross-platform extension installer
'use strict';

const { execSync, spawnSync } = require('child_process');
const path = require('path');
const fs   = require('fs');
const os   = require('os');

const ROOT = path.resolve(__dirname, '..');

function run(cmd, label) {
  process.stdout.write(`\n[${label}] ${cmd}\n`);
  const result = spawnSync(cmd, { shell: true, stdio: 'inherit' });
  if (result.status !== 0) {
    console.error(`  → FAILED (exit ${result.status})`);
    return false;
  }
  return true;
}

function checkCode() {
  try {
    execSync('code --version', { stdio: 'pipe' });
    return true;
  } catch {
    return false;
  }
}

console.log('\n============================================================');
console.log(' Team Panchayat — Installing VS Code Extensions');
console.log('============================================================\n');

if (!checkCode()) {
  console.error('[ERROR] VS Code "code" CLI not found in PATH.\n');
  if (os.platform() === 'darwin') {
    console.error('  Fix: Open VS Code → Cmd+Shift+P → "Shell Command: Install code command in PATH"');
  } else if (os.platform() === 'win32') {
    console.error('  Fix: Open VS Code → Ctrl+Shift+P → "Shell Command: Install code command in PATH"');
  } else {
    console.error('  Fix: Add /usr/share/code/bin to your PATH');
  }
  process.exit(1);
}

const adlcVsix   = path.join(ROOT, 'extensions', 'adlc-kit', 'adlc-agent-kit-1.0.0.vsix');
const agentsVsix = path.join(ROOT, 'extensions', 'agents',    'team-panchayat-agents-1.0.5.vsix');

let ok = true;

run('code --install-extension GitHub.copilot-chat --force', '1/3 Copilot Chat');

if (!fs.existsSync(adlcVsix)) {
  console.error(`\n[ERROR] VSIX not found: ${adlcVsix}`);
  console.error('  Build it first:  npm run build:adlc-kit');
  ok = false;
} else {
  ok = run(`code --install-extension "${adlcVsix}" --force`, '2/3 ADLC Agent Kit') && ok;
}

if (!fs.existsSync(agentsVsix)) {
  console.error(`\n[ERROR] VSIX not found: ${agentsVsix}`);
  console.error('  Build it first:  npm run build:agents');
  ok = false;
} else {
  ok = run(`code --install-extension "${agentsVsix}" --force`, '3/3 Team Panchayat Agents') && ok;
}

if (ok) {
  console.log('\n============================================================');
  console.log(' All extensions installed successfully!');
  console.log('============================================================\n');
  console.log(` Next steps:`);
  console.log(`  1. Open VS Code here:  code "${ROOT}"`);
  console.log(`  2. Set kit path: Ctrl+Shift+P → "ADLC: Set Kit Path"`);
  console.log(`     Path: ${ROOT}`);
  console.log(`  3. Create a project: @Arjun /new  in Copilot Chat`);
  console.log(`  4. Open dashboard:  Ctrl+Shift+P → "ADLC: Open Sprint Dashboard"\n`);
} else {
  console.error('\n[ERROR] Some extensions failed to install. See errors above.\n');
  process.exit(1);
}
