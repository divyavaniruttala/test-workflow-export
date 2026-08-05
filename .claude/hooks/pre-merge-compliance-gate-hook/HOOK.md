---
name: "pre-merge-compliance-gate-hook"
description: "Use when the user asks to prevent merge unless all quality, security, and compliance gates are satisfied. Triggers on: any attempt to merge code (e.g., `git merge`, `gh pr merge`) in the online..."
---

> Project context: see `.frontier/project-context.md` for overall project background.

This hook enforces a pre-merge compliance gate for the online food ordering app, which uses technologies such as React/Angular for the frontend and FastAPI for the backend. It blocks all merge attempts unless the following conditions are met:

- All automated tests (unit, integration, and end-to-end) pass with ≥80% coverage.
- Security checks (e.g., for authentication, payment processing, and data privacy) pass.
- Compliance documentation (including regulatory/privacy statements) is present and up to date.
- Code review requirements are fulfilled (at least one approved review, no outstanding change requests).
- No TODOs remain in production code.
- Continuous integration checks (CI) pass.

This ensures the app meets business and engineering objectives for secure user registration, menu management, order processing, payment, real-time tracking, responsive UI, and review/rating features.

# Only trigger on merge commands
if ! printf '%s\n' "$command" | grep -Eq '(^|[[:space:]])(git[[:space:]]+merge|gh[[:space:]]+pr[[:space:]]+merge)'; then
  exit 0
fi

# Check for open PR
pr_number=""
if printf '%s\n' "$command" | grep -Eq 'gh[[:space:]]+pr[[:space:]]+merge'; then
  # Try to extract PR number from command
  pr_number=$(printf '%s\n' "$command" | grep -oE -- '--pr[=-][0-9]+' | grep -oE '[0-9]+')
  if [ -z "$pr_number" ]; then
    # Fallback: try to get current branch PR
    current_branch=$(git rev-parse --abbrev-ref HEAD 2>/dev/null)
    prs_json=$(_gh_api "pulls?head=$current_branch")
    if [ -n "$prs_json" ]; then
      pr_number=$(_extract_json_field "$prs_json" 0 number)
    fi
  fi
fi

if [ -z "$pr_number" ]; then
  # Try to get PR from current branch
  current_branch=$(git rev-parse --abbrev-ref HEAD 2>/dev/null)
  prs_json=$(_gh_api "pulls?head=$current_branch")
  if [ -n "$prs_json" ]; then
    pr_number=$(_extract_json_field "$prs_json" 0 number)
  fi
fi

if [ -z "$pr_number" ]; then
  echo '{"decision":"block","reason":"Cannot determine pull request number for merge compliance checks."}'
  exit 2
fi

# 1. Check PR reviews
reviews_json=$(_gh_api "pulls/$pr_number/reviews")
if [ -z "$reviews_json" ]; then
  echo '{"decision":"block","reason":"Unable to retrieve PR reviews for compliance check."}'
  exit 2
fi

approved_count=0
changes_requested=0
if command -v node >/dev/null 2>&1; then
  eval "$(node -e "
    let reviews = [];
    try { reviews = JSON.parse(process.argv[1]); } catch {}
    let approved = 0, changes = 0;
    for (const r of reviews) {
      if (r.state === 'APPROVED') approved++;
      if (r.state === 'CHANGES_REQUESTED') changes++;
    }
    console.log('approved_count=' + approved);
    console.log('changes_requested=' + changes);
  " "$reviews_json")"
else
  approved_count=$(printf '%s' "$reviews_json" | grep -c '"state":"APPROVED"')
  changes_requested=$(printf '%s' "$reviews_json" | grep -c '"state":"CHANGES_REQUESTED"')
fi

if [ "$approved_count" -lt 1 ]; then
  echo '{"decision":"block","reason":"At least one approved code review is required before merge."}'
  exit 2
fi

if [ "$changes_requested" -gt 0 ]; then
  echo '{"decision":"block","reason":"Outstanding change requests must be resolved before merge."}'
  exit 2
fi

# 2. Check CI status
sha=$(_gh_api "pulls/$pr_number" | _extract_json_field "$(cat)" head sha)
if [ -z "$sha" ]; then
  echo '{"decision":"block","reason":"Cannot determine PR commit SHA for CI check."}'
  exit 2
fi

ci_json=$(_gh_api "commits/$sha/check-runs")
if [ -z "$ci_json" ]; then
  echo '{"decision":"block","reason":"Unable to retrieve CI status for this PR."}'
  exit 2
fi

# Check for any failed or incomplete checks
if command -v node >/dev/null 2>&1; then
  eval "$(node -e "
    let ci = {};
    try { ci = JSON.parse(process.argv[1]); } catch {}
    let runs = ci.check_runs || [];
    let failed = runs.some(r => r.conclusion !== 'success');
    console.log('ci_failed=' + (failed ? 1 : 0));
  " "$ci_json")"
else
  ci_failed=$(printf '%s' "$ci_json" | grep -c '"conclusion":"failure"')
fi

if [ "${ci_failed:-0}" -gt 0 ]; then
  echo '{"decision":"block","reason":"All continuous integration checks must pass before merge."}'
  exit 2
fi

# 3. Check test coverage report (assume coverage report at coverage/coverage-summary.json)
if [ ! -f coverage/coverage-summary.json ]; then
  echo '{"decision":"block","reason":"Test coverage report missing. Run tests and generate coverage report before merging."}'
  exit 2
fi

coverage_pct=""
if command -v node >/dev/null 2>&1; then
  coverage_pct=$(node -e "try{console.log(require('./coverage/coverage-summary.json').total.lines.pct);}catch(e){console.log('');}")
else
  coverage_pct=$(grep -oE '"lines"[[:space:]]*:[[:space:]]*{[^}]*"pct"[[:space:]]*:[[:space:]]*[0-9.]+' coverage/coverage-summary.json | grep -oE '"pct"[[:space:]]*:[[:space:]]*[0-9.]+' | grep -oE '[0-9.]+')
fi

if [ -z "$coverage_pct" ] || [ "$(printf '%.0f' "$coverage_pct")" -lt 80 ]; then
  echo '{"decision":"block","reason":"Test coverage must be at least 80% (current: '"${coverage_pct:-unknown}"'%)."}'
  exit 2
fi

# 4. Check for TODOs in production code (src/ directory)
if grep -rIn --exclude-dir=test --exclude-dir=tests --exclude='*.test.*' --exclude='*.spec.*' 'TODO' src/; then
  echo '{"decision":"block","reason":"Production code contains TODOs. Remove all TODOs before merging."}'
  exit 2
fi

# 5. Check compliance documentation (assume docs/compliance.md and docs/privacy.md)
if [ ! -f docs/compliance.md ] || [ ! -f docs/privacy.md ]; then
  echo '{"decision":"block","reason":"Compliance or privacy documentation missing in docs/."}'
  exit 2
fi

exit 0
```

## Project Context Adaptations

### Integration with Azure DevOps

- **CI/CD and Code Review Enforcement:**  
  The project uses Azure DevOps for test management and code review enforcement. If your repository is hosted on Azure DevOps rather than GitHub, adapt the `_gh_api` function and related API calls to use Azure DevOps REST APIs for:
  - Pull request review status (ensure at least one approval and no outstanding change requests).
  - CI pipeline status (ensure all required pipelines pass).
  - Test coverage reports (ensure ≥80% coverage).
  - Compliance with branch policies (e.g., required reviewers, build validation).

- **Test Management Alignment:**  
  Ensure that test coverage reports (e.g., `coverage/coverage-summary.json`) are generated and published as part of the Azure DevOps pipeline, and that the hook references the correct file location if it differs from the default.

### Regulatory and Privacy Compliance

- **Documentation Requirements:**  
  The hook checks for `docs/compliance.md` and `docs/privacy.md`. Ensure these documents specifically address regulatory/privacy requirements relevant to the online food ordering domain, such as:
  - Data privacy controls for user information and payment processing.
  - Compliance statements for GDPR, CCPA, or other applicable regulations.

### Review and Rating System Validation

- **Feature Validation:**  
  As part of the "Test, Review, and Validate Security, Responsiveness, and Compliance" workflow step, ensure that automated tests include scenarios for:
  - The review and rating system functionality.
  - Security and privacy controls for user-submitted reviews.

- **Responsiveness Checks:**  
  Consider extending CI checks to include automated UI responsiveness tests if not already present, reflecting the workflow's emphasis on responsive UI.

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

# Only trigger on merge commands
if ! printf '%s\n' "$command" | grep -Eq '(^|[[:space:]])(git[[:space:]]+merge|gh[[:space:]]+pr[[:space:]]+merge)'; then
  exit 0
fi

# Check for open PR
pr_number=""
if printf '%s\n' "$command" | grep -Eq 'gh[[:space:]]+pr[[:space:]]+merge'; then
  # Try to extract PR number from command
  pr_number=$(printf '%s\n' "$command" | grep -oE -- '--pr[=-][0-9]+' | grep -oE '[0-9]+')
  if [ -z "$pr_number" ]; then
    # Fallback: try to get current branch PR
    current_branch=$(git rev-parse --abbrev-ref HEAD 2>/dev/null)
    prs_json=$(_gh_api "pulls?head=$current_branch")
    if [ -n "$prs_json" ]; then
      pr_number=$(_extract_json_field "$prs_json" 0 number)
    fi
  fi
fi

if [ -z "$pr_number" ]; then
  # Try to get PR from current branch
  current_branch=$(git rev-parse --abbrev-ref HEAD 2>/dev/null)
  prs_json=$(_gh_api "pulls?head=$current_branch")
  if [ -n "$prs_json" ]; then
    pr_number=$(_extract_json_field "$prs_json" 0 number)
  fi
fi

if [ -z "$pr_number" ]; then
  echo '{"decision":"block","reason":"Cannot determine pull request number for merge compliance checks."}'
  exit 2
fi

# 1. Check PR reviews
reviews_json=$(_gh_api "pulls/$pr_number/reviews")
if [ -z "$reviews_json" ]; then
  echo '{"decision":"block","reason":"Unable to retrieve PR reviews for compliance check."}'
  exit 2
fi

approved_count=0
changes_requested=0
if command -v node >/dev/null 2>&1; then
  eval "$(node -e "
    let reviews = [];
    try { reviews = JSON.parse(process.argv[1]); } catch {}
    let approved = 0, changes = 0;
    for (const r of reviews) {
      if (r.state === 'APPROVED') approved++;
      if (r.state === 'CHANGES_REQUESTED') changes++;
    }
    console.log('approved_count=' + approved);
    console.log('changes_requested=' + changes);
  " "$reviews_json")"
else
  approved_count=$(printf '%s' "$reviews_json" | grep -c '"state":"APPROVED"')
  changes_requested=$(printf '%s' "$reviews_json" | grep -c '"state":"CHANGES_REQUESTED"')
fi

if [ "$approved_count" -lt 1 ]; then
  echo '{"decision":"block","reason":"At least one approved code review is required before merge."}'
  exit 2
fi

if [ "$changes_requested" -gt 0 ]; then
  echo '{"decision":"block","reason":"Outstanding change requests must be resolved before merge."}'
  exit 2
fi

# 2. Check CI status
sha=$(_gh_api "pulls/$pr_number" | _extract_json_field "$(cat)" head sha)
if [ -z "$sha" ]; then
  echo '{"decision":"block","reason":"Cannot determine PR commit SHA for CI check."}'
  exit 2
fi

ci_json=$(_gh_api "commits/$sha/check-runs")
if [ -z "$ci_json" ]; then
  echo '{"decision":"block","reason":"Unable to retrieve CI status for this PR."}'
  exit 2
fi

# Check for any failed or incomplete checks
if command -v node >/dev/null 2>&1; then
  eval "$(node -e "
    let ci = {};
    try { ci = JSON.parse(process.argv[1]); } catch {}
    let runs = ci.check_runs || [];
    let failed = runs.some(r => r.conclusion !== 'success');
    console.log('ci_failed=' + (failed ? 1 : 0));
  " "$ci_json")"
else
  ci_failed=$(printf '%s' "$ci_json" | grep -c '"conclusion":"failure"')
fi

if [ "${ci_failed:-0}" -gt 0 ]; then
  echo '{"decision":"block","reason":"All continuous integration checks must pass before merge."}'
  exit 2
fi

# 3. Check test coverage report (assume coverage report at coverage/coverage-summary.json)
if [ ! -f coverage/coverage-summary.json ]; then
  echo '{"decision":"block","reason":"Test coverage report missing. Run tests and generate coverage report before merging."}'
  exit 2
fi

coverage_pct=""
if command -v node >/dev/null 2>&1; then
  coverage_pct=$(node -e "try{console.log(require('./coverage/coverage-summary.json').total.lines.pct);}catch(e){console.log('');}")
else
  coverage_pct=$(grep -oE '"lines"[[:space:]]*:[[:space:]]*{[^}]*"pct"[[:space:]]*:[[:space:]]*[0-9.]+' coverage/coverage-summary.json | grep -oE '"pct"[[:space:]]*:[[:space:]]*[0-9.]+' | grep -oE '[0-9.]+')
fi

if [ -z "$coverage_pct" ] || [ "$(printf '%.0f' "$coverage_pct")" -lt 80 ]; then
  echo '{"decision":"block","reason":"Test coverage must be at least 80% (current: '"${coverage_pct:-unknown}"'%)."}'
  exit 2
fi

# 4. Check for TODOs in production code (src/ directory)
if grep -rIn --exclude-dir=test --exclude-dir=tests --exclude='*.test.*' --exclude='*.spec.*' 'TODO' src/; then
  echo '{"decision":"block","reason":"Production code contains TODOs. Remove all TODOs before merging."}'
  exit 2
fi

# 5. Check compliance documentation (assume docs/compliance.md and docs/privacy.md)
if [ ! -f docs/compliance.md ] || [ ! -f docs/privacy.md ]; then
  echo '{"decision":"block","reason":"Compliance or privacy documentation missing in docs/."}'
  exit 2
fi

exit 0
```
