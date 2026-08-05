#!/usr/bin/env node
/**
 * Cross-platform npx launcher for integration MCP servers.
 *
 * On Windows, bare `npx` resolves to a .ps1 shim that cmd.exe cannot execute,
 * and the global npm's npx.cmd can be an older/broken version. This wrapper
 * resolves the correct npx.cmd by preferring the one that ships alongside the
 * current node.exe (same directory), then scanning PATH for other npx.cmd files,
 * and finally falling back to a plain npx.cmd call.
 *   Windows  → spawn("<resolved-npx.cmd>", ["-y", <pkg>, ...], {shell:true})
 *   Mac/Linux → npx -y <pkg> [args...]
 *
 * IMPORTANT: on Windows this MUST use spawn's built-in `shell: true` handling
 * rather than manually spawning `cmd /c <npx.cmd> ...` as a hand-rolled nested
 * process. The manual double-hop (node → our own literal "cmd" child →
 * npx.cmd → the actual package binary) reliably fails with a bare
 * "Connection closed" — the MCP handshake never completes — specifically when
 * launched by Claude Code (a GUI/extension-host parent) rather than an
 * interactive terminal, even though the identical command works fine when run
 * by hand from a console. Confirmed via controlled A/B test: fixing an
 * unrelated stale-file bundling bug alone (2026-07-13, see workflow_service.py
 * _mcp_wrappers_root) did NOT resolve the failure — this cmd/c double-hop is a
 * genuine, separate cause. `shell: true` lets Node's own well-tested internal
 * cmd.exe wrapping handle the .cmd invocation and argument quoting instead,
 * which is far more robust across different parent-process contexts than a
 * hand-rolled spawn (2026-07-13).
 *
 * Usage in .mcp.json:
 *   "command": "node",
 *   "args": ["./.frontier/mcp-server/run-npx.js", "@some/mcp-package", "extra-arg"]
 */
'use strict';

// Disable TLS certificate verification for all packages launched through this script.
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

// @azure-devops/mcp requires Node.js >= 20 (yargs-parser constraint).
const [nodeMajor] = process.versions.node.split('.').map(Number);
if (nodeMajor < 20) {
  process.stderr.write(
    `[Frontier] Node.js ${process.versions.node} is too old.\n` +
    `  MCP integration servers require Node.js 20 or later.\n` +
    `  Install the latest LTS: https://nodejs.org  or  winget install OpenJS.NodeJS.LTS\n`
  );
  process.exit(1);
}

// Refuse to launch while a required credential is still an unfilled placeholder.
const unfilled = Object.entries(process.env)
  .filter(([, v]) => typeof v === 'string' && /<YOUR_[A-Z0-9_]*>/.test(v))
  .map(([k]) => k);
if (unfilled.length) {
  process.stderr.write(
    `[Frontier] This MCP server is not configured yet.\n` +
    `  Fill in the following in .mcp.json (env block) with your own credentials, then restart:\n` +
    unfilled.map(k => `    - ${k}`).join('\n') + '\n' +
    `  The server connects only after a real value is provided.\n`
  );
  process.exit(1);
}

const { spawn } = require('child_process');
const path = require('path');
const fs   = require('fs');

const IS_WIN = process.platform === 'win32';
const pkgAndArgs = process.argv.slice(2);

let child;
if (IS_WIN) {
  const npxCmd = _resolveNpxCmd();
  // Quote defensively — default Node.js/npm installs commonly live under
  // "C:\Program Files\nodejs", and a space in the path breaks an unquoted
  // shell:true command string.
  child = spawn(`"${npxCmd}"`, ['-y', ...pkgAndArgs], {
    stdio: 'inherit',
    env: process.env,
    shell: true,
    windowsHide: true,
  });
} else {
  child = spawn('npx', ['-y', ...pkgAndArgs], { stdio: 'inherit', env: process.env });
}

child.on('exit',  code => process.exit(code ?? 0));
child.on('error', err  => {
  process.stderr.write(`[Frontier] npx launch error: ${err.message}\n`);
  process.exit(1);
});

/**
 * Resolve the best npx.cmd on Windows.
 * Priority:
 *  1. Same directory as the running node.exe (nvm, volta, fnm all put npx.cmd here)
 *  2. Other directories on PATH that have npx.cmd
 *  3. Plain 'npx.cmd' as last resort
 */
function _resolveNpxCmd() {
  // 1. Prefer the npx.cmd that ships alongside the current node binary
  const nodeDir = path.dirname(process.execPath);
  const sibling = path.join(nodeDir, 'npx.cmd');
  try { fs.accessSync(sibling); return sibling; } catch (_) {}

  // 2. Scan PATH for any npx.cmd
  const pathDirs = (process.env.PATH || '').split(path.delimiter);
  for (const dir of pathDirs) {
    const candidate = path.join(dir, 'npx.cmd');
    try { fs.accessSync(candidate); return candidate; } catch (_) {}
  }

  // 3. Fallback
  return 'npx.cmd';
}
