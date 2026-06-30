---
description: "Step 12 — Release to Production and Monitor: Deploy the system to the production environment using blue-green or canary deployment strategies via Azure DevOps. Monitor system health, error…"
---

1. **Objective** — Deploy the application library management system to the production environment using a safe, automated strategy (blue-green or canary) via Azure DevOps, and establish robust monitoring and alerting to ensure SLA compliance.

2. **Sub-tasks** —
   1. Confirm production readiness by reviewing pre-launch validation results and stakeholder sign-off.
   2. Choose and configure the deployment strategy (blue-green or canary) based on risk profile and traffic patterns.
   3. Initiate production deployment using Azure DevOps pipelines, ensuring zero-downtime cutover.
   4. Monitor deployment logs and system health metrics (CPU, memory, latency, error rates) in real-time during rollout.
   5. Track user activity and validate that core workflows are functioning as expected post-deployment.
   6. Set up automated alerting for critical issues (e.g., high error rates, service downtime, SLA breaches) using Azure DevOps monitoring integrations.
   7. If anomalies or failures are detected, coordinate rollback or mitigation actions per the defined playbook.
   8. Document deployment outcomes and monitoring status in Azure DevOps and Confluence for traceability.

3. **Tools & Techniques** — Use Azure DevOps for deployment orchestration, log aggregation, and alerting. Apply blue-green or canary deployment methodologies. Leverage built-in or integrated monitoring dashboards. Document results in Confluence.

4. **Output** — Production deployment logs and monitoring status, stored in Azure DevOps and referenced in Confluence.

5. **Definition of Done** — The system is live in production, actively monitored, alerting is operational, and all SLA targets are met. Deployment and monitoring status are documented for audit and traceability.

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

- Production deployment is live, monitored, and meets SLA targets.

## Next Step

This is the final step. The workflow is complete.
