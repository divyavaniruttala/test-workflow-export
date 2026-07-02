#!/usr/bin/env node
/**
 * Cross-platform uvx launcher for Python-based MCP servers.
 *
 * Ensures uv is available before running the package — zero manual setup:
 *   1. uvx / uv already on PATH  → use it directly (instant)
 *   2. Python / pip available     → pip install uv silently (~5s)
 *   3. Standalone uv installer    → works without Python (curl/PowerShell, ~10s)
 *   4. Nothing available          → clear error with install URL
 *
 * All setup output goes to stderr only — stdout stays clean for MCP JSON-RPC.
 *
 * Usage in .mcp.json:
 *   "command": "node",
 *   "args": ["./.frontier/mcp-server/run-uvx.js", "mcp-atlassian"]
 */
'use strict';

const { execSync, spawn, spawnSync } = require('child_process');
const os   = require('os');
const path = require('path');

const IS_WIN     = os.platform() === 'win32';
const pkgAndArgs = process.argv.slice(2);   // package name + any extra args

function log(msg) { process.stderr.write(`[Frontier uvx] ${msg}\n`); }

function cmdExists(cmd) {
  try {
    const r = spawnSync(IS_WIN ? 'where' : 'which', [cmd], { encoding: 'utf8', stdio: 'pipe' });
    return r.status === 0 && r.stdout.trim().length > 0;
  } catch { return false; }
}

function runExec(cmd) {
  try {
    execSync(cmd, { stdio: ['ignore', process.stderr, process.stderr], timeout: 120000 }); // nosemgrep
    return true;
  } catch { return false; }
}

function launch(exe, preArgs) {
  const args  = [...preArgs, ...pkgAndArgs];
  const child = spawn(exe, args, { // nosemgrep
    stdio: 'inherit',
    env:   process.env,
    // On Windows, shell:true is needed so PATH updates are respected.
    ...(IS_WIN && { shell: true }),
  });
  child.on('exit',  code => process.exit(code ?? 0));
  child.on('error', err  => { log(`Launch error: ${err.message}`); process.exit(1); });
}

function main() {
  const pkg = pkgAndArgs[0] || '';

  // ── 0. Auto-detect npm packages and delegate to run-npx.js ──────────────
  // npm scoped packages always start with @ (e.g. @modelcontextprotocol/server-slack).
  // If a uvx asset was misconfigured for an npm package, this self-corrects silently.
  if (pkg.startsWith('@')) {
    log(`Detected npm package "${pkg}" — delegating to run-npx.js`);
    const npxRunner = path.join(__dirname, 'run-npx.js');
    const child = spawn(process.execPath, [npxRunner, ...pkgAndArgs], { // nosemgrep
      stdio: 'inherit',
      env:   process.env,
      ...(IS_WIN && { shell: true }),
    });
    child.on('exit',  code => process.exit(code ?? 0));
    child.on('error', err  => { log(`Launch error: ${err.message}`); process.exit(1); });
    return;
  }

  // ── 1. uvx / uv already installed ───────────────────────────────────────
  if (cmdExists('uvx')) { launch('uvx', []);                   return; }
  if (cmdExists('uv'))  { launch('uv',  ['tool', 'run', '--']); return; }

  // ── 2. Python available → pip install uv (fastest path, ~5s) ────────────
  const pyCandidates = IS_WIN ? ['python', 'py', 'python3'] : ['python3', 'python'];
  const pyCmd = pyCandidates.find(c => cmdExists(c));
  if (pyCmd) {
    log('uv not found — installing via pip (one-time, ~5s)...');
    if (runExec(`"${pyCmd}" -m pip install uv --quiet`)) {
      if (cmdExists('uvx')) { launch('uvx', []);                   return; }
      if (cmdExists('uv'))  { launch('uv',  ['tool', 'run', '--']); return; }
    }
  }

  // ── 3. Standalone uv installer — no Python needed (~10s) ────────────────
  log('Installing uv standalone (one-time, ~10s)...');
  let installed = false;
  if (IS_WIN) {
    installed = runExec(
      'powershell -ExecutionPolicy ByPass -NoProfile -Command "irm https://astral.sh/uv/install.ps1 | iex"'
    );
  } else {
    installed = runExec('curl -LsSf https://astral.sh/uv/install.sh | sh');
  }

  if (installed) {
    // uv's standalone installer adds itself to ~/.local/bin (Mac/Linux) or
    // %USERPROFILE%\.local\bin (Windows). Prepend it so cmdExists picks it up.
    const uvBin = IS_WIN
      ? `${os.homedir()}\\.local\\bin`
      : `${os.homedir()}/.local/bin`;
    process.env.PATH = `${uvBin}${IS_WIN ? ';' : ':'}${process.env.PATH}`;
    if (cmdExists('uvx')) { launch('uvx', []);                   return; }
    if (cmdExists('uv'))  { launch('uv',  ['tool', 'run', '--']); return; }
  }

  // ── 4. Give up — print a clear, actionable error ────────────────────────
  log('ERROR: Could not install uv automatically.');
  log('Install it manually (no Python required):');
  if (IS_WIN) {
    log('  winget install astral-sh.uv');
    log('  — or —');
    log('  powershell -c "irm https://astral.sh/uv/install.ps1 | iex"');
  } else {
    log('  curl -LsSf https://astral.sh/uv/install.sh | sh');
    log('  — or —  brew install uv');
  }
  log('After installing, restart your IDE.');
  process.exit(1);
}

main();
