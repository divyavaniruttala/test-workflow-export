# Third-Party API Integration Workflow — Kiro Guide
A structured 9-step workflow for integrating a third-party API into the Demo project, covering contract review, mock server setup, typed client wrapper implementation, error handling, resilience patterns, testing, secrets management, documentation, and production enablement.

## Setup
1. Open a terminal in this project directory.
2. Run `kiro` to start the Kiro CLI.
   - Alternatively, open the Kiro IDE on this folder.

## Available commands

| Type   | Slug                                | Invocation Form                                    |
|--------|-------------------------------------|----------------------------------------------------|
| Agent  | bmad-agent-architect                | `kiro agent bmad-agent-architect`                  |
| Agent  | implement_coding_conventions_agent  | `kiro agent implement_coding_conventions_agent`    |
| Agent  | conduct_integration_testing_agent   | `kiro agent conduct_integration_testing_agent`     |
| Agent  | bmad-agent-dev                      | `kiro agent bmad-agent-dev`                        |
| Agent  | mock_server_orchestrator            | `kiro agent mock_server_orchestrator`              |
| Agent  | backend-developer                   | `kiro agent backend-developer`                     |
| Agent  | production_rollout_gatekeeper_agent | `kiro agent production_rollout_gatekeeper_agent`   |
| Skill  | error_handling_and_retry_specification_skill | Loaded via agent resources                |
| Skill  | resilience_pattern_implementation_skill      | Loaded via agent resources                |
| Skill  | api_usage_documentation_skill               | Loaded via agent resources                |
| Skill  | typed_client_wrapper_skill                  | Loaded via agent resources                |
| Skill  | monitoring_alert_configuration_skill        | Loaded via agent resources                |
| Skill  | end_to_end_integration_testing_skill        | Loaded via agent resources                |
| Skill  | api_contract_review_skill                  | Loaded via agent resources                |
| Skill  | mock_server_setup_skill                    | Loaded via agent resources                |
| Skill  | secrets_management_skill                   | Loaded via agent resources                |
| Command| review-api-contract-and-authentication-model| `/review-api-contract-and-authentication-model`    |
| Command| step-10                                   | `/step-10`                                       |
| Command| set-up-mock-server-for-local-development   | `/set-up-mock-server-for-local-development`        |
| Command| implement-typed-client-wrapper             | `/implement-typed-client-wrapper`                 |
| Command| document-error-handling-and-retry-rules    | `/document-error-handling-and-retry-rules`        |
| Command| implement-retry-and-circuit-breaker-logic  | `/implement-retry-and-circuit-breaker-logic`      |
| Command| run-end-to-end-integration-tests-against-sandbox | `/run-end-to-end-integration-tests-against-sandbox` |
| Command| implement-secrets-management-for-api-keys  | `/implement-secrets-management-for-api-keys`      |
| Command| commit-api-usage-documentation-and-examples| `/commit-api-usage-documentation-and-examples`    |
| Command| enable-production-rollout-with-monitoring-alerts | `/enable-production-rollout-with-monitoring-alerts` |

## Workflow playbook

### Step 1: Review API Contract and Authentication Model
This step analyzes the third-party API contract and authentication model, capturing endpoints, schemas, and security mechanisms in a written integration specification. It ensures alignment with Demo’s authentication and RBAC requirements, and documents integration boundaries and compliance.

**Execute**
1. Run `kiro agent bmad-agent-architect` to select the BMad Architect Agent.
2. Enter the `/review-api-contract-and-authentication-model` command in the Kiro chat.
3. Copy-paste the prompt below into the chat.

```text
Agent: bmad-agent-architect
Skill: api_contract_review_skill

Please analyze the third-party API contract and authentication model, capturing all endpoints, request/response schemas, and security mechanisms in a written integration specification. Ensure alignment with Demo’s authentication and RBAC requirements, and document integration boundaries and compliance considerations.
```

**Next step:** [### Step 2: step 10](#step-2-step-10)

---

### Step 2: step 10
This step is a placeholder with no description, agents, or skills.

**Execute**
1. Enter the `/step-10` command in the Kiro chat.

**Next step:** [### Step 3: Set Up Mock Server for Local Development](#step-3-set-up-mock-server-for-local-development)

---

### Step 3: Set Up Mock Server for Local Development
This step implements a mock server simulating the third-party API contract, enabling local testing without real credentials. The mock server covers all endpoints and response types defined in the integration spec.

**Execute**
1. Run `kiro agent mock_server_orchestrator` to select the Mock Server Orchestrator agent.
2. Enter the `/set-up-mock-server-for-local-development` command in the Kiro chat.
3. Copy-paste the prompt below into the chat.

```text
Agent: mock_server_orchestrator
Skill: mock_server_setup_skill

Implement a mock server that simulates the third-party API contract, enabling Demo developers to test integration flows locally without real credentials. The mock server should cover all endpoints and response types defined in the integration spec, supporting rapid iteration and contract validation.
```

**Next step:** [### Step 4: Implement Typed Client Wrapper](#step-4-implement-typed-client-wrapper)

---

### Step 4: Implement Typed Client Wrapper
This step develops a typed client wrapper for the third-party API, mapping request and response payloads to Demo’s canonical types. It ensures strong typing, input validation, and clear separation of integration logic.

**Execute**
1. Open two terminals or use Kiro’s multi-terminal feature to run agents in parallel.
2. In terminal 1: Run `kiro agent backend-developer`.
3. In terminal 2: Run `kiro agent implement_coding_conventions_agent`.
4. In each terminal, enter the `/implement-typed-client-wrapper` command.
5. In each terminal, copy-paste the prompt below into the chat.

```text
Agent: backend-developer, implement_coding_conventions_agent
Skill: typed_client_wrapper_skill

Develop a typed client wrapper for the third-party API, mapping all request and response payloads to Demo’s canonical types. Ensure strong typing, input validation, and clear separation of integration logic, facilitating maintainability and future enhancements.
```

*Note: Run both agents in parallel using Kiro’s multi-terminal feature.*

**Next step:** [### Step 5: Document Error Handling and Retry Rules](#step-5-document-error-handling-and-retry-rules)

---

### Step 5: Document Error Handling and Retry Rules
This step defines explicit error handling strategies for rate limits, timeouts, and error responses from the API, documenting retry logic and failure modes in a technical specification.

**Execute**
1. Run `kiro agent bmad-agent-architect` to select the BMad Architect Agent.
2. Enter the `/document-error-handling-and-retry-rules` command in the Kiro chat.
3. Copy-paste the prompt below into the chat.

```text
Agent: bmad-agent-architect
Skill: error_handling_and_retry_specification_skill

Define explicit error handling strategies for rate limits, timeouts, and error responses from the third-party API, documenting retry logic and failure modes. Capture these rules in a technical specification to guide robust client implementation and operational resilience.
```

**Next step:** [### Step 6: Implement Retry and Circuit-Breaker Logic](#step-6-implement-retry-and-circuit-breaker-logic)

---

### Step 6: Implement Retry and Circuit-Breaker Logic
This step develops and integrates retry and circuit-breaker logic into the client wrapper, covering all failure modes from the error handling specification. It ensures graceful handling of transient errors, rate limits, and outages.

**Execute**
1. Run `kiro agent bmad-agent-dev` to select the BMad Developer Agent.
2. Enter the `/implement-retry-and-circuit-breaker-logic` command in the Kiro chat.
3. Copy-paste the prompt below into the chat.

```text
Agent: bmad-agent-dev
Skill: resilience_pattern_implementation_skill

Develop and integrate retry and circuit-breaker logic into the client wrapper, covering all failure modes identified in the error handling specification. Ensure that the implementation gracefully handles transient errors, rate limits, and service outages, with configurable thresholds and backoff strategies.
```

**Next step:** [### Step 7: Run End-to-End Integration Tests Against Sandbox](#step-7-run-end-to-end-integration-tests-against-sandbox)

---

### Step 7: Run End-to-End Integration Tests Against Sandbox
This step executes comprehensive end-to-end integration tests against the API’s sandbox environment, covering all flows and error scenarios, and tagging test cases to this integration.

**Execute**
1. Run `kiro agent conduct_integration_testing_agent` to select the Conduct Integration Testing Agent.
2. Enter the `/run-end-to-end-integration-tests-against-sandbox` command in the Kiro chat.
3. Copy-paste the prompt below into the chat.

```text
Agent: conduct_integration_testing_agent
Skill: end_to_end_integration_testing_skill

Execute comprehensive end-to-end integration tests against the third-party API’s sandbox environment, covering all supported flows and error scenarios. Tag test cases to this integration and ensure coverage of both happy-path and edge-case behaviors.
```

**Next step:** [### Step 8: Implement Secrets Management for API Keys](#step-8-implement-secrets-management-for-api-keys)

---

### Step 8: Implement Secrets Management for API Keys
This step configures secure secrets management for API keys and credentials, ensuring no hardcoded values and documenting the secrets rotation policy.

**Execute**
1. Enter the `/implement-secrets-management-for-api-keys` command in the Kiro chat.
2. Copy-paste the prompt below into the chat.

```text
Skill: secrets_management_skill

Configure secure secrets management for API keys and credentials in the Demo environment, ensuring no hardcoded values in code or configuration. Use platform-approved vaults or environment variables, and document the secrets rotation policy for compliance.
```

**Next step:** [### Step 9: Commit API Usage Documentation and Examples](#step-9-commit-api-usage-documentation-and-examples)

---

### Step 9: Commit API Usage Documentation and Examples
This step writes and commits comprehensive API usage documentation and code examples, detailing formats, flows, error handling, and usage patterns.

**Execute**
1. Enter the `/commit-api-usage-documentation-and-examples` command in the Kiro chat.
2. Copy-paste the prompt below into the chat.

```text
Skill: api_usage_documentation_skill

Write and commit comprehensive API usage documentation and code examples alongside the integration code, detailing request/response formats, authentication flows, error handling, and typical usage patterns. Ensure documentation is accessible to all Demo developers and stakeholders.
```

**Next step:** [### Step 10: Enable Production Rollout with Monitoring Alerts](#step-10-enable-production-rollout-with-monitoring-alerts)

---

### Step 10: Enable Production Rollout with Monitoring Alerts
This step configures and activates monitoring alerts for the API integration in production, covering error rates, latency, and availability. Production enablement is gated on live alerts and dashboards.

**Execute**
1. Run `kiro agent production_rollout_gatekeeper_agent` to select the Production Rollout Gatekeeper agent.
2. Enter the `/enable-production-rollout-with-monitoring-alerts` command in the Kiro chat.
3. Copy-paste the prompt below into the chat.

```text
Agent: production_rollout_gatekeeper_agent
Skill: monitoring_alert_configuration_skill

Configure and activate monitoring alerts for the third-party API integration in the Demo production environment, covering error rates, latency, and availability. Production enablement is gated on live alerts and dashboards, ensuring operational visibility before rollout.
```

**Workflow complete.**

## Coding standards

- Secrets Via Secretsport
- Security Baseline
- Testing Coverage

## Project context

See `.frontier/project-context.md` for project context and `.frontier/docs/` for private documentation.