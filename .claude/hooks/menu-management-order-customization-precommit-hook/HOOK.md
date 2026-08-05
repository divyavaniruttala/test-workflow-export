---
name: "menu-management-order-customization-precommit-hook"
description: "Use when the user asks to automatically validate code for menu management and order customization features before allowing commit. Triggers on: git commit commands, staged code changes affecting..."
---

> Project context: see `.frontier/project-context.md` for overall project background.

This pre-commit hook enforces code quality and security standards for the menu management and order customization features in your online food ordering app. It is specifically tailored for projects using Python (FastAPI) and JavaScript/TypeScript (React, Angular, or similar), and is triggered only when a `git commit` command is issued. The hook automatically runs linting (using `flake8` for Python and `eslint` for JS/TS), security checks (`bandit` for Python), and test coverage analysis (using `pytest --cov` for Python and `jest --coverage` for JS/TS). It blocks the commit if any check fails or if test coverage for affected modules falls below 80%. This ensures that all code changes to menu management and order customization modules are clean, secure, and well-tested before being committed.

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
```

## Project Context Adaptations

### Workflow Alignment

- This pre-commit hook is specifically adapted for the "Develop Menu Management and Order Customization Features" step in the Online Food Ordering App SDLC workflow.
- It enforces code quality, security, and test coverage for all changes related to:
  - Restaurant-side menu management (add, edit, remove items, images, descriptions, prices)
  - Customer-side order browsing, selection, and customization
  - Auditing and permissions enforcement logic for menu and order modules

### Permissions & Auditing Considerations

- The hook is intended to be used in a context where permissions and auditability are critical:
  - Developers should ensure that any code affecting user roles, permission checks, or audit logging in menu/order modules is included in the staged files and thus validated by this hook.
  - The hook's file matching (`menu|order|customiz`) will catch most relevant changes, but teams should ensure naming conventions for new files/modules reflect their purpose (e.g., include `menu`, `order`, or `customiz` in filenames or directories).

### Privacy and Security

- Given the workflow's emphasis on privacy regulation compliance, the hook's security checks (via `bandit` for Python) are particularly important for code handling user data, order details, and audit logs.
- Developers are encouraged to extend the hook's security checks if additional privacy-sensitive modules are added in the future.

### Responsive UI Code

- While the hook primarily targets backend (Python) and frontend (JS/TS) logic, it also applies to UI components related to menu and order customization (e.g., React or Angular components for menu display or order forms).
- Teams should ensure that UI files related to these features are named appropriately to be included in the hook's checks.

### Best Practices

- As the project follows standard best practices, the hook's enforcement of linting, security, and test coverage supports the project's quality and compliance goals.
- The hook helps maintain a clean, secure, and auditable codebase as required by the workflow step.

## Knowledge Resources

### React Frontend Patterns

- **React Component Architecture Standard** — `.frontier/knowledge-base/knowledge-packs/React-Frontend-Patterns/React-Component-Architecture-Standard.md`
- **State Management Patterns** — `.frontier/knowledge-base/knowledge-packs/React-Frontend-Patterns/State-Management-Patterns.md`
- **React Performance Optimisation Guide** — `.frontier/knowledge-base/knowledge-packs/React-Frontend-Patterns/React-Performance-Optimisation-Guide.md`

### Standalone Knowledge Assets

- **REST API Design Guidelines** — `.frontier/knowledge-base/standalone/REST-API-Design-Guidelines.md`

## Trigger

Fires automatically **before every tool call (file write, shell command, MCP invocation)**. No manual invocation required.

## Script

```bash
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
```
