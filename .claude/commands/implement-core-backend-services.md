---
description: "Step 7 — Implement Core Backend Services: Develop the backend microservices for catalog management, member management, and lending workflows using the chosen technology stack. Push code to…"
---

**Objective** — Implement the core backend microservices for catalog management, member management, and lending workflows, ensuring all code aligns with approved API specifications and architecture decisions, and push all work to Azure DevOps for traceability and automation.

**Sub-tasks:**
1. Review the latest API specifications and architecture decision records for catalog, member, and lending services.
2. Set up the backend project structure for each microservice using the chosen technology stack (e.g., Node.js, Java/Spring Boot).
3. Implement core business logic, data models, and service endpoints for each microservice, strictly adhering to the API contracts.
4. Write initial unit tests for all implemented endpoints and business logic, ensuring coverage for both happy-path and edge cases.
5. Run all unit tests locally and resolve any failures.
6. Conduct an API contract check to verify that implementations match the specifications.
7. Commit and push all code, including tests, to the designated Azure DevOps repository/branch.
8. Document any deviations or technical decisions in the codebase and update Confluence if required.

**Tools & Techniques:**
- Use Azure DevOps for source control and code pushes.
- Follow spec-driven development practices and API contract validation tools.
- Use the appropriate backend framework CLI and testing libraries.

**Output:**
- All backend microservice code and unit tests committed to the Azure DevOps repository (no separate artifact; codebase is the output).

**Definition of Done:**
- All core backend services are implemented, committed, and pushed to Azure DevOps.
- All initial unit tests pass successfully.
- Implementation is verified against API specifications and architecture decisions.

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

- Core backend services are implemented, committed, and pass initial unit tests.

## Next Step

When done, run `/build-frontend-application` to proceed to Step 8: Build Frontend Application.
