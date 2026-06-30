---
name: push-code
description: >
  Push generated or modified code to Azure Repos and open a pull request.
---

# Push Code to Azure Repos

> **User-triggered**: Run `/push-code` when you have code ready to commit.

## How to use

Specify what to push and optionally a branch name. Example:

```
/push-code
Push the authentication module changes to a new branch 'feature/auth-flow'.
```

## Steps

Use the **Azure DevOps MCP** tools:

- `push_files` — commit and push files to a branch
- `create_pull_request` — open a pull request from the branch
- Target repo: `divyavaniruttala/test-workflow-export`

1. Create a branch from `main` (or `master`)
2. Push the specified files
3. Open a pull request with a descriptive title and body
4. Return the PR URL

