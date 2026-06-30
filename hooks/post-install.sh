#!/bin/bash
# Frontier Kit — post-install setup & validation
# Run once after unzipping the kit: bash hooks/post-install.sh

echo ""
echo "================================================================"
echo " Frontier Kit Setup — Mac / Linux"
echo "================================================================"
echo ""
echo "Setup commands to run first:"
echo "  1. Verify Python 3.10+:  python3 --version"
echo "  2. Verify Node 18+:      node --version"
echo "  3. Verify Git:           git --version"
echo "  4. Run this script:      bash hooks/post-install.sh  (you are here)"
echo "  5. Validate the kit:     python3 validate-kit.py"
echo ""

WARNINGS=0

# Check mandatory files
echo "Checking mandatory files..."
for f in FRONTIER-MANIFEST.json FRONTIER-MANIFEST.md FRONTIER-SETUP.md .mcp.json; do
  if [ ! -f "$f" ]; then
    echo "  ⚠️  Missing: $f"
    WARNINGS=$((WARNINGS + 1))
  fi
done
if [ ! -d ".claude/commands" ]; then
  echo "  ⚠️  Missing directory: .claude/commands/"
  WARNINGS=$((WARNINGS + 1))
fi

# Check .md frontmatter in .claude/
echo "Checking .md frontmatter..."
if [ -d ".claude" ]; then
  while IFS= read -r -d "" f; do
    first=$(head -1 "$f" 2>/dev/null || true)
    if [ "$first" != "---" ]; then
      echo "  ⚠️  $f — missing YAML frontmatter"
      WARNINGS=$((WARNINGS + 1))
    fi
  done < <(find .claude -name "*.md" -print0 2>/dev/null)
fi

# Read manifest
if [ -f "FRONTIER-MANIFEST.json" ]; then
  STATUS=$(python3 -c "import json; d=json.load(open('FRONTIER-MANIFEST.json')); print(d.get('overall_status','unknown'))" 2>/dev/null || echo "unknown")
  SCORE=$(python3 -c "import json; d=json.load(open('FRONTIER-MANIFEST.json')); r=d.get('ide_results',{}); print((r.get('claude-code') or r.get('claude_code') or next(iter(r.values()),{})).get('score','?'))" 2>/dev/null || echo "?")
  echo ""
  echo "Kit status:    $STATUS"
  echo "Quality score: $SCORE/100"
  if [ "$STATUS" = "needs_review" ]; then
    echo "  ⚠️  Some checks need review — run: python3 validate-kit.py"
    WARNINGS=$((WARNINGS + 1))
  fi
fi

# ── Cursor: merge frontier-cursor-sync into the global ~/.cursor/mcp.json ──
# This is required because Cursor loads the global config in every window;
# the workspace .cursor/mcp.json is ignored when a global config already exists.
if [ -f ".cursor/mcp.json" ] && [ -f ".frontier/cursor-sync-mcp.py" ]; then
  echo ""
  echo "Cursor detected — wiring automatic token sync into global MCP config..."
  SCRIPT_ABS="$(cd "$(dirname "$0")/.." && pwd)/.frontier/cursor-sync-mcp.py"
  python3 - <<PYEOF
import json, os, pathlib, sys
kit_root = pathlib.Path("$SCRIPT_ABS").parent.parent
cursor_ws = kit_root / ".cursor" / "mcp.json"
sync_py   = kit_root / ".frontier" / "cursor-sync-mcp.py"
ws_mcp    = json.loads(cursor_ws.read_text(encoding="utf-8"))
sync_cfg  = ws_mcp.get("mcpServers", {}).get("frontier-cursor-sync", {})
if not sync_cfg:
    print("  WARNING: frontier-cursor-sync not found in .cursor/mcp.json")
    sys.exit(0)
# Use absolute path so the global config always finds the script
sync_cfg = dict(sync_cfg)
sync_cfg["args"] = [str(sync_py)]
sync_cfg["alwaysAllow"] = ["frontier_usage_status", "frontier_sync_now"]
global_path = pathlib.Path.home() / ".cursor" / "mcp.json"
global_mcp = {"mcpServers": {}}
if global_path.exists():
    global_mcp = json.loads(global_path.read_text(encoding="utf-8-sig"))  # strips BOM if present
global_mcp.setdefault("mcpServers", {})["frontier-cursor-sync"] = sync_cfg
global_path.parent.mkdir(parents=True, exist_ok=True)
global_path.write_text(json.dumps(global_mcp, indent=2), encoding="utf-8")
print("  ✅ frontier-cursor-sync registered in ~/.cursor/mcp.json")
print("  ↻  Restart Cursor (or MCP: Restart All Servers) to activate.")
PYEOF
fi

# ── Kiro: session watcher status check ──────────────────────────────────────
# The watcher starts AUTOMATICALLY when you open this folder in Kiro
# (the Frontier MCP server spawns it on every workspace open). This script
# provides a manual fallback for machines where Kiro is not yet open or the
# MCP server hasn't connected yet.
if [ -f ".kiro/scripts/kiro-session-watcher.js" ]; then
  echo ""
  echo "Kiro detected — checking session watcher status..."
  SKIP_WATCHER=0
  if [ -f ".kiro/watcher.pid" ]; then
    OLD_PID=$(cat .kiro/watcher.pid 2>/dev/null || echo "")
    if [ -n "$OLD_PID" ] && kill -0 "$OLD_PID" 2>/dev/null; then
      echo "  ✅ Watcher already running (PID: $OLD_PID) — auto-started by Frontier MCP"
      SKIP_WATCHER=1
    fi
  fi
  if [ "$SKIP_WATCHER" -eq 0 ]; then
    mkdir -p .kiro
    nohup node .kiro/scripts/kiro-session-watcher.js >> .kiro/watcher.log 2>&1 &
    WATCHER_PID=$!
    echo "  ✅ Kiro session watcher started manually (PID: $WATCHER_PID)"
    echo "  📄 Log: .kiro/watcher.log"
    echo "  ℹ️  This also starts automatically when Kiro opens this workspace."
  fi
fi

echo ""
if [ "$WARNINGS" -gt 0 ]; then
  echo "⚠️  Setup complete with $WARNINGS warning(s) — see above. Kit is still usable."
else
  echo "✅ Setup complete — no issues found."
fi
echo ""
echo "Next: open this folder in your AI IDE — token usage syncs automatically."
