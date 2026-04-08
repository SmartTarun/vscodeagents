#!/usr/bin/env node
// Team Panchayat — Session Manager
// Manages project sessions: create, switch, list, archive
// Works standalone — no server required
'use strict';

const fs       = require('fs');
const path     = require('path');
const os       = require('os');
const readline = require('readline');

function prompt(question) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise(resolve => rl.question(question, ans => { rl.close(); resolve(ans.trim()); }));
}

// ── Paths ────────────────────────────────────────────────────────────────────

const KIT_PATH     = path.resolve(__dirname, '..');
const PROJECTS_DIR = path.join(KIT_PATH, 'projects');
const SESSION_FILE = path.join(KIT_PATH, 'session', 'current-session.json');
const ACTIVE_FILE  = path.join(KIT_PATH, 'active-project.json');

// ── Helpers ───────────────────────────────────────────────────────────────────

function readJSON(file) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return null; }
}

function writeJSON(file, data) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(data, null, 2), 'utf8');
}

function timestamp() { return new Date().toISOString(); }

function slug(title) {
  return title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').substring(0, 50);
}

// ── Session schema ────────────────────────────────────────────────────────────

function newSession(project) {
  return {
    sessionId:    `session-${Date.now()}`,
    projectPath:  project.relPath,
    projectName:  project.title,
    sprint:       project.sprint || '01',
    startedAt:    timestamp(),
    lastActiveAt: timestamp(),
    machine:      os.hostname(),
    platform:     process.platform,
    agents: {
      arjun:   { status: 'queue', progress: 0, task: 'Awaiting start', lastActive: null },
      vikram:  { status: 'queue', progress: 0, task: 'Awaiting start', lastActive: null },
      rasool:  { status: 'queue', progress: 0, task: 'Awaiting start', lastActive: null },
      kavya:   { status: 'queue', progress: 0, task: 'Awaiting start', lastActive: null },
      kiran:   { status: 'queue', progress: 0, task: 'Awaiting start', lastActive: null },
      rohan:   { status: 'queue', progress: 0, task: 'Awaiting start', lastActive: null },
      keerthi: { status: 'queue', progress: 0, task: 'Awaiting start', lastActive: null },
    },
    history: [],
    notes: '',
  };
}

// ── Commands ──────────────────────────────────────────────────────────────────

async function cmdNew(args) {
  let title = args.join(' ').trim();

  if (!title) {
    console.log('\n─────────────────────────────────────────────────────');
    console.log('  Team Panchayat — New Project');
    console.log('─────────────────────────────────────────────────────\n');
    title = await prompt('  Project title: ');
    if (!title) { console.error('\n  [Error] Project title cannot be empty.'); process.exit(1); }

    const desc = await prompt('  Short description (optional): ');
    const goal = await prompt('  Business goal (optional): ');
    const users = await prompt('  Target users (optional): ');

    console.log('\n  Database:');
    console.log('    1) PostgreSQL (default)');
    console.log('    2) Snowflake');
    console.log('    3) Both');
    console.log('    4) Other / none');
    const dbChoice = await prompt('  Choose [1-4]: ');
    const dbMap = { '2': 'snowflake', '3': 'both', '4': 'none' };
    const dbPrimary = dbMap[dbChoice] || 'postgresql';

    return createProject({ title, description: desc, businessGoal: goal, targetUsers: users, dbPrimary });
  }

  return createProject({ title, description: '', businessGoal: '', targetUsers: '', dbPrimary: 'postgresql' });
}

function createProject({ title, description, businessGoal, targetUsers, dbPrimary }) {
  const folder  = slug(title) + '-' + Date.now();
  const absDir  = path.join(PROJECTS_DIR, folder);
  const relPath = 'projects/' + folder;

  fs.mkdirSync(absDir, { recursive: true });
  ['agent-logs', 'agent-memory', 'chat-uploads', 'infra/modules',
   'backend/app/routers', 'backend/app/schemas', 'backend/migrations', 'backend/tests',
   'frontend/src/components', 'frontend/src/tokens', 'docs']
    .forEach(d => fs.mkdirSync(path.join(absDir, d), { recursive: true }));

  const req = {
    requirementId:    `REQ-${Date.now()}`,
    postedBy:         'Tarun Vangari',
    postedAt:         timestamp(),
    title,
    description:      description || '',
    businessGoal:     businessGoal || '',
    targetUsers:      targetUsers || '',
    type: 'new_project', priority: 'high', sprint: '01',
    status: 'pending_analysis', discoveryComplete: false, approvedByTarun: false,
    dbConfig: { primary: dbPrimary || 'postgresql', analytics: 'none', existing: false, provisionNew: true },
    agentInputs: Object.fromEntries(
      ['arjun','vikram','rasool','kavya','kiran','rohan','keerthi']
        .map(a => [a, { received: false, summary: '', questions: [], estimate: '' }])
    ),
  };

  writeJSON(path.join(absDir, 'requirement.json'), req);
  writeJSON(path.join(absDir, 'group-chat.json'), {
    channel: 'team-panchayat-general',
    messages: [{
      id: `msg-${Date.now()}`, agent: 'arjun',
      timestamp: timestamp(),
      message: `Project "${title}" created. Team Panchayat is ready. Chat with @Arjun in Copilot Chat to start discovery.`,
      type: 'system',
    }],
  });
  writeJSON(path.join(absDir, 'agent-status.json'), {
    sprint: '01',
    agents: Object.fromEntries(
      ['arjun','vikram','rasool','kavya','kiran','rohan','keerthi'].map(a => [
        a, { status: 'queue', progress: 0, task: 'Awaiting requirement analysis', blocker: '', updated: timestamp() }
      ])
    ),
  });

  const project = { relPath, title, sprint: '01' };
  const session = newSession(project);
  writeJSON(SESSION_FILE, session);
  writeJSON(ACTIVE_FILE, {
    current: relPath, name: title, sprint: '01',
    status: 'pending_analysis', updatedAt: timestamp(),
  });

  console.log(`\n✅ Project created: "${title}"`);
  console.log(`   Path   : ${absDir}`);
  console.log(`   DB     : ${dbPrimary || 'postgresql'}`);
  console.log(`   Session: ${session.sessionId}`);
  console.log(`\n   Next steps in VS Code:`);
  console.log(`     1. Ctrl+Shift+P → "ADLC: Open Sprint Dashboard"`);
  console.log(`     2. Copilot Chat → @Arjun  (discovery begins)`);
  console.log('');
}

function cmdList() {
  if (!fs.existsSync(PROJECTS_DIR)) { console.log('No projects yet. Run: session new <title>'); return; }
  const dirs = fs.readdirSync(PROJECTS_DIR).filter(f => {
    return fs.existsSync(path.join(PROJECTS_DIR, f, 'requirement.json'));
  });
  if (dirs.length === 0) { console.log('No projects found.'); return; }
  const active = readJSON(ACTIVE_FILE);
  console.log('\n📁 Projects:\n');
  dirs.forEach(d => {
    const req    = readJSON(path.join(PROJECTS_DIR, d, 'requirement.json')) || {};
    const status = readJSON(path.join(PROJECTS_DIR, d, 'agent-status.json')) || {};
    const agents = status.agents || {};
    const done   = Object.values(agents).filter(a => a.status === 'done').length;
    const total  = Object.keys(agents).length || 7;
    const isActive = active?.current === ('projects/' + d);
    console.log(`  ${isActive ? '▶' : ' '} ${req.title || d}`);
    console.log(`      Sprint ${req.sprint || '01'} | ${req.status || 'pending'} | Agents: ${done}/${total} done`);
    console.log(`      Path: projects/${d}`);
    console.log('');
  });
}

function cmdSwitch(args) {
  const target = args.join(' ').trim();
  if (!target) { console.error('Usage: session switch <project-name-or-folder>'); process.exit(1); }

  if (!fs.existsSync(PROJECTS_DIR)) { console.error('No projects directory found.'); process.exit(1); }
  const dirs = fs.readdirSync(PROJECTS_DIR);
  const match = dirs.find(d => {
    if (d === target) { return true; }
    const req = readJSON(path.join(PROJECTS_DIR, d, 'requirement.json'));
    return req?.title?.toLowerCase().includes(target.toLowerCase());
  });

  if (!match) { console.error(`Project not found: "${target}"\nRun "session list" to see all projects.`); process.exit(1); }

  const absDir  = path.join(PROJECTS_DIR, match);
  const relPath = 'projects/' + match;
  const req     = readJSON(path.join(absDir, 'requirement.json')) || {};

  // Save current session history entry
  const sess = readJSON(SESSION_FILE) || {};
  if (sess.projectName) {
    sess.history = sess.history || [];
    sess.history.push({ switched: timestamp(), from: sess.projectName });
  }

  const newSess = { ...newSession({ relPath, title: req.title || match, sprint: req.sprint || '01' }),
    history: sess.history || [] };
  writeJSON(SESSION_FILE, newSess);
  writeJSON(ACTIVE_FILE, {
    current: relPath, name: req.title || match, sprint: req.sprint || '01',
    status: req.status || 'pending_analysis', updatedAt: timestamp(),
  });

  console.log(`✅ Switched to: "${req.title || match}"`);
  console.log(`   Session: ${newSess.sessionId}`);
}

function cmdStatus() {
  const sess   = readJSON(SESSION_FILE);
  const active = readJSON(ACTIVE_FILE);
  if (!active?.current) { console.log('No active project. Run: session new <title>'); return; }

  const pr     = active.current === '.' ? KIT_PATH : path.resolve(KIT_PATH, active.current);
  const req    = readJSON(path.join(pr, 'requirement.json')) || {};
  const status = readJSON(path.join(pr, 'agent-status.json')) || {};
  const agents = status.agents || {};

  console.log('\n📊 Current Session\n');
  console.log(`  Project  : ${req.title || active.name}`);
  console.log(`  Sprint   : ${req.sprint || '01'}`);
  console.log(`  Status   : ${req.status || 'pending_analysis'}`);
  console.log(`  Discovery: ${req.discoveryComplete ? '✅ complete' : '⏳ in progress'}`);
  console.log(`  Approved : ${req.approvedByTarun ? '✅ yes' : '⏳ pending'}`);
  if (sess) {
    console.log(`  Session  : ${sess.sessionId}`);
    console.log(`  Started  : ${sess.startedAt}`);
    console.log(`  Machine  : ${sess.machine}`);
  }
  console.log('\n  Agents:');
  Object.entries(agents).forEach(([name, a]) => {
    const icon = a.status === 'done' ? '✅' : a.status === 'wip' ? '⚡' : a.status === 'blocked' ? '❌' : '⏳';
    console.log(`    ${icon} ${name.padEnd(8)} ${String(a.progress || 0).padStart(3)}%  ${a.task || ''}`);
  });
  console.log('');
}

function cmdArchive(args) {
  const active = readJSON(ACTIVE_FILE);
  if (!active?.current) { console.error('No active project to archive.'); process.exit(1); }

  const pr   = active.current === '.' ? KIT_PATH : path.resolve(KIT_PATH, active.current);
  const req  = readJSON(path.join(pr, 'requirement.json')) || {};
  const sess = readJSON(SESSION_FILE) || {};

  const archiveDir  = path.join(KIT_PATH, 'session', 'archives');
  const archiveName = `${slug(req.title || 'project')}-${Date.now()}.json`;
  fs.mkdirSync(archiveDir, { recursive: true });

  writeJSON(path.join(archiveDir, archiveName), {
    archivedAt:  timestamp(),
    project:     req,
    session:     sess,
    agentStatus: readJSON(path.join(pr, 'agent-status.json')) || {},
    groupChat:   readJSON(path.join(pr, 'group-chat.json')) || {},
  });

  console.log(`✅ Archived: ${archiveName}`);
  console.log(`   Location: session/archives/${archiveName}`);
}

function cmdExport(args) {
  const active = readJSON(ACTIVE_FILE);
  if (!active?.current) { console.error('No active project.'); process.exit(1); }
  const pr   = active.current === '.' ? KIT_PATH : path.resolve(KIT_PATH, active.current);
  const req  = readJSON(path.join(pr, 'requirement.json')) || {};
  const out  = path.join(KIT_PATH, 'session', `export-${slug(req.title || 'project')}-${Date.now()}.json`);
  writeJSON(out, {
    exportedAt:  timestamp(),
    project:     req,
    agentStatus: readJSON(path.join(pr, 'agent-status.json')) || {},
    groupChat:   readJSON(path.join(pr, 'group-chat.json')) || {},
    session:     readJSON(SESSION_FILE) || {},
  });
  console.log(`✅ Exported: ${out}`);
}

// ── Main ──────────────────────────────────────────────────────────────────────

const [,, cmd, ...args] = process.argv;
const cmds = { new: cmdNew, list: cmdList, switch: cmdSwitch, status: cmdStatus, archive: cmdArchive, export: cmdExport };

if (!cmd || cmd === 'help' || !cmds[cmd]) {
  console.log(`
Team Panchayat — Session Manager

Usage:
  node session/session-manager.js <command> [args]

Commands:
  new <title>       Create a new project + session
  list              List all projects
  switch <name>     Switch to a different project
  status            Show current session & agent status
  archive           Archive current session to JSON
  export            Export session data for sharing

Examples:
  node session/session-manager.js new "Cost Anomaly Platform"
  node session/session-manager.js list
  node session/session-manager.js switch "Cost Anomaly"
  node session/session-manager.js status
`);
  process.exit(0);
}

Promise.resolve(cmds[cmd](args)).catch(e => { console.error(e.message); process.exit(1); });
