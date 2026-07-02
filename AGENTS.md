# Third-Party API Integration Workflow

A structured 9-step workflow for integrating a third-party API into the Demo project, covering contract review, mock server setup, typed client wrapper implementation, robust error handling, retry and circuit-breaker logic, end-to-end testing, secrets management, API usage documentation, and production enablement gated by monitoring alerts.

## BMad Architect Agent (Winston)
System architect and technical design leader. Use when the user asks to talk to Winston or requests the architect.

## Implement Coding Conventions Agent
Handles the 'Implement Coding Conventions' step of the workflow

## Conduct Integration Testing Agent
Handles the 'Conduct Integration Testing' step of the workflow

## BMad Developer Agent (Amelia)
Senior software engineer for story execution and code implementation. Use when the user asks to talk to Amelia or requests the developer agent.

## Mock Server Orchestrator
Oversee the mock server setup process, ensure all endpoints are covered, responses match the spec, and document the setup for developer use.

## Backend Developer
Implement assigned backend stories to the team's standards: write service code + unit tests,

## Production Rollout Gatekeeper
Ensure all monitoring and alerting prerequisites are met before authorizing production rollout.

## Error Handling and Retry Specification
Step-by-step procedure for documenting robust error handling and retry logic for API integrations.

## Resilience Pattern Implementation
Step-by-step procedure for integrating, configuring, and validating retry and circuit-breaker logic in API client wrappers.

## API Usage Documentation Authoring
Draft, review, and commit API usage documentation and examples alongside integration code.

## Typed Client Wrapper Implementation
Step-by-step procedure for implementing a typed client wrapper, mapping payloads, validating inputs, and ensuring maintainability.

## Monitoring Alert Configuration
Step-by-step playbook for setting up, validating, and documenting production monitoring and alerting for new integrations.

## End-to-End Integration Testing
Step-by-step procedure for comprehensive E2E integration testing, including tagging and traceability.

## API Contract Review
Step-by-step methodology for reviewing API contracts and documenting integration requirements.

## Mock Server Setup
Step-by-step procedure for setting up a mock server covering all endpoints and response types in the API spec, ensuring local accessibility and contract fidelity.

## Secrets Management Setup
Step-by-step playbook for securely managing API keys and credentials, including rotation policy and codebase validation.



## Guidelines

Project-wide rules. Apply to all work in this repository.

### Secrets Via Secretsport

# Secrets Via Secretsport

Team norm / standard (`secrets-via-secretsport`) injected as context to the relevant roles.

## Project Context Adaptations

### Microsoft Dynamics 365 Integration Considerations

- When integrating third-party APIs within the Microsoft Dynamics 365 environment, ensure all API keys and credentials are injected via the `secrets-via-secretsport` standard, avoiding any hardcoded secrets in code or configuration files.
- Use platform-approved secrets vaults or environment variables to manage sensitive information for the Demo project.

### Greenfield Project Compliance

- As this is a greenfield project, establish and document a secrets rotation policy from the outset to comply with organizational and industry standards.
- Ensure secrets management processes are included in end-to-end testing and production enablement steps, with monitoring alerts configured for any unauthorized access attempts or secrets mismanagement.

### Workflow Alignment

- This approach supports Step 7 ("Implement Secrets Management for API Keys") of the structured API integration workflow, ensuring robust, compliant handling of secrets as part of the Demo environment setup.

### Security Baseline

# Security Baseline

Team norm / standard (`security-baseline`) injected as context to the relevant roles.

## Project Context Adaptations

### Error Handling and Retry Security Guidelines

- When integrating third-party APIs within Microsoft Dynamics 365 projects, ensure all error handling and retry logic adheres to security best practices:
  - Do not log sensitive information from API error responses (e.g., API keys, tokens, or PII).
  - Implement exponential backoff for retries to prevent accidental denial-of-service against the third-party API.
  - Use secure storage for secrets and credentials involved in error handling (e.g., do not embed secrets in code or logs).
  - Ensure that error messages exposed to end users do not leak internal implementation details or stack traces.

### Documentation and Technical Specification

- Explicitly document all error handling and retry rules in the technical specification as part of the integration workflow.
- Include failure mode analysis to support operational resilience, referencing the security baseline for guidance on secure error reporting and recovery strategies.

### Testing Coverage

# Testing Coverage

Team norm / standard (`testing-coverage`) injected as context to the relevant roles.

## Project Context Adaptations

### Testing Coverage Adaptations for Typed Client Wrapper

- Ensure comprehensive test coverage for the typed client wrapper, with a focus on:
  - Verifying that all third-party API request and response payloads are correctly mapped to Demo’s canonical types.
  - Testing input validation logic to confirm that invalid or malformed data is properly handled.
  - Isolating integration logic in tests to maintain clear separation from other application components.
- Include both unit and integration tests:
  - Unit tests should cover all methods in the client wrapper, including edge cases and error conditions.
  - Integration tests should simulate interactions with the mock server to validate end-to-end request/response flows.
- Track and report coverage metrics for the client wrapper to ensure maintainability and facilitate future enhancements.



## Where to write generated artefacts (output layout)

All spec/doc artefacts MUST be written to these paths (replace `{feature}` with a kebab-case slug of the feature):

- **requirements** → `specs/{feature}/requirements.md`
- **user_stories** → `specs/{feature}/user-stories.md`
- **design** → `specs/{feature}/design.md`
- **tasks** → `specs/{feature}/tasks.md`
- **test_plan** → `specs/{feature}/test-plan.md`
- **architecture** → `docs/architecture/`
- **adr** → `docs/architecture/decisions/adr-{nnn}.md`
- **operations** → `docs/operations/`
