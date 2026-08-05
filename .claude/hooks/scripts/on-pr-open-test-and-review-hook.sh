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

event=$(cat)
tool_name=$(_extract_json_field "$event" tool_name)
command=$(_extract_json_field "$event" tool_input command)

# Only trigger on PR open events (e.g., 'gh pr create', 'git push' to PR branch)
if [ "$tool_name" != "Bash" ]; then
  exit 0
fi

# Detect PR open commands
if ! printf '%s' "$command" | grep -Eq 'gh[[:space:]]+pr[[:space:]]+create|git[[:space:]]+push'; then
  exit 0
fi

# Get current branch name
branch=$(git rev-parse --abbrev-ref HEAD 2>/dev/null)
if [ -z "$branch" ]; then
  echo '{"decision":"block","reason":"Cannot determine current branch for PR checks."}'
  exit 2
fi

# Find PR number for this branch
pr_json=$(_gh_api "pulls?head=$branch")
if [ -z "$pr_json" ]; then
  echo '{"decision":"block","reason":"No open PR found for branch: '"$branch"'."}'
  exit 2
fi

# Extract PR number (first PR found for this branch)
if command -v node >/dev/null 2>&1; then
  pr_number=$(node -e "const prs=JSON.parse(process.argv[1]);console.log(Array.isArray(prs)&&prs.length?prs[0].number:'');" "$pr_json")
else
  pr_number=$(echo "$pr_json" | grep -o '"number":[0-9]\+' | head -1 | sed 's/[^0-9]*//g')
fi

if [ -z "$pr_number" ]; then
  echo '{"decision":"block","reason":"Could not extract PR number for branch: '"$branch"'."}'
  exit 2
fi

# Run backend (FastAPI) tests
if [ -f backend/pyproject.toml ] || [ -d backend ]; then
  cd backend || { echo '{"decision":"block","reason":"Backend directory not found."}'; exit 2; }
  if ! pytest --cov=. --cov-report=term-missing; then
    echo '{"decision":"block","reason":"Backend (FastAPI) tests failed."}'
    exit 2
  fi
  coverage=$(pytest --cov=. --cov-report=term | grep 'TOTAL' | awk '{print $4}' | sed 's/%//')
  if [ -n "$coverage" ] && [ "$coverage" -lt 80 ]; then
    echo '{"decision":"block","reason":"Backend test coverage below 80%."}'
    exit 2
  fi
  cd ..
fi

# Run frontend (Angular) tests
if [ -f frontend/angular.json ] || [ -d frontend ]; then
  cd frontend || { echo '{"decision":"block","reason":"Frontend directory not found."}'; exit 2; }
  if ! npx ng test --watch=false --browsers=ChromeHeadless; then
    echo '{"decision":"block","reason":"Frontend (Angular) tests failed."}'
    exit 2
  fi
  # Check code coverage (Angular)
  if [ -f coverage/lcov-report/index.html ]; then
    coverage=$(grep -o 'Statements.*[0-9]\+\.[0-9]\+%' coverage/lcov-report/index.html | head -1 | grep -o '[0-9]\+\.[0-9]\+%' | sed 's/%//')
    cov_int=$(printf "%.0f" "$coverage")
    if [ "$cov_int" -lt 80 ]; then
      echo '{"decision":"block","reason":"Frontend test coverage below 80%."}'
      exit 2
    fi
  fi
  cd ..
fi

# Check for at least one requested code review
reviews_json=$(_gh_api "pulls/$pr_number/requested_reviewers")
if [ -z "$reviews_json" ]; then
  echo '{"decision":"block","reason":"Could not fetch requested reviewers for PR #'"$pr_number"'."}'
  exit 2
fi

if command -v node >/dev/null 2>&1; then
  reviewers_count=$(node -e "const r=JSON.parse(process.argv[1]);console.log((r.users&&r.users.length)||(r.teams&&r.teams.length)?1:0);" "$reviews_json")
else
  reviewers_count=$(echo "$reviews_json" | grep -o '"login":' | wc -l)
fi

if [ "$reviewers_count" -eq 0 ]; then
  echo '{"decision":"block","reason":"No code reviewers requested for this PR."}'
  exit 2
fi

# All checks passed, allow PR open
exit 0