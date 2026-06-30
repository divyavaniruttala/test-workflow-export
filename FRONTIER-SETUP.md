# Frontier Workflow Package — Setup Guide

The MCP servers are bundled in each IDE subfolder. Open your IDE's subfolder,
copy its contents into your project root, and restart.

---

## Fill in your credentials

The `.mcp.json` (and equivalent IDE config files) include entries for every integration
connected to this workflow. Non-sensitive values (server URL, project key, org URL) are
pre-filled. **You must add your own personal API credentials before the MCPs will work.**

Find the placeholder values marked `<YOUR_...>` in `.mcp.json` and replace them:

| Integration | Placeholder | Where to get it |
|---|---|---|
| **Jira** | `ATLASSIAN_USER_EMAIL` | Your Atlassian account email |
| **Jira** | `ATLASSIAN_API_TOKEN` | https://id.atlassian.com/manage-profile/security/api-tokens |
| **Confluence** | `ATLASSIAN_USER_EMAIL` / `ATLASSIAN_API_TOKEN` | Same Atlassian account + token as Jira (same site) |
| **GitHub** | `GITHUB_PERSONAL_ACCESS_TOKEN` | https://github.com/settings/tokens → Fine-grained PAT or classic token (repo + project scopes) |
| **Azure DevOps** | `AZURE_DEVOPS_PAT` | Azure DevOps → User Settings → Personal access tokens |

> These credentials are **personal** — each developer on the team fills in their own token.
> Never commit a filled-in `.mcp.json` to source control.

---

## Troubleshooting: MCP "Connection closed" error

If your IDE shows **"MCP error -32000: Connection closed"** or **"Failed"** next to the
`frontier` MCP server:

1. **Check the `FRONTIER_API_URL` in `.mcp.json`** (or `.cursor/mcp.json` / `.vscode/mcp.json`).
   It must point to the running Frontier platform gateway. If it says `http://localhost:8000`
   and you're using a hosted deployment, update it to your platform URL.

2. **If it points to a ngrok URL** that's no longer running — open `.mcp.json`,
   replace the `FRONTIER_API_URL` value with the current Frontier gateway URL, and
   click **Reconnect** in your IDE.

3. **If the URL is correct** but the server still won't connect, check that Python 3.10+
   is in PATH (`python --version`) and try restarting your IDE.

The MCP server starts immediately even when the backend is unreachable — it just won't
have project skills until the connection succeeds.

---

## Prerequisites

If your terminal can already run `python --version` and `node --version`, you're set — skip ahead.

Otherwise install these one-time before opening the workflow:

| Tool | Version | macOS / Linux / WSL | Windows (native) |
|---|---|---|---|
| **Python** | 3.10+ | Already present via `xcode-select --install` (macOS) or apt/yum (Linux) | `winget install Python.Python.3.12` *or* download from https://www.python.org/downloads/ — **tick "Add python.exe to PATH"** in the installer |
| **Node.js** | 18+ | `brew install node` / `apt install nodejs` | `winget install OpenJS.NodeJS.LTS` *or* https://nodejs.org/ |
| **Git** | any recent | Already present | `winget install Git.Git` *or* https://git-scm.com/ |

That's it. The Frontier MCP server bundles its own dependencies and provisions a
small Python helper on first launch — no further setup needed. The Shield MCP
server and hook are pure Node (no Python, no `uv`, no install).

> **Why these three?** Claude Code, Cursor, and Copilot launch the bundled
> MCP servers as subprocesses via `node`. The Frontier MCP additionally uses a
> local Python helper (hence Python above); the **Shield MCP + hook run on Node
> alone**. Git is read by the Shield hook to identify the developer.

---

## Claude Code

Copy the entire `claude-code/` folder contents into your project root:

```
claude-code/.mcp.json        → <your-project>/.mcp.json
claude-code/.claude/         → <your-project>/.claude/
claude-code/CLAUDE.md        → <your-project>/CLAUDE.md
claude-code/.frontier/       → <your-project>/.frontier/
```

Restart Claude Code. Skills appear as `/` slash commands and MCP tools immediately.

---

## Cursor

Copy the `cursor/` folder contents into your project root:

```
cursor/.cursor/mcp.json      → <your-project>/.cursor/mcp.json
cursor/.frontier/            → <your-project>/.frontier/
```

Restart Cursor. Skills appear as MCP tools in Agent mode.

---

## Kiro

Copy the `kiro/` folder contents into your project root:

```
kiro/.kiro/steering/         → <your-project>/.kiro/steering/
kiro/.kiro/settings/mcp.json → <your-project>/.kiro/settings/mcp.json
kiro/.frontier/              → <your-project>/.frontier/
```

Restart Kiro. Skills appear as MCP tools automatically.

---

## VS Code / GitHub Copilot

Copy the `copilot/` folder contents into your project root:

```
copilot/.vscode/             → <your-project>/.vscode/
copilot/.github/             → <your-project>/.github/
copilot/.frontier/           → <your-project>/.frontier/
```

### Token metering — one-time VS Code reload (automatic setup)

GitHub Copilot reads its OTel telemetry path **once at startup**. The export includes
a `.vscode/tasks.json` that runs automatically when VS Code opens this workspace,
writing the correct absolute path into `.vscode/settings.json`.

**What happens automatically when you open this workspace in VS Code:**
- A terminal panel opens and shows: `[Frontier] OTel configured: <absolute-path>`
- If VS Code asks *"Allow automatic tasks in this folder?"* — click **Allow**

**One action required from you (once per workspace):**
- **Ctrl+Shift+P** → **Developer: Reload Window**

That's it. After the reload, Copilot writes token telemetry on every chat message and
you will see live usage in the Frontier dashboard. This reload is required only once —
the absolute path persists in `.vscode/settings.json` across all future VS Code restarts.

> **If the terminal does not appear automatically**, open it manually (**Ctrl+`**),
> run `node .github/hooks/metering.js`, then reload as above.

### Enable MCP

After the reload, enable MCP in VS Code Copilot settings. Skills appear as tools in Copilot Chat.

---

## How it works

Each IDE package contains a pure-Node `.frontier/frontier-mcp.js` (the Frontier MCP server) and
`.frontier/shield-mcp.js` (Shield). The MCP config launches them via `node` — always available in
Claude Code, Cursor, Kiro, and VS Code — so **no manual installation, Python, or `uv` is needed.**

They connect instantly on first launch (no venv/dependency build). Note: a *project skill* whose
script language is Python still needs Python installed to run *that* skill, but the MCP servers
themselves require only Node.

> **API key note:** Each export generates a fresh key embedded in the config.
> Re-exporting invalidates the previous key — replace config files when you re-export.

---

## Assets in this workflow

### Skills (auto-triggered by Claude based on context)
- **requirements_gathering_skill**: 
- **user_persona_definition_skill**: 
- **stakeholder_interview_facilitation_skill**: 
- **system_design_specification_skill**: 
- **user_story_authoring_skill**: 
- **acceptance_criteria_authoring_skill**: 
- **architecture_decision_documentation_skill**: 
- **api_specification_skill**: 
- **api_design_review_skill**: 
- **test_planning_skill**: 
- **api_contract_check_skill**: 
- **frontend_development_skill**: 
- **test_result_tracking_skill**: 
- **defect_triage_skill**: 
- **user_acceptance_testing_skill**: 
- **staging_deployment_skill**: 
- **smoke_testing_skill**: 
- **production_monitoring_and_alerting_skill**: 

### Commands (user-invoked slash commands — type /slug in your IDE)
_No commands configured._

---

## Webhook Setup

Webhooks send live events (pushes, PRs, Jira transitions) to Frontier so the AI and
the Observability dashboard stay in sync automatically.

### GitHub Webhook

Register this webhook in your GitHub repo → **Settings → Webhooks → Add webhook**:

| Field | Value |
|---|---|
| Payload URL | `http://localhost:8000/webhooks/git-e0ac33d51bcd-7c393c5e` |
| Content type | `application/json` |
| Events | `push`, `pull_request` |

Frontier automatically forwards all events to the Observability dashboard — no second webhook needed.

### Jira Webhook

_No Jira integration configured. Go to Project → Integrations → Jira to connect._
