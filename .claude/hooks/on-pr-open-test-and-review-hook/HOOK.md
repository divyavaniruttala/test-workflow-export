---
name: "on-pr-open-test-and-review-hook"
description: "Use when the user asks to automatically execute tests and enforce code review when a PR is opened. Triggers on: PR open commands, pull request creation. Handles: running automated tests for the..."
---

> Project context: see `.frontier/project-context.md` for overall project background.

This hook ensures that, when a pull request is opened for the online food ordering app (Angular frontend, FastAPI backend), all automated tests are executed and code review policies are enforced before allowing further actions. It is triggered only when a PR open command is detected (e.g., `git push` to a branch with an open PR, or `gh pr create`). The hook runs both frontend (Angular) and backend (FastAPI) test suites, checks for minimum test coverage (≥80%), and verifies that at least one code review is requested and pending. If any test fails, coverage is insufficient, or no review is requested, the hook blocks further progress and reports the reason.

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
```

## Project Context Adaptations

### Integration with Azure DevOps

- **Test Management and Code Review Enforcement:**  
  The workflow for this project specifies the use of Azure DevOps for managing tests and enforcing code reviews. While the core hook implementation uses GitHub CLI (`gh`) and standard test runners, teams using Azure DevOps should ensure that:
    - All test results (from both Angular frontend and FastAPI backend) are published to Azure DevOps Test Plans for traceability and reporting.
    - Code review policies in Azure DevOps (e.g., branch policies requiring a minimum number of reviewers, status checks) are configured to complement or reinforce the hook's checks.
    - If using GitHub as the code host but Azure DevOps for test management, consider integrating the hook output with Azure DevOps pipelines by emitting status updates or uploading test result artifacts.

- **Security, Responsiveness, and Compliance Validation:**  
  As part of the "Test, Review, and Validate Security, Responsiveness, and Compliance" workflow step:
    - Extend the hook to optionally invoke security testing tools (e.g., static analysis, dependency checks) and responsive UI test suites if available.
    - For regulatory compliance (e.g., data privacy), ensure that test suites include scenarios validating privacy controls and that test coverage for these areas is reported.

- **Review and Rating System Validation:**  
  Since the workflow step includes validation of the review and rating system, ensure that:
    - Automated tests for these features are present and executed as part of the backend and frontend test suites.
    - Coverage checks specifically include modules related to reviews and ratings.

### Recommendations for Project-Specific Use

- **Customizing Minimum Coverage Thresholds:**  
  The default minimum test coverage is set to 80%. If the project or compliance requirements dictate a higher threshold, adjust the coverage check logic accordingly.

- **Artifact and Status Reporting:**  
  To align with Azure DevOps practices, consider modifying the hook to:
    - Upload test result artifacts (e.g., JUnit XML, coverage reports) to Azure DevOps for centralized visibility.
    - Post status updates or comments on PRs referencing Azure DevOps test runs or compliance checks.

- **Documentation:**  
  Update internal documentation to clarify that this hook is part of the automated enforcement for the "Test, Review, and Validate Security, Responsiveness, and Compliance" step, and describe how it integrates with Azure DevOps processes.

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
```
