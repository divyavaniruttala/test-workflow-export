---
description: "Step 3 — Define User Stories and Acceptance Criteria: Break down the requirements into actionable user stories covering core modules such as book cataloging, member management, lending workflows, and…"
---

1. **Objective** — Break down high-level requirements for the library management system into actionable user stories, each with clear acceptance criteria, covering all major modules (book cataloging, member management, lending workflows, reporting). Ensure traceability and implementation readiness by documenting these in both a versioned spec artifact and Azure DevOps.

2. **Sub-tasks** —
   1. Review the requirements documentation and identify all major features and modules.
   2. Decompose each feature into granular user stories, ensuring coverage of all core workflows and edge cases.
   3. For each user story, author precise acceptance criteria using the Given/When/Then format.
   4. Prioritize and group user stories by module and implementation sequence.
   5. Document all user stories and acceptance criteria in `specs/library-management/user-stories.md`.
   6. Create corresponding work items in Azure DevOps for each user story, ensuring acceptance criteria are included in the work item description or acceptance criteria field.
   7. Link user stories to parent requirements or epics for traceability.
   8. Cross-reference the user stories artifact in Confluence for stakeholder visibility.
   9. Validate that all major features are represented and that acceptance criteria are complete and unambiguous.

3. **Tools & Techniques** — Use the 'user story authoring' and 'acceptance criteria authoring' skills. Leverage Azure DevOps MCP integration to create and update work items. Use Confluence MCP integration to cross-reference or link documentation. Apply best practices for requirements decomposition and traceability.

4. **Output** — The finalized user stories and acceptance criteria saved in `specs/library-management/user-stories.md`, with all stories tracked as work items in Azure DevOps and cross-referenced in Confluence.

5. **Definition of Done** — All major features have user stories with clear acceptance criteria, each documented in Azure DevOps and linked for traceability. The artifact is complete, versioned, and accessible to all stakeholders.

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

- All major features have user stories with acceptance criteria documented in Azure DevOps.

## Next Step

When done, run `/create-architecture-decision-record` to proceed to Step 4: Create Architecture Decision Record.
