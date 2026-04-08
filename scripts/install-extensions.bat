@echo off
REM Team Panchayat — Install VS Code Extensions (Windows)
echo.
echo ============================================================
echo  Team Panchayat — Installing VS Code Extensions
echo ============================================================
echo.

where code >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
  echo [ERROR] VS Code CLI not found. Add VS Code to your PATH.
  echo         In VS Code: Ctrl+Shift+P → "Shell Command: Install 'code' command in PATH"
  pause
  exit /b 1
)

echo [1/3] Installing GitHub Copilot Chat (required dependency)...
code --install-extension GitHub.copilot-chat --force
if %ERRORLEVEL% NEQ 0 (
  echo [WARN] Could not install GitHub.copilot-chat — install manually from Marketplace
)

echo.
echo [2/3] Installing ADLC Agent Kit (dashboard + Terraform + DB)...
code --install-extension extensions\adlc-kit\adlc-agent-kit-1.0.0.vsix --force
if %ERRORLEVEL% NEQ 0 (
  echo [ERROR] Failed to install adlc-agent-kit. Check the .vsix file exists.
  pause
  exit /b 1
)

echo.
echo [3/3] Installing Team Panchayat Agents (7 AI agents)...
code --install-extension extensions\agents\team-panchayat-agents-1.0.5.vsix --force
if %ERRORLEVEL% NEQ 0 (
  echo [ERROR] Failed to install team-panchayat-agents. Check the .vsix file exists.
  pause
  exit /b 1
)

echo.
echo ============================================================
echo  All extensions installed successfully!
echo ============================================================
echo.
echo  Next steps:
echo  1. Open VS Code in this folder
echo  2. Set your kit path: Ctrl+Shift+P → "ADLC: Set Kit Path"
echo     Path: %CD%
echo  3. Create a project: @Arjun /new in Copilot Chat
echo  4. Open dashboard: Ctrl+Shift+P → "ADLC: Open Sprint Dashboard"
echo.
pause
