_extract_json_field() {
  local json="$1"; shift
  if command -v node >/dev/null 2>&1; then
    node -e '
      let d; try { d = JSON.parse(process.argv[1]); } catch (e) { process.stdout.write(""); process.exit(0); }
      for (const k of process.argv.slice(2)) { d = (d && typeof d === "object") ? d[k] : undefined; }
      process.stdout.write(d === undefined || d === null ? "" : String(d));
    ' "$json" "$@" 2>/dev/null
    return
  fi
  for py in python3 python; do
    if "$py" -c '' >/dev/null 2>&1; then
      "$py" -c '
import json,sys
try:
    d = json.loads(sys.argv[1])
except Exception:
    print("")
    sys.exit(0)
for k in sys.argv[2:]:
    d = d.get(k, "") if isinstance(d, dict) else ""
print(d if d is not None else "")
' "$json" "$@" 2>/dev/null
      return
    fi
  done
  local cur="$json" key strval
  for key in "$@"; do
    strval=$(printf '%s' "$cur" | grep -o "\"$key\"[[:space:]]*:[[:space:]]*\"[^\"]*\"" | head -1 | sed -E 's/.*:[[:space:]]*"([^"]*)"/\1/')
    if [ -n "$strval" ]; then cur="$strval"; continue; fi
    cur=$(printf '%s' "$cur" | grep -o "\"$key\"[[:space:]]*:[[:space:]]*{[^}]*}" | head -1 | sed -E 's/^"[^"]+"[[:space:]]*:[[:space:]]*//')
  done
  printf '%s' "$cur"
}

event="$(cat)"
tool_name=$(_extract_json_field "$event" tool_name)
command=$(_extract_json_field "$event" tool_input command)

# Only trigger on git commit commands
if ! printf '%s' "$command" | grep -Eq '(^|[[:space:]])git[[:space:]]+commit([[:space:]]|$)'; then
  exit 0
fi

# Identify staged files related to menu management or order customization
staged_files=$(git diff --cached --name-only)
relevant_files=$(printf '%s\n' "$staged_files" | grep -E 'menu|order|customiz' | grep -E '\.(py|js|ts|tsx|jsx)$')
if [ -z "$relevant_files" ]; then
  exit 0
fi

fail_msg=""

# Lint Python files
py_files=$(printf '%s\n' "$relevant_files" | grep -E '\.py$' || true)
if [ -n "$py_files" ]; then
  if ! command -v flake8 >/dev/null 2>&1; then
    fail_msg="${fail_msg}flake8 not installed. "
  else
    flake8 $py_files || fail_msg="${fail_msg}Python linting failed. "
  fi
  if ! command -v bandit >/dev/null 2>&1; then
    fail_msg="${fail_msg}bandit not installed. "
  else
    bandit -r $(printf '%s\n' "$py_files" | xargs -n1 dirname | sort -u) || fail_msg="${fail_msg}Python security checks failed. "
  fi
  if ! command -v pytest >/dev/null 2>&1; then
    fail_msg="${fail_msg}pytest not installed. "
  else
    # Run coverage only on affected modules
    coverage_report=$(pytest --cov=$(printf '%s\n' "$py_files" | xargs -n1 dirname | sort -u | paste -sd, -) --cov-report=term-missing | tee /dev/stderr)
    coverage_pct=$(printf '%s\n' "$coverage_report" | grep -E 'TOTAL' | awk '{print $(NF-1)}' | tr -d '%')
    if [ -z "$coverage_pct" ] || [ "$coverage_pct" -lt 80 ]; then
      fail_msg="${fail_msg}Python test coverage below 80%. "
    fi
  fi
fi

# Lint JS/TS files
js_files=$(printf '%s\n' "$relevant_files" | grep -E '\.(js|ts|tsx|jsx)$' || true)
if [ -n "$js_files" ]; then
  if ! command -v eslint >/dev/null 2>&1; then
    fail_msg="${fail_msg}eslint not installed. "
  else
    eslint $js_files || fail_msg="${fail_msg}JavaScript/TypeScript linting failed. "
  fi
  if ! command -v jest >/dev/null 2>&1; then
    fail_msg="${fail_msg}jest not installed. "
  else
    # Run jest coverage for affected files
    jest --findRelatedTests $js_files --coverage --silent > jest-coverage.txt 2>&1
    coverage_pct=$(grep -A1 'All files' jest-coverage.txt | grep -Eo '[0-9]+%' | head -1 | tr -d '%')
    if [ -z "$coverage_pct" ] || [ "$coverage_pct" -lt 80 ]; then
      fail_msg="${fail_msg}JS/TS test coverage below 80%. "
    fi
  fi
fi

if [ -n "$fail_msg" ]; then
  printf '{"decision":"block","reason":"Pre-commit checks failed: %s"}\n' "$fail_msg"
  exit 2
fi

exit 0