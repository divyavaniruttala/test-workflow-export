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

_gh_api() {
  local path="$1"
  if command -v gh >/dev/null 2>&1; then
    gh api "$path" 2>/dev/null
    return
  fi
  local remote_url owner_repo token
  remote_url=$(git remote get-url origin 2>/dev/null)
  owner_repo=$(printf '%s' "$remote_url" | sed -E 's#.*[:/]([^/]+/[^/]+?)(\.git)?$#\1#')
  token="${GITHUB_TOKEN:-${GH_TOKEN:-}}"
  curl -sf -H "Authorization: Bearer $token" -H "Accept: application/vnd.github+json" \
    "https://api.github.com/repos/$owner_repo/$path" 2>/dev/null
}

event="$(cat)"
tool_name=$(_extract_json_field "$event" tool_name)
command=$(_extract_json_field "$event" tool_input command)

# Only trigger on relevant git/PR lifecycle commands
if ! printf '%s\n' "$command" | grep -Eq '(^|[[:space:]])(git[[:space:]]+commit|git[[:space:]]+merge|gh[[:space:]]+pr[[:space:]]+(create|merge))([[:space:]]|$)'; then
  exit 0
fi

# Pre-commit: run tests and lint checks for order tracking/notification code
if printf '%s\n' "$command" | grep -Eq '(^|[[:space:]])git[[:space:]]+commit([[:space:]]|$)'; then
  # Run tests (assume npm test covers backend and frontend)
  if ! npm test -- --findRelatedTests 'src/orderTracking/' 'src/notifications/' >/tmp/order_hook_test.log 2>&1; then
    echo "{\"decision\":\"block\",\"reason\":\"Order tracking/notification tests failed. See /tmp/order_hook_test.log for details.\"}"
    exit 2
  fi
  # Run lint
  if ! npm run lint -- 'src/orderTracking/**' 'src/notifications/**' >/tmp/order_hook_lint.log 2>&1; then
    echo "{\"decision\":\"block\",\"reason\":\"Lint errors in order tracking/notification code. See /tmp/order_hook_lint.log for details.\"}"
    exit 2
  fi
  exit 0
fi

# On PR open: check notification reliability (e.g. tests for notification delivery, retries, audit logs)
if printf '%s\n' "$command" | grep -Eq '(^|[[:space:]])gh[[:space:]]+pr[[:space:]]+create([[:space:]]|$)'; then
  # Find the PR number from the branch
  branch=$(git rev-parse --abbrev-ref HEAD 2>/dev/null)
  pr_json=$(_gh_api "pulls?head=$branch")
  pr_number=$(echo "$pr_json" | grep -oE '"number":[[:space:]]*[0-9]+' | head -1 | sed -E 's/[^0-9]*([0-9]+)/\1/')
  if [ -z "$pr_number" ]; then
    echo "{\"decision\":\"block\",\"reason\":\"Cannot determine PR number for notification validation.\"}"
    exit 2
  fi
  # Check for notification reliability tests in the diff
  files_json=$(_gh_api "pulls/$pr_number/files")
  if ! echo "$files_json" | grep -qE 'orderTracking|notifications'; then
    exit 0
  fi
  # Require at least one test file change for notifications
  if ! echo "$files_json" | grep -qE 'tests?/.*(orderTracking|notifications)'; then
    echo "{\"decision\":\"block\",\"reason\":\"No notification reliability tests found in PR. Add/modify tests for notification delivery, retries, and audit logging.\"}"
    exit 2
  fi
  exit 0
fi

# Post-merge: verify audit logging for order status updates and notifications
if printf '%s\n' "$command" | grep -Eq '(^|[[:space:]])(git[[:space:]]+merge|gh[[:space:]]+pr[[:space:]]+merge)([[:space:]]|$)'; then
  # Check for audit log calls in order tracking/notification code
  files=$(git diff --name-only HEAD~1 HEAD | grep -E 'src/(orderTracking|notifications)/.*\.(js|ts|jsx|tsx)$' || true)
  if [ -z "$files" ]; then
    exit 0
  fi
  missing_audit=0
  for f in $files; do
    if ! grep -Eq 'audit(Log|Event|Record)' "$f"; then
      missing_audit=1
      break
    fi
  done
  if [ "$missing_audit" -eq 1 ]; then
    echo "{\"decision\":\"block\",\"reason\":\"Audit logging missing in order tracking/notification code. Ensure all order status updates and notifications are auditable.\"}"
    exit 2
  fi
  exit 0
fi

exit 0