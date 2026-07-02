---
inclusion: always
---

# Third-Party API Integration Workflow

A structured 9-step workflow for integrating a third-party API into the Demo project, covering contract review, mock server setup, typed client wrapper implementation, robust error handling, retry and circuit-breaker logic, end-to-end testing, secrets management, API usage documentation, and production enablement gated by monitoring alerts.

## Tech Stack
<!-- Fill in your languages, frameworks and key tools with version numbers -->
- Language: 
- Framework: 
- Database: 
- Key tools: 

## Workflow Overview
1. **Review API Contract and Authentication Model** — Analyze the third-party API contract and authentication model, capturing all endpoints, request/response schemas, and security mechanisms in a written integration specification. Ensure alignment with Demo’s authentication and RBAC requirements, and document integration boundaries and compliance considerations. → `specs/third-party-api-integration/requirements.md`
2. **Set Up Mock Server for Local Development** — Implement a mock server that simulates the third-party API contract, enabling Demo developers to test integration flows locally without real credentials. The mock server should cover all endpoints and response types defined in the integration spec, supporting rapid iteration and contract validation. → `specs/third-party-api-integration/design.md`
3. **Implement Typed Client Wrapper** — Develop a typed client wrapper for the third-party API, mapping all request and response payloads to Demo’s canonical types. Ensure strong typing, input validation, and clear separation of integration logic, facilitating maintainability and future enhancements. → `specs/third-party-api-integration/tasks.md`
4. **Document Error Handling and Retry Rules** — Define explicit error handling strategies for rate limits, timeouts, and error responses from the third-party API, documenting retry logic and failure modes. Capture these rules in a technical specification to guide robust client implementation and operational resilience. → `specs/third-party-api-integration/test-plan.md`
5. **Implement Retry and Circuit-Breaker Logic** — Develop and integrate retry and circuit-breaker logic into the client wrapper, covering all failure modes identified in the error handling specification. Ensure that the implementation gracefully handles transient errors, rate limits, and service outages, with configurable thresholds and backoff strategies. → `specs/third-party-api-integration/user-stories.md`
6. **Run End-to-End Integration Tests Against Sandbox** — Execute comprehensive end-to-end integration tests against the third-party API’s sandbox environment, covering all supported flows and error scenarios. Tag test cases to this integration and ensure coverage of both happy-path and edge-case behaviors. → `specs/third-party-api-integration/test-plan.md`
7. **Implement Secrets Management for API Keys** — Configure secure secrets management for API keys and credentials in the Demo environment, ensuring no hardcoded values in code or configuration. Use platform-approved vaults or environment variables, and document the secrets rotation policy for compliance. → `specs/third-party-api-integration/design.md`
8. **Commit API Usage Documentation and Examples** — Write and commit comprehensive API usage documentation and code examples alongside the integration code, detailing request/response formats, authentication flows, error handling, and typical usage patterns. Ensure documentation is accessible to all Demo developers and stakeholders. → `specs/third-party-api-integration/requirements.md`
9. **Enable Production Rollout with Monitoring Alerts** — Configure and activate monitoring alerts for the third-party API integration in the Demo production environment, covering error rates, latency, and availability. Production enablement is gated on live alerts and dashboards, ensuring operational visibility before rollout. → `docs/architecture/decisions/adr-001.md`

## General Guidelines
- Complete each step in sequence; do not skip ahead
- Produce only the deliverable specified for the current step
- Verify all exit criteria are met before marking a step complete
- Surface blockers and ambiguities immediately rather than making assumptions
- Follow spec-driven development: write the spec before implementing

## Conventions
- Follow the naming and formatting conventions established in the project
- Keep all output concise, structured, and ready for immediate use
- Document key decisions and rationale inline
- All spec and design documents go into the designated docs directory

## Key Deliverables
- **Review API Contract and Authentication Model**: `specs/third-party-api-integration/requirements.md`
- **Set Up Mock Server for Local Development**: `specs/third-party-api-integration/design.md`
- **Implement Typed Client Wrapper**: `specs/third-party-api-integration/tasks.md`
- **Document Error Handling and Retry Rules**: `specs/third-party-api-integration/test-plan.md`
- **Implement Retry and Circuit-Breaker Logic**: `specs/third-party-api-integration/user-stories.md`
- **Run End-to-End Integration Tests Against Sandbox**: `specs/third-party-api-integration/test-plan.md`
- **Implement Secrets Management for API Keys**: `specs/third-party-api-integration/design.md`
- **Commit API Usage Documentation and Examples**: `specs/third-party-api-integration/requirements.md`
- **Enable Production Rollout with Monitoring Alerts**: `docs/architecture/decisions/adr-001.md`

## Project Context
Read `.frontier/project-context.md` — the governing context for all agents on this project. It contains resolved platform, customer, and project-level context (business objectives, architecture principles, engineering standards, AI governance, and more).
Private project documents are in `.frontier/docs/` (gitignored).

## Project Knowledge Base
Knowledge pack assets are shipped under `.frontier/knowledge-base/`.
Each agent and skill file contains a `## Knowledge Resources` section listing the relevant assets — read only the files that match your current task.

## Security
- NEVER commit secrets, API keys, tokens, or credentials to the repository
- NEVER disable authentication, authorisation checks, or security middleware
- NEVER trust user-supplied input without validation and sanitisation
- NEVER store passwords in plain text — always use a proper hashing library
- NEVER expose internal stack traces or system paths in API responses
