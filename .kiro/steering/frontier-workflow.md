---
inclusion: always
---

# Workflow: Third-Party API Integration Workflow

A structured 9-step workflow for integrating a third-party API into the Demo project, covering contract review, mock server setup, typed client wrapper implementation, robust error handling, retry and circuit-breaker logic, end-to-end testing, secrets management, API usage documentation, and production enablement gated by monitoring alerts.

Execute the steps below **in order**. Each step lists the agent to invoke and any skills available as slash commands. Do not advance to the next step until the current step's expected outputs are produced.

## Step 1: Review API Contract and Authentication Model

Analyze the third-party API contract and authentication model, capturing all endpoints, request/response schemas, and security mechanisms in a written integration specification. Ensure alignment with Demo’s authentication and RBAC requirements, and document integration boundaries and compliance considerations.

**Agent:** `@bmad-agent-architect`

**Skills:** `/api-contract-review-skill`

## Step 2: Set Up Mock Server for Local Development

Implement a mock server that simulates the third-party API contract, enabling Demo developers to test integration flows locally without real credentials. The mock server should cover all endpoints and response types defined in the integration spec, supporting rapid iteration and contract validation.

**Agent:** `@mock-server-orchestrator`

**Skills:** `/mock-server-setup-skill`

## Step 3: Implement Typed Client Wrapper

Develop a typed client wrapper for the third-party API, mapping all request and response payloads to Demo’s canonical types. Ensure strong typing, input validation, and clear separation of integration logic, facilitating maintainability and future enhancements.

**Agent:** `@backend-developer`, `@implement-coding-conventions-agent`

**Skills:** `/typed-client-wrapper-skill`

## Step 4: Document Error Handling and Retry Rules

Define explicit error handling strategies for rate limits, timeouts, and error responses from the third-party API, documenting retry logic and failure modes. Capture these rules in a technical specification to guide robust client implementation and operational resilience.

**Agent:** `@bmad-agent-architect`

**Skills:** `/error-handling-and-retry-specification-skill`

## Step 5: Implement Retry and Circuit-Breaker Logic

Develop and integrate retry and circuit-breaker logic into the client wrapper, covering all failure modes identified in the error handling specification. Ensure that the implementation gracefully handles transient errors, rate limits, and service outages, with configurable thresholds and backoff strategies.

**Agent:** `@bmad-agent-dev`

**Skills:** `/resilience-pattern-implementation-skill`

## Step 6: Run End-to-End Integration Tests Against Sandbox

Execute comprehensive end-to-end integration tests against the third-party API’s sandbox environment, covering all supported flows and error scenarios. Tag test cases to this integration and ensure coverage of both happy-path and edge-case behaviors.

**Agent:** `@conduct-integration-testing-agent`

**Skills:** `/end-to-end-integration-testing-skill`

## Step 7: Implement Secrets Management for API Keys

Configure secure secrets management for API keys and credentials in the Demo environment, ensuring no hardcoded values in code or configuration. Use platform-approved vaults or environment variables, and document the secrets rotation policy for compliance.

**Skills:** `/secrets-management-skill`

## Step 8: Commit API Usage Documentation and Examples

Write and commit comprehensive API usage documentation and code examples alongside the integration code, detailing request/response formats, authentication flows, error handling, and typical usage patterns. Ensure documentation is accessible to all Demo developers and stakeholders.

**Skills:** `/api-usage-documentation-skill`

## Step 9: Enable Production Rollout with Monitoring Alerts

Configure and activate monitoring alerts for the third-party API integration in the Demo production environment, covering error rates, latency, and availability. Production enablement is gated on live alerts and dashboards, ensuring operational visibility before rollout.

**Agent:** `@production-rollout-gatekeeper-agent`

**Skills:** `/monitoring-alert-configuration-skill`

## Step 10: step 10

