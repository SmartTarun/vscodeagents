#!/usr/bin/env bash
# Team Panchayat — Install VS Code Extensions (Mac/Linux)
set -e

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
ROOT_DIR="$(dirname "$SCRIPT_DIR")"

echo ""
echo "============================================================"
echo " Team Panchayat — Installing VS Code Extensions"
echo "============================================================"
echo ""

# Check for VS Code CLI
if ! command -v code &>/dev/null; then
  echo "[ERROR] VS Code CLI not found."
  echo "        On Mac: Open VS Code → Cmd+Shift+P → 'Shell Command: Install code command in PATH'"
  echo "        On Linux: Add /usr/share/code to your PATH"
  exit 1
fi

echo "[1/3] Installing GitHub Copilot Chat (required dependency)..."
code --install-extension GitHub.copilot-chat --force || \
  echo "[WARN] Could not auto-install GitHub.copilot-chat — install manually from Marketplace"

echo ""
echo "[2/3] Installing ADLC Agent Kit (dashboard + Terraform + DB)..."
ADLC_VSIX="$ROOT_DIR/extensions/adlc-kit/adlc-agent-kit-1.0.0.vsix"
if [ ! -f "$ADLC_VSIX" ]; then
  echo "[ERROR] $ADLC_VSIX not found. Build first: npm run build:adlc-kit"
  exit 1
fi
code --install-extension "$ADLC_VSIX" --force

echo ""
echo "[3/3] Installing Team Panchayat Agents (7 AI agents)..."
AGENTS_VSIX="$ROOT_DIR/extensions/agents/team-panchayat-agents-1.0.5.vsix"
if [ ! -f "$AGENTS_VSIX" ]; then
  echo "[ERROR] $AGENTS_VSIX not found. Build first: npm run build:agents"
  exit 1
fi
code --install-extension "$AGENTS_VSIX" --force

echo ""
echo "============================================================"
echo " All extensions installed successfully!"
echo "============================================================"
echo ""
echo " Next steps:"
echo " 1. Open VS Code in this folder:  code \"$ROOT_DIR\""
echo " 2. Set kit path:  Ctrl+Shift+P → 'ADLC: Set Kit Path'"
echo "    Path: $ROOT_DIR"
echo " 3. Create a project:  @Arjun /new  in Copilot Chat"
echo " 4. Open dashboard:  Ctrl+Shift+P → 'ADLC: Open Sprint Dashboard'"
echo ""
