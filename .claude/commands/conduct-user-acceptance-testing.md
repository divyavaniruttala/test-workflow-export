---
description: "Step 10 — Conduct User Acceptance Testing: Organize UAT sessions with librarians and administrators to validate that the system meets documented requirements and user stories. Capture…"
---

1. **Objective** — Facilitate and execute User Acceptance Testing (UAT) with librarians and administrators to validate that the application library management system meets all documented requirements and user stories, ensuring stakeholder sign-off and resolution of critical issues.

2. **Sub-tasks:**
   1. Schedule UAT sessions with identified librarians and administrators, ensuring all relevant user stories and acceptance criteria are covered.
   2. Prepare and distribute UAT test scripts and scenarios based on the documented requirements and user stories in Confluence.
   3. Guide participants through the UAT process, observing and recording their feedback, issues, and acceptance results in real time.
   4. Log all identified issues, defects, or enhancement requests directly into Azure DevOps as work items, tagging them appropriately (e.g., 'UAT', 'Critical', 'Enhancement').
   5. Track the resolution of all critical issues, coordinating with development teams as needed to ensure timely fixes.
   6. Update Confluence with a summary of UAT results, including stakeholder feedback and sign-off status.
   7. Obtain formal sign-off from all key stakeholders once all critical issues are resolved.

3. **Tools & Techniques:**
   - Use Azure DevOps MCP integration for issue logging and tracking.
   - Use Confluence MCP integration to reference requirements and update UAT documentation.
   - Apply structured user acceptance testing methodology and stakeholder engagement best practices.

4. **Output:**
   - All UAT results, feedback, and issues are logged in Azure DevOps as work items.
   - UAT summary and sign-off status are documented in Confluence.

5. **Definition of Done:**
   - UAT is complete when all sessions are conducted, stakeholder sign-off is obtained, and all critical issues are resolved and closed in Azure DevOps.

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

- UAT is completed with stakeholder sign-off and all critical issues resolved.

## Next Step

When done, run `/deploy-to-staging-environment` to proceed to Step 11: Deploy to Staging Environment.
