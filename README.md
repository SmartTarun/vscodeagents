# Team Panchayat — VS Code AI Development Team

7 specialized AI agents that work inside **GitHub Copilot Chat** to plan, design, build, and ship your product — end to end.

## Agents

| Agent   | Role                  | What they do                                              |
|---------|-----------------------|-----------------------------------------------------------|
| @Arjun  | Project Manager       | Requirement capture, sprint planning, team orchestration  |
| @Vikram | Cloud Architect       | AWS architecture diagrams, Terraform generation           |
| @Rasool | Database Architect    | PostgreSQL migrations (Alembic) + Snowflake keypair DDL   |
| @Kiran  | Backend Engineer      | FastAPI routers, Pydantic v2 schemas, pytest tests        |
| @Kavya  | UX Designer           | Design tokens, component specs, wireframes                |
| @Rohan  | Frontend Engineer     | React 18 + TypeScript components, Recharts dashboards     |
| @Keerthi| QA Engineer           | Test plans, automation, quality assessment                |

---

## Prerequisites

| Tool             | Version  | Download                          |
|------------------|----------|-----------------------------------|
| VS Code          | ≥ 1.90   | https://code.visualstudio.com     |
| GitHub Copilot   | Any plan | VS Code Marketplace               |
| Node.js          | ≥ 18     | https://nodejs.org                |

---

## Quick Start

### 1 — Install Extensions

**Windows:**
```bat
scripts\install-extensions.bat
```

**Mac / Linux:**
```bash
chmod +x scripts/install-extensions.sh
./scripts/install-extensions.sh
```

**Any platform (Node.js):**
```bash
node scripts/install-extensions.js
```

### 2 — Open in VS Code

```bash
code .
```

### 3 — Set the Kit Path (once)

`Ctrl+Shift+P` → **ADLC: Set Kit Path** → paste the full path to this folder.

The path auto-saves globally — you won't need to do this again.

### 4 — Create Your First Project

In Copilot Chat:
```
@Arjun /new
```

Arjun will walk you through a guided wizard to capture your requirements, set up the project folder, and brief the team.

### 5 — Open the Sprint Dashboard

`Ctrl+Shift+P` → **ADLC: Open Sprint Dashboard**

The dashboard shows:
- Live agent status (updates every 2 seconds from file changes)
- Kanban board with agent cards
- Agent Activity feed (read-only)
- Quick-launch buttons to open any agent in Copilot Chat

---

## Session Management (Terminal)

All commands run from this folder:

```bash
npm run list            # List all projects
npm run status          # Current sprint + agent status
npm run new             # Create new project (same as @Arjun /new)
npm run session switch  # Switch active project
```

Or use the full CLI:
```bash
node session/session-manager.js <command>

Commands:
  new <title>      Create project + session
  list             List all projects
  switch <name>    Switch active project
  status           Show agent status table
  archive          Snapshot current session to JSON
  export           Export session data for sharing
```

---

## Project Folder Structure

Each project lives in `projects/<slug>/`:

```
projects/my-project/
├── requirement.json        ← Captured by Arjun
├── agent-status.json       ← Live agent progress
├── group-chat.json         ← Agent message log
├── agent-logs/             ← Per-agent activity logs
├── agent-memory/           ← Agent memory files
├── infra/                  ← Vikram: Terraform modules
│   └── modules/
├── backend/                ← Kiran + Rasool
│   ├── app/routers/
│   ├── app/schemas/
│   ├── migrations/
│   └── tests/
├── frontend/               ← Rohan + Kavya
│   └── src/
│       ├── components/
│       └── tokens/
└── docs/                   ← Architecture, DB schema, QA
    ├── architecture.mmd
    ├── architecture.drawio
    ├── db-schema.md
    ├── component-spec.md
    └── qa-report.md
```

---

## GitHub Integration

Connect your GitHub account so agents can create issues and PRs:

`Ctrl+Shift+P` → **Team Panchayat: Connect GitHub (MCP)**

You'll be prompted for a Personal Access Token (PAT) with `repo` scope.

---

## Snowflake Support

If your project uses Snowflake, @Rasool generates **keypair authentication only** (no password auth). When Rasool runs, you'll be prompted to paste your RSA private key — it's stored in VS Code SecretStorage, never on disk.

---

## Building Extensions from Source

Only needed if you want to modify the extension code:

```bash
npm run build:all      # Compile both extensions and package as .vsix
npm run build:adlc-kit # Build dashboard extension only
npm run build:agents   # Build agents extension only
```

Then reinstall:
```bash
node scripts/install-extensions.js
```

---

## Folder Layout

```
team-panchayat-vscode/
├── extensions/
│   ├── adlc-kit/           ← ADLC dashboard + Terraform + DB managers
│   │   ├── src/            ← TypeScript source
│   │   ├── media/          ← sprint-board.html (dashboard UI)
│   │   └── *.vsix          ← Pre-built, ready to install
│   └── agents/             ← 7-agent Copilot chat participants
│       ├── src/            ← TypeScript source
│       └── *.vsix          ← Pre-built, ready to install
├── session/
│   └── session-manager.js  ← Node.js CLI for project sessions
├── projects/               ← Your projects live here
│   └── sample/             ← Placeholder project
├── prompts/                ← Agent system prompts (.txt)
├── scripts/
│   ├── setup.js            ← First-time setup wizard
│   ├── install-extensions.js
│   ├── install-extensions.bat
│   └── install-extensions.sh
├── active-project.json     ← Which project is currently active
├── package.json
└── README.md
```

---

## Troubleshooting

**"code" command not found**
- Windows/Mac: `Ctrl+Shift+P` → `Shell Command: Install 'code' command in PATH`
- Linux: `sudo ln -s /usr/share/code/bin/code /usr/local/bin/code`

**Agent returns no response**
- Make sure GitHub Copilot is signed in and active
- Try a different model: `Ctrl+Shift+P` → `ADLC: Set Copilot Model`

**Dashboard shows old data**
- The dashboard auto-refreshes every 2 seconds from file changes
- If stale: close and reopen with `Ctrl+Shift+P` → `ADLC: Open Sprint Dashboard`

**Kit path prompt keeps appearing**
- Run: `Ctrl+Shift+P` → `ADLC: Set Kit Path` and select this folder
- This saves globally and auto-detects on future installs

---

*Built by Tarun Vangari · Team Panchayat*
