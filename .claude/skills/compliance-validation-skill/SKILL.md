---
name: "compliance-validation-skill"
description: "Step-by-step compliance validation for new features in production."
user-invocable: true
---

1. Retrieve the developer profile and compliance checklist for the target onboarding workflow (e.g., Azure tenant setup, Databricks workspace initialization, Snowflake account provisioning).
2. Confirm that GDPR, SOC 2 Type II, and ISO 27001 prerequisites are met for the deployment, referencing Sonata's FLAT multi-tenant architecture and Frontier Shield Responsible AI controls. For Banking & Financial Services clients, check for RBI/FCA overlays.
3. Validate that all agent skills, workflows, and context stores are independently deployable, loosely coupled, and observable via the central telemetry pipeline. Ensure that retrieval-augmented generation patterns and event-driven microservices comply with platform standards.
4. Document validation results in the compliance validation status output, including any gaps or required remediations. Example: "Azure tenant onboarding for customer X: GDPR/SOC2/ISO controls satisfied, RBI overlay required for BFS sector."
6. Archive the compliance validation status in the platform's audit logging system for traceability.

Target: $ARGUMENTS

## Project Context Adaptations

- When applying compliance validation within the MartSarathi Demo project's Story-to-Production Feature Delivery Workflow, ensure that compliance checks are revisited during the "Monitor Post-Launch, Remove Flag, and Close Story" step. This includes:
  - Verifying that no new compliance issues or regressions have emerged in live data after deployment.
  - Confirming that compliance validation status is up-to-date before removing the feature flag and closing the story in GitHub.
  - Documenting post-launch compliance validation outcomes as part of the formal story closure process to align with MartSarathi’s enterprise SDLC and responsible AI mandates.

## Project Context Adaptations

- For the Online Food Ordering App End-to-End SDLC Workflow, integrate compliance validation into the "Test, Review, and Validate Security, Responsiveness, and Compliance" step as follows:
  - Ensure that compliance validation explicitly covers privacy regulations relevant to user data handled by the app (e.g., GDPR for customer information, payment data protection).
  - During testing, validate that the review and rating system adheres to data privacy controls, preventing exposure of personally identifiable information (PII) in user-generated content.
  - Confirm that compliance checks are documented in Azure DevOps test management, with traceability to code review outcomes and enforcement of remediation actions for any compliance gaps.
  - Require that compliance validation results are included in the acceptance criteria for feature completion, ensuring that all business and engineering objectives related to regulatory compliance are met before release.
  - Archive compliance validation evidence in the project’s audit logs to support future audits and demonstrate adherence to privacy and security standards.

## Knowledge Resources

### React Frontend Patterns

- **React Component Architecture Standard** — `.frontier/knowledge-base/knowledge-packs/React-Frontend-Patterns/React-Component-Architecture-Standard.md`
- **State Management Patterns** — `.frontier/knowledge-base/knowledge-packs/React-Frontend-Patterns/State-Management-Patterns.md`
- **React Performance Optimisation Guide** — `.frontier/knowledge-base/knowledge-packs/React-Frontend-Patterns/React-Performance-Optimisation-Guide.md`

### Standalone Knowledge Assets

- **REST API Design Guidelines** — `.frontier/knowledge-base/standalone/REST-API-Design-Guidelines.md`



## Integration Actions (MANDATORY)

Only the capabilities listed below are enabled on connected integrations. Call the specified MCP tool for each artifact this skill produces — do not leave it only in a local file:

- **Azure DevOps** (`create_work_item`) — for every work item, task, user story, or epic this skill produces, call `create_work_item` via the Azure DevOps MCP. Set `work_item_type` to User Story / Task / Epic / Bug.
- **Azure DevOps** (`create_iteration`, `list_iterations`) — use these when organising work into sprints/iterations.
- **Azure DevOps** (`create_pull_request`) — when pushing code changes, call `create_pull_request` via the Azure DevOps MCP.
