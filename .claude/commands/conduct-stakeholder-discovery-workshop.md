---
description: "Step 1 — Conduct Stakeholder Discovery Workshop: Engage with librarians, administrators, and IT stakeholders to understand the core needs, pain points, and workflows for the application library…"
---

1. **Objective** — The goal of this step is to engage with all relevant stakeholders (librarians, administrators, IT staff) to elicit and document the core needs, workflows, pain points, and compliance requirements for the greenfield application library management system, ensuring traceability and alignment by capturing all findings in Confluence.

2. **Sub-tasks** —
   1. Identify and invite key stakeholders (librarians, administrators, IT representatives) for the discovery workshop.
   2. Facilitate structured interviews and group discussions to uncover:
      - Core user workflows (e.g., book lending, returns, cataloging)
      - Pain points with current processes
      - High-level goals for the new system
      - Regulatory or compliance requirements
      - Distinct user personas and their needs
   3. Synthesize findings into clear, categorized notes.
   4. Define and document key user personas and their primary goals.
   5. Summarize compliance and governance requirements.
   6. Draft a high-level requirements summary.
   7. Save all documentation to `specs/library-management/requirements.md` in Confluence, ensuring proper formatting and traceability.
   8. Share the Confluence page with all stakeholders for review and feedback.
   9. Incorporate feedback and finalize the document.

3. **Tools & Techniques** — Use stakeholder interview facilitation, requirements gathering, and user persona definition methodologies. Leverage the Confluence MCP integration to create and update the requirements documentation.

4. **Output** — The finalized requirements document, including user personas, goals, workflows, and compliance needs, saved as `specs/library-management/requirements.md` in Confluence.

5. **Definition of Done** — The step is complete when stakeholder needs and high-level requirements are documented, reviewed, and approved in Confluence, with traceable feedback incorporated.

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

- Stakeholder needs and high-level requirements are documented and reviewed in Confluence.

## Next Step

When done, run `/draft-system-design-specification` to proceed to Step 2: Draft System Design Specification.
