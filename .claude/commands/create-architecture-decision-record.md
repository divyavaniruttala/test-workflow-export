---
description: "Step 4 — Create Architecture Decision Record: Document key architecture decisions, such as the use of microservices, database selection, and authentication mechanisms, in an ADR following the…"
---

**Objective** — Document and formalize all key architecture decisions for the library management system, ensuring traceability and governance for future reference and compliance.

1. **Sub-tasks**
   1. Review project requirements, constraints, and technology stack options.
   2. Identify and evaluate critical architecture decisions (e.g., microservices vs. monolith, database selection, authentication mechanisms).
   3. For each decision, document the context, considered alternatives, rationale, and consequences using the project’s ADR template.
   4. Save the completed ADR as `docs/architecture/decisions/adr-001.md` in the repository.
   5. Push the ADR file to the Azure DevOps repository for version control and traceability.
   6. Link or reference the ADR in Confluence under the architecture decisions section for visibility to all stakeholders.
   7. Notify the architecture review board and coordinate review/sign-off.
   8. Update the ADR with any feedback or required amendments until approval is granted.

2. **Tools & Techniques**
   - Use the official ADR markdown template.
   - Leverage Azure DevOps for file management and versioning.
   - Use Confluence for documentation linkage and stakeholder visibility.
   - Apply best practices in architecture decision documentation.

3. **Output**
   - Artifact: `docs/architecture/decisions/adr-001.md` (Markdown format)
   - Location: Project repository and linked in Confluence.

4. **Definition of Done**
   - All key architecture decisions are clearly documented in the ADR, the file is present in the correct directory, linked in Confluence, and the architecture review board has signed off.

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

- Architecture decisions are documented and signed off by the architecture review board.

## Next Step

When done, run `/develop-api-specifications` to proceed to Step 5: Develop API Specifications.
