"""Frontier Kit Validator — run locally: python validate-kit.py"""
import io
import json
import pathlib
import re
import sys

# Windows console may not support UTF-8 — wrap stdout to handle it gracefully
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8", errors="replace")

print("""
================================================================
 Frontier Kit Validator
================================================================

Setup commands (run these first if you haven't already):
  Mac / Linux : bash hooks/post-install.sh
  Windows     : hooks\\post-install.bat
""")

MANIFEST_PATH = pathlib.Path("FRONTIER-MANIFEST.json")
PLACEHOLDER = re.compile(
    "(?<![$])\{\{[^}$][^}]*\}\}"       # {{placeholder}} but not ${{}} GitHub Actions
    "|\[project[_ ]?name\]"            # [project name]
    "|\[your[_ ]?company\]"            # [your company]
    "|\[insert[^\]]+\]"                # [insert ...]
    "|<project[_ ]?name>"              # <project name>
    "|<your[_ ]?company>"              # <your company>
    "|\[your[_ ]?project\b[^\]]*\]",   # [your project ...]
    re.IGNORECASE
)
SCAN_EXTENSIONS = {".md", ".yaml", ".yml", ".json", ".toml", ".py", ".sh", ".bat", ".js", ".ts", ".mdc"}
SKIP_FILES = {
    "FRONTIER-MANIFEST.md", "FRONTIER-MANIFEST.json", "validation-report.json",
    "validate-kit.py", "FRONTIER-SETUP.md",
}

# Detect multi-IDE export (all formats) — files live under claude-code/ not root
_MULTI_IDE = pathlib.Path("claude-code").is_dir()
_CLAUDE_ROOT = pathlib.Path("claude-code") if _MULTI_IDE else pathlib.Path(".")

# Mandatory files that must be present for a valid kit
MANDATORY_FILES = [
    "FRONTIER-MANIFEST.json",
    "FRONTIER-MANIFEST.md",
    "FRONTIER-SETUP.md",
    str(_CLAUDE_ROOT / ".mcp.json"),
]
MANDATORY_DIRS = [
    str(_CLAUDE_ROOT / ".claude/commands"),
]

warnings = []

# 1. Mandatory files check
print("Checking mandatory files...")
for f in MANDATORY_FILES:
    if not pathlib.Path(f).exists():
        warnings.append(f"Missing mandatory file: {f}")
for d in MANDATORY_DIRS:
    if not pathlib.Path(d).is_dir():
        warnings.append(f"Missing mandatory directory: {d}/")

# 2. Check manifest exists before reading it
if not MANIFEST_PATH.exists():
    print("\n❌ FRONTIER-MANIFEST.json not found — kit is incomplete. Cannot continue.")
    sys.exit(1)

manifest = json.loads(MANIFEST_PATH.read_text())
overall = manifest.get("overall_status", "unknown")
ide_results = manifest.get("ide_results", {})
_ide_data = ide_results.get("claude-code") or ide_results.get("claude_code") or next(iter(ide_results.values()), {})
score = _ide_data.get("score", "?")
print(f"Kit status:    {overall}")
print(f"Quality score: {score}/100")

if isinstance(score, int) and score < 70:
    warnings.append(f"Kit quality score is {score}/100 (threshold: 70) — fill in more project context to improve it")

# 3. .md frontmatter validation — all .md files under .claude/ should have valid YAML frontmatter
print("Checking .md frontmatter...")
claude_dir = _CLAUDE_ROOT / ".claude"
if claude_dir.is_dir():
    for md_path in claude_dir.rglob("*.md"):
        try:
            content = md_path.read_text(errors="ignore")
            lines = content.splitlines()
            if not lines or lines[0].strip() != "---":
                warnings.append(f"{md_path} — missing YAML frontmatter (should start with ---)")
            else:
                # Look for closing ---
                closed = any(l.strip() == "---" for l in lines[1:])
                if not closed:
                    warnings.append(f"{md_path} — frontmatter not closed (missing closing ---)")
        except Exception:
            pass

# 4. Placeholder scan
print("Scanning for unresolved placeholders...")
placeholder_warnings = []
for path in pathlib.Path(".").rglob("*"):
    if path.is_dir():
        continue
    if path.name in SKIP_FILES:
        continue
    suffix = path.suffix.lower()
    if suffix not in SCAN_EXTENSIONS:
        continue
    try:
        for i, line in enumerate(path.read_text(errors="ignore").splitlines(), 1):
            if PLACEHOLDER.search(line):
                placeholder_warnings.append(f"{path}:{i} — unresolved placeholder: {line.strip()[:80]}")
    except Exception:
        pass
warnings.extend(placeholder_warnings)

# 5. Report — all issues are warnings, nothing blocks export
total = len(warnings)
if warnings:
    print(f"\n⚠️  {total} warning(s) found — kit is usable but review these:")
    for w in warnings[:20]:
        print(f"  • {w}")
    if total > 20:
        print(f"  ... and {total - 20} more")
else:
    file_count = len(list(pathlib.Path(".").rglob("*")))
    print(f"\n✅ Kit valid — {file_count} files checked, no issues found")
