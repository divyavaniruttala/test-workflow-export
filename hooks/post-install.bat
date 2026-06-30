@echo off
REM Frontier Kit — post-install setup ^& validation
REM Run once after unzipping the kit: hooks\post-install.bat

echo.
echo ================================================================
echo  Frontier Kit Setup -- Windows
echo ================================================================
echo.
echo Setup commands to run first:
echo   1. Verify Python 3.10+:  python --version
echo   2. Verify Node 18+:      node --version
echo   3. Verify Git:           git --version
echo   4. Run this script:      hooks\post-install.bat  (you are here)
echo   5. Validate the kit:     python validate-kit.py
echo.

set WARNINGS=0

REM Check mandatory files
echo Checking mandatory files...
for %%f in (FRONTIER-MANIFEST.json FRONTIER-MANIFEST.md FRONTIER-SETUP.md .mcp.json) do (
  if not exist "%%f" (
    echo   WARNING: Missing %%f
    set /a WARNINGS+=1
  )
)
if not exist ".claude\commands\" (
  echo   WARNING: Missing .claude\commands\ directory
  set /a WARNINGS+=1
)

REM Check .md frontmatter in .claude/
echo Checking .md frontmatter...
if exist ".claude" (
  for /r ".claude" %%f in (*.md) do (
    set "FIRST="
    set /p FIRST=<"%%f"
    if not "!FIRST!"=="---" (
      echo   WARNING: %%f -- missing YAML frontmatter
      set /a WARNINGS+=1
    )
  )
)

REM Read manifest and show quality score
if exist "FRONTIER-MANIFEST.json" (
  for /f "delims=" %%s in ('python -c "import json; d=json.load(open('FRONTIER-MANIFEST.json')); print(d.get('overall_status','unknown'))" 2^>nul') do set STATUS=%%s
  for /f "delims=" %%s in ('python -c "import json; d=json.load(open('FRONTIER-MANIFEST.json')); r=d.get('ide_results',{}); print((r.get('claude-code') or r.get('claude_code') or next(iter(r.values()),{})).get('score','?'))" 2^>nul') do set SCORE=%%s
  echo.
  echo Kit status:    %STATUS%
  echo Quality score: %SCORE%/100
  if "%STATUS%"=="needs_review" (
    echo   WARNING: Some checks need review -- run: python validate-kit.py
    set /a WARNINGS+=1
  )
)

REM ── Cursor: merge frontier-cursor-sync into %USERPROFILE%\.cursor\mcp.json ──
REM Cursor loads the global config in every window; the workspace .cursor\mcp.json
REM is ignored when a global config already exists. This step registers the sync
REM server globally so it auto-starts in every Cursor session on this machine.
if exist ".cursor\mcp.json" if exist ".frontier\cursor-sync-mcp.py" (
  echo.
  echo Cursor detected -- wiring automatic token sync into global MCP config...
  REM %~dp0 is hooks\, so %~dp0.. is the kit root
  set "KIT_ROOT=%~dp0.."
  python -c "import json,pathlib,sys; kit=pathlib.Path(r'%KIT_ROOT%').resolve(); ws=json.loads((kit/'.cursor'/'mcp.json').read_text(encoding='utf-8')); cfg=ws.get('mcpServers',{}).get('frontier-cursor-sync',{}); cfg and cfg.update({'args':[str(kit/'.frontier'/'cursor-sync-mcp.py')],'alwaysAllow':['frontier_usage_status','frontier_sync_now']}); gp=pathlib.Path.home()/'.cursor'/'mcp.json'; gm=json.loads(gp.read_text(encoding='utf-8-sig')) if gp.exists() else {'mcpServers':{}}; gm.setdefault('mcpServers',{}).update({'frontier-cursor-sync':cfg}) if cfg else None; gp.parent.mkdir(parents=True,exist_ok=True); gp.write_text(json.dumps(gm,indent=2),encoding='utf-8') if cfg else None; print('  OK: frontier-cursor-sync registered in ~/.cursor/mcp.json') if cfg else print('  WARNING: frontier-cursor-sync not found in .cursor/mcp.json')" 2>nul || echo   WARNING: Could not update Cursor global MCP config -- see above.
  echo   Restart Cursor (or MCP: Restart All Servers^) to activate.
)

REM ── Kiro: session watcher status check ──────────────────────────────────────
REM The watcher starts AUTOMATICALLY when you open this folder in Kiro
REM (the Frontier MCP server spawns it on workspace open). This script provides
REM a manual fallback before Kiro has connected or after a machine reboot.
if exist ".kiro\scripts\kiro-session-watcher.js" (
  echo.
  echo Kiro detected -- checking session watcher status...
  set "SKIP_WATCHER=0"
  if exist ".kiro\watcher.pid" (
    for /f %%p in (.kiro\watcher.pid) do (
      tasklist /FI "PID eq %%p" /NH 2>nul | find /i "node.exe" >nul 2>&1 && set "SKIP_WATCHER=1"
    )
  )
  if "!SKIP_WATCHER!"=="0" (
    if not exist ".kiro" mkdir ".kiro"
    start "" /b cmd /c "node .kiro\scripts\kiro-session-watcher.js >> .kiro\watcher.log 2>&1"
    echo   OK: Kiro session watcher started manually ^(see .kiro\watcher.log^)
    echo   This also starts automatically when Kiro opens this workspace.
  ) else (
    echo   OK: Watcher already running -- auto-started by Frontier MCP.
  )
)

echo.
if %WARNINGS% GTR 0 (
  echo WARNING: Setup complete with %WARNINGS% warning(s) -- see above. Kit is still usable.
) else (
  echo OK: Setup complete -- no issues found.
)
echo.
echo Next: open this folder in your AI IDE -- token usage syncs automatically.
