---
name: create-board-items
description: >
  Create work items (Epics, User Stories, Tasks) in connected project
  management boards based on the requirements you provide.
---

# Create Board Items

> **User-triggered**: Run `/create-board-items` when you have requirements ready.
> Describe what needs to be built — the agent will parse your requirements and
> create properly structured work items in the connected board(s).

## How to use

Describe the feature or requirements you want to track. Example:

```
/create-board-items
Build a user authentication flow with login, registration, and password reset.
```

The agent will:
1. Parse your requirements into Epics, User Stories, and Tasks.
2. Create all items in the connected board(s) using MCP tools.
3. Return a summary table of all created item IDs.

## Connected boards

### Azure DevOps

Use the **Azure DevOps MCP** tool `create_work_item`:
- Create one **Epic** work item for the overall feature
- For each user story, call `create_work_item` with type=`User Story`, parent=Epic ID
- For each task, call `create_work_item` with type=`Task`, parent=Story ID

### GitHub Issues (repo `divyavaniruttala/test-workflow-export`)

Use the **GitHub MCP** tool `create_issue`:
- Create one issue per user story with a clear title and description
- Apply labels: `epic`, `user-story`, `task` as appropriate

