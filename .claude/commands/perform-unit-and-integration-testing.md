---
description: "Step 9 — Perform Unit and Integration Testing: Execute unit and integration tests for both backend and frontend components, ensuring coverage of all core features and edge cases. Track test…"
---

Objective: Execute comprehensive unit and integration tests for backend and frontend components of the library management system, ensuring all core features and edge cases are validated. Track results and defects in Azure DevOps for traceability and quality assurance.

Sub-tasks:
1. Identify all test cases for backend and frontend modules, ensuring coverage of critical features and edge scenarios.
2. Execute unit tests for backend services (e.g., API endpoints, business logic, data access) and frontend components (UI, state management).
3. Run integration tests to validate interactions between services, modules, and external dependencies.
4. Collect and review test results, noting any failures or unexpected behaviors.
5. Log all test outcomes in Azure DevOps, associating results with relevant work items and updating the test plan as needed.
6. For failed tests or defects, triage issues: assign severity, link to affected features, and create/update Azure DevOps work items for remediation.
7. Coordinate with development teams to ensure defects are prioritized and addressed promptly.
8. Re-run tests as necessary after fixes to confirm resolution.

Tools & Techniques: Use automated test frameworks (e.g., Jest, Mocha, JUnit, Selenium) for execution; leverage Azure DevOps MCP tools for result tracking, work item updates, and test plan management.

Output: Test results and defect records stored in Azure DevOps, linked to the current iteration and relevant work items.

Definition of Done: All critical tests pass, defects are logged and triaged in Azure DevOps, and the test plan reflects the current status of all features and issues.

## Spec Generation

Before writing any requirements, user stories, architecture, design docs,
tasks, or test plans for this step — invoke the Frontier Spec Generation skill:

```
/frontier-spec-generation-claude-code [topic or feature name]
```

This skill drives the full 8-phase SDLC lifecycle and writes all output
into `specs/` (per-feature) and `docs/` (cross-cutting) so it is IDE-neutral and git-tracked. Do not write spec
artefacts manually outside `specs/` (per-feature) and `docs/` (cross-cutting).

## Exit Gate

Verify before running the next command:

- All critical tests pass and defects are triaged in Azure DevOps.

## Next Step

When done, run `/conduct-user-acceptance-testing` to proceed to Step 10: Conduct User Acceptance Testing.
