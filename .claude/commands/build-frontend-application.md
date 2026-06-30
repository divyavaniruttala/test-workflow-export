---
description: "Step 8 — Build Frontend Application: Develop the React-based frontend application, implementing screens for catalog browsing, member management, lending operations, and administrative…"
---

Objective: Build the React-based frontend application for the library management system, ensuring all required screens are implemented, integrated with backend APIs, and code is committed to Azure DevOps for traceability and collaboration.

Sub-tasks:
1. Review the frontend technical specification, wireframes, and API contracts to confirm requirements and UI flows.
2. Set up the React project structure, including routing, state management, and shared components.
3. Implement catalog browsing screens, member management interfaces, lending operations workflows, and administrative dashboards as per the specification.
4. Integrate each screen with the corresponding backend APIs, handling authentication, data fetching, error states, and loading indicators.
5. Conduct local testing to verify UI behavior, API connectivity, and feature completeness for each module.
6. Commit code changes incrementally to the Azure DevOps frontend repository, following branch and commit message conventions.
7. Push all feature branches to Azure DevOps and ensure traceability by linking commits to relevant work items if required.
8. Notify the team (via Azure DevOps or other agreed channel) when the frontend is feature-complete and ready for review.

Tools & Techniques: Use React (with hooks and context or Redux), Axios or Fetch for API calls, Azure DevOps CLI or web UI for code commits and pushes, and follow established frontend development and integration best practices.

Output: The complete, feature-rich frontend codebase, pushed to the Azure DevOps repository under the appropriate branch(es).

Definition of Done: The frontend application implements all specified screens and workflows, is fully integrated with backend APIs, passes local tests, and all code is committed and pushed to Azure DevOps. The application is ready for integration testing and meets the feature-complete criteria.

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

- Frontend application is feature-complete and integrated with backend APIs.

## Next Step

When done, run `/perform-unit-and-integration-testing` to proceed to Step 9: Perform Unit and Integration Testing.
