---
description: "Step 11 — Deploy to Staging Environment: Deploy the application library management system to a staging environment that mirrors production, using automated CI/CD pipelines in Azure DevOps.…"
---

**Objective:**
Deploy the application library management system to a staging environment that mirrors production, using Azure DevOps CI/CD pipelines, and validate the deployment by running smoke tests to ensure the environment is ready for further validation.

**Sub-tasks:**
1. Trigger the Azure DevOps CI/CD pipeline for the staging environment deployment, ensuring the latest build artifacts are used.
2. Monitor the deployment process in Azure DevOps, capturing logs and status updates for traceability.
3. Upon successful deployment, automatically initiate smoke tests covering core application functionality (e.g., API health, UI load, database connectivity).
4. Collect and analyze smoke test results, identifying any failures or critical issues.
5. If all smoke tests pass, mark the deployment as successful and notify the team via Azure DevOps.
6. If any smoke test fails, halt further progression, log the failure, and trigger rollback or remediation steps as per pipeline configuration.

**Tools & Techniques:**
- Use Azure DevOps MCP integration for pipeline orchestration, deployment monitoring, and artifact management.
- Leverage automated smoke test scripts integrated into the CI/CD pipeline.
- Follow best practices for deployment validation and rollback handling.

**Output:**
- Deployment logs and smoke test results, accessible in Azure DevOps under the staging pipeline run.

**Definition of Done:**
- The staging deployment completes successfully and all smoke tests pass, with results and logs available in Azure DevOps. The step is not complete if any smoke test fails or the deployment is not successful.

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

- Staging deployment is successful and smoke tests pass.

## Next Step

When done, run `/release-to-production-and-monitor` to proceed to Step 12: Release to Production and Monitor.
