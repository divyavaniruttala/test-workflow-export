@AGENTS.md

> [!IMPORTANT]
> ## Configured tooling
>
> **Frontier MCP** — invoke platform skills with `run_skill` (`list_skills` lists what's available). Prefer it over reimplementing a skill by hand.
> **GitHub MCP** — use it for GitHub operations rather than raw API calls.
> **Azure DevOps MCP** — use it for Azure DevOps operations.
> **Confluence MCP** — use it to read Confluence pages and spaces.
>
> **Execution:** Work the steps below in order via the slash commands in _Getting Started_. Write only what the step requires — no scaffolding, stubs, or TODO placeholders; complete the work or flag the blocker. Keep responses terse.

# Application Library Management System SDLC

A structured 12-step SDLC workflow for designing and building a greenfield application library management system, leveraging spec-driven development and integrating with Azure DevOps and Confluence for traceability and automation.

## Getting Started

Execute the SDLC workflow step by step using slash commands. Each command gives Claude a self-contained guide for that phase.

| Command | Step | Goal |
|---|---|---|
| `/conduct-stakeholder-discovery-workshop` | 1. Conduct Stakeholder Discovery Workshop | Engage with librarians, administrators, and IT stakeholders to understand the co |
| `/draft-system-design-specification` | 2. Draft System Design Specification | Create a detailed system design document outlining the architecture, microservic |
| `/define-user-stories-and-acceptance-criteria` | 3. Define User Stories and Acceptance Criteria | Break down the requirements into actionable user stories covering core modules s |
| `/create-architecture-decision-record` | 4. Create Architecture Decision Record | Document key architecture decisions, such as the use of microservices, database  |
| `/develop-api-specifications` | 5. Develop API Specifications | Define OpenAPI 3 |
| `/write-test-plan` | 6. Write Test Plan | Prepare a comprehensive test plan covering unit, integration, and end-to-end sce |
| `/implement-core-backend-services` | 7. Implement Core Backend Services | Develop the backend microservices for catalog management, member management, and |
| `/build-frontend-application` | 8. Build Frontend Application | Develop the React-based frontend application, implementing screens for catalog b |
| `/perform-unit-and-integration-testing` | 9. Perform Unit and Integration Testing | Execute unit and integration tests for both backend and frontend components, ens |
| `/conduct-user-acceptance-testing` | 10. Conduct User Acceptance Testing | Organize UAT sessions with librarians and administrators to validate that the sy |
| `/deploy-to-staging-environment` | 11. Deploy to Staging Environment | Deploy the application library management system to a staging environment that m |
| `/release-to-production-and-monitor` | 12. Release to Production and Monitor | Deploy the system to the production environment using blue-green or canary deplo |

> **Between steps:** run `/compact` to clear conversation history before starting the next step — prevents token buildup across long workflows.

## Integration Commands

Run these commands when you are ready — they are **not automatic**. Invoke them after MCP servers are connected and you have requirements to act on.

| Command | Action | What it does |
|---|---|---|
| `/create-board-items` | Create Azure work items | Creates an Epic + User Story for each workflow step in Azure DevOps via Azure DevOps MCP |
| `/create-board-items` | Create GitHub issues | Creates a GitHub issue for each workflow step (repo `divyavaniruttala/test-workflow-export`) via GitHub MCP |
| `/push-code` | Push code to Azure Repos | Creates a branch, pushes generated files, and opens a pull request via Azure DevOps MCP |
| `/read-confluence` | Read Confluence pages | Searches Confluence for relevant pages and loads them as context before running a step |

> **Tip:** Give the agent your requirements first (e.g. describe the feature), then run `/create-board-items` — it will parse your requirements and create properly titled Epics, Stories, and Tasks in the connected board.

## Project Context

**Industry:** microsoft dynamics 365

### Context Summary

The Demo project in the Microsoft Dynamics 365 industry is an ambitious initiative to deliver a cloud-native enterprise marketplace platform, purpose-built to streamline and automate vendor management processes for large organizations. The platform is designed to address the needs of project managers, business analysts, IT architects, and stakeholders responsible for vendor management and procurement, as well as software development vendors and solution providers with expertise in enterprise...

## Spec Generation

**Always invoke `/frontier-spec-generation-claude-code` when:**
- Writing requirements, user stories, architecture decisions, or design docs
- Creating feature specs, tasks, or test plans
- The user says "spec out X", "design Y", or "plan Z"

All spec artefacts must land in `.docs/` — never write them outside this
folder. See `.claude/skills/frontier-spec-generation-claude-code/SKILL.md`
for the full 8-phase SDLC guide and the complete `.docs/` folder structure.

## Context Loading

Before executing any command, agent, or skill — follow this three-stage
context loading protocol in order:

**Stage 1 — Read `.frontier/project-context.md`**  
Open `.frontier/project-context.md`. If it has meaningful content, use it as your
project summary and continue. If it is empty or missing, proceed to Stage 2.

**Stage 2 — Read `.frontier/docs/`**  
List all files under `.frontier/docs/`. Read every file whose name or path
is relevant to the current prompt, command, agent, or skill being executed.
You may read all files if the scope is broad or you are unsure what is
relevant — full context is always better than partial context. Use this
content as the project understanding for this session.

If `.frontier/docs/` exists but is empty, or if no files are relevant,
proceed to Stage 3.

**Stage 3 — Gather context from the user**  
No context files are available. Ask the user a focused set of brainstorming
questions to build enough project understanding before proceeding. Cover:
- What problem does this project solve and who are the users?
- What is the tech stack and architecture style?
- What are the hard constraints (compliance, performance, deadlines)?
- What existing systems or data must be integrated?
- What does success look like for this task?

Do not proceed with implementation until you have enough answers to act
with confidence.

## Agents
- **Staging Deployment Orchestrator** (`@staging-deployment-orchestrator`): 
- **BMad Developer Agent (Amelia)** (`@bmad-agent-dev`): 
- **Conduct User Acceptance Testing Agent** (`@conduct-user-acceptance-testing-agent`): Handles the 'Conduct User Acceptance Testing' step of the workflow
- **Plan Testing Strategy Agent** (`@plan-testing-strategy-agent`): Handles the 'Plan Testing Strategy' step of the workflow
- **BMad Analyst Agent (Mary)** (`@bmad-agent-analyst`): 
- **Conduct Integration Testing Agent** (`@conduct-integration-testing-agent`): Handles the 'Conduct Integration Testing' step of the workflow
- **Conduct Unit Testing Agent** (`@conduct-unit-testing-agent`): Handles the 'Conduct Unit Testing' step of the workflow
- **BMad Architect Agent (Winston)** (`@bmad-agent-architect`): 

## MCP Servers
- **GitHub** (`github`) — included in `.mcp.json` with placeholder credentials.
  Fill in `GITHUB_PERSONAL_ACCESS_TOKEN` in `.mcp.json` to activate native GitHub tools.
- **Azure DevOps** (`azure_devops`) — included in `.mcp.json` with placeholder credentials.
  Fill in `AZURE_DEVOPS_EXT_PAT` in `.mcp.json` to activate native ADO tools.
- **Confluence** (`confluence`) — included in `.mcp.json` with placeholder credentials.
  Fill in `ATLASSIAN_USER_EMAIL` and `ATLASSIAN_API_TOKEN` in `.mcp.json` to activate Confluence tools
  (generate a token at https://id.atlassian.com/manage-profile/security/api-tokens).

## Workflow Sequence

Execute these steps **in order**. Each step lists the agent to invoke and any skills available as slash commands.

### Step 1: Conduct Stakeholder Discovery Workshop
**Agent:** `@bmad-agent-analyst`  
**Skills:** `/requirements-gathering-skill`, `/user-persona-definition-skill`, `/stakeholder-interview-facilitation-skill`  

### Step 2: Draft System Design Specification
**Agent:** `@bmad-agent-architect`  
**Skills:** `/system-design-specification-skill`  

### Step 3: Define User Stories and Acceptance Criteria
**Agent:** `@bmad-agent-analyst`  
**Skills:** `/user-story-authoring-skill`, `/acceptance-criteria-authoring-skill`  

### Step 4: Create Architecture Decision Record
**Agent:** `@bmad-agent-architect`  
**Skills:** `/architecture-decision-documentation-skill`  

### Step 5: Develop API Specifications
**Agent:** `@bmad-agent-architect`  
**Skills:** `/api-specification-skill`, `/api-design-review-skill`  

### Step 6: Write Test Plan
**Agent:** `@plan-testing-strategy-agent`  
**Skills:** `/test-planning-skill`  

### Step 7: Implement Core Backend Services
**Agent:** `@bmad-agent-dev`  
**Skills:** `/api-contract-check-skill`  

### Step 8: Build Frontend Application
**Agent:** `@bmad-agent-dev`  
**Skills:** `/frontend-development-skill`  

### Step 9: Perform Unit and Integration Testing
**Agent:** `@conduct-unit-testing-agent`, `@conduct-integration-testing-agent`  
**Skills:** `/test-result-tracking-skill`, `/defect-triage-skill`  

### Step 10: Conduct User Acceptance Testing
**Agent:** `@conduct-user-acceptance-testing-agent`  
**Skills:** `/user-acceptance-testing-skill`  

### Step 11: Deploy to Staging Environment
**Agent:** `@staging-deployment-orchestrator`  
**Skills:** `/staging-deployment-skill`, `/smoke-testing-skill`  

### Step 12: Release to Production and Monitor
**Agent:** `@bmad-agent-dev`  
**Skills:** `/production-monitoring-and-alerting-skill`  

## Tech Stack

- React + Vite (Frontend)

## Development Commands

### Frontend
```bash
npm install
npm run dev
npm run lint
npm test
npm run build
```


## Project Knowledge Base

Auto-captured insights from previous AI development sessions. Read before starting work — these reflect real lessons from this project.



## Spec-Driven Development

This workflow enforces **spec-driven development**. Before implementing any step, you MUST produce the spec/design document for that step first.

**The rule:**
1. Read the step description and `artifact_name` to understand what must be produced.
2. Write or generate the **spec document** (requirements, design, API contract, ADR, or technical spec) as the first output of the step.
3. Only after the spec is written — implement, build, or configure.
4. Use the `exit_gate` condition to verify the step is complete before moving on.

**Why:** Specs catch design mistakes before they become code mistakes. A 10-minute spec prevents a 10-hour rewrite.

Every step in this workflow has an `artifact_name` (what to produce) and an `exit_gate` (how to verify it is done). Follow them.
