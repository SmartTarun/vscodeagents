#!/usr/bin/env node
// Team Panchayat — First-time setup wizard
'use strict';

const fs   = require('fs');
const path = require('path');
const { execSync, spawnSync } = require('child_process');
const readline = require('readline');
const os   = require('os');

const ROOT        = path.resolve(__dirname, '..');
const ACTIVE_FILE = path.join(ROOT, 'active-project.json');

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const ask = (q) => new Promise(r => rl.question(q, r));

function run(cmd) {
  try {
    execSync(cmd, { stdio: 'inherit', shell: true });
    return true;
  } catch { return false; }
}

function writeJSON(file, data) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(data, null, 2), 'utf8');
}

function checkNode() {
  const ver = process.versions.node.split('.').map(Number);
  if (ver[0] < 18) {
    console.error('[ERROR] Node.js 18+ required. Current: ' + process.version);
    process.exit(1);
  }
}

function checkCode() {
  try { execSync('code --version', { stdio: 'pipe' }); return true; } catch { return false; }
}

async function main() {
  console.log('\n╔══════════════════════════════════════════════════════════╗');
  console.log('║     Team Panchayat — First-Time Setup Wizard            ║');
  console.log('╚══════════════════════════════════════════════════════════╝\n');

  checkNode();

  // Step 1 — Check VS Code
  const hasCode = checkCode();
  if (!hasCode) {
    console.warn('[WARN] VS Code "code" CLI not found. Extension install will be skipped.');
    console.warn('       Install VS Code then run: npm run install:extensions\n');
  }

  // Step 2 — Install extensions
  if (hasCode) {
    const installExt = await ask('Install VS Code extensions now? (Y/n): ');
    if (!installExt.toLowerCase().startsWith('n')) {
      console.log('\nInstalling extensions...');
      run(`node "${path.join(__dirname, 'install-extensions.js')}"`);
    }
  }

  // Step 3 — Create first project
  console.log('\n──────────────────────────────────────────────────────────');
  const createProject = await ask('Create your first project now? (Y/n): ');
  if (!createProject.toLowerCase().startsWith('n')) {
    const title = (await ask('Project title: ')).trim();
    if (title) {
      console.log('\nCreating project...');
      run(`node "${path.join(__dirname, '..', 'session', 'session-manager.js')}" new "${title}"`);
    }
  }

  // Step 4 — Print next steps
  console.log('\n╔══════════════════════════════════════════════════════════╗');
  console.log('║                     Setup Complete!                     ║');
  console.log('╚══════════════════════════════════════════════════════════╝');
  console.log('\n  Next steps in VS Code:\n');
  console.log('  1. Open this folder in VS Code:');
  console.log(`       code "${ROOT}"`);
  console.log('\n  2. Set the kit path (once):');
  console.log('       Ctrl+Shift+P → "ADLC: Set Kit Path"');
  console.log(`       Path: ${ROOT}`);
  console.log('\n  3. Chat with Arjun to start your project:');
  console.log('       Open Copilot Chat → type: @Arjun /new');
  console.log('\n  4. Open the sprint dashboard:');
  console.log('       Ctrl+Shift+P → "ADLC: Open Sprint Dashboard"');
  console.log('\n  5. Session management (terminal):');
  console.log('       npm run list     — see all projects');
  console.log('       npm run status   — current sprint status');
  console.log('       npm run session  — full CLI help');
  console.log('');

  rl.close();
}

main().catch(e => { console.error(e); rl.close(); process.exit(1); });
