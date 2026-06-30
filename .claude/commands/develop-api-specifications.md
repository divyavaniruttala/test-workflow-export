---
description: "Step 5 — Develop API Specifications: Define OpenAPI 3.1 specifications for each core service (e.g., catalog, members, lending, notifications), detailing endpoints, request/response…"
---

1. **Objective** — Develop complete, reviewed OpenAPI 3.1 specifications for each core service in the library management system, ensuring all endpoints, schemas, and error handling are defined, and link these artifacts to Azure DevOps work items for traceability.

2. **Sub-tasks** —
   1. Identify all core services (e.g., catalog, members, lending, notifications) requiring API specifications.
   2. For each service, draft an OpenAPI 3.1 specification detailing endpoints, request/response schemas, authentication, and error handling standards.
   3. Review each API specification for completeness, consistency, and alignment with system requirements and best practices.
   4. Store the finalized API specifications in `specs/library-management/design.md` within the project repository.
   5. Use Azure DevOps to create or update work items for each service, attaching or linking the relevant API spec section.
   6. Add references to the API specs in Confluence design documentation for cross-team visibility.
   7. Confirm all development tasks reference the correct API spec sections.

3. **Tools & Techniques** — Use OpenAPI 3.1 standard, YAML/JSON editors, Azure DevOps MCP integration for work item management, Confluence MCP integration for documentation linking, and the API specification and API design review skills.

4. **Output** — The consolidated API specifications document saved as `specs/library-management/design.md`, with links in Azure DevOps work items and Confluence pages.

5. **Definition of Done** — All API specifications are complete, reviewed, stored in the designated artifact, and referenced by all relevant development tasks in Azure DevOps, with traceability established in Confluence.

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

- API specifications are complete, reviewed, and referenced by development tasks.

## Next Step

When done, run `/write-test-plan` to proceed to Step 6: Write Test Plan.
