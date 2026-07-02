---
inclusion: always
---

# Documentation Review Hook

On pull request open or post-merge events in the Demo cloud-native enterprise marketplace repository, this hook inspects changes to API usage documentation files—specifically those related to Node.js, Java/Spring Boot, or React integration code. If documentation files (such as `docs/api/*.md` or `confluence`-linked markdown) are modified alongside code in backend microservices (e.g., vendor service, workflow service) or frontend modules, the hook automatically initiates a review process. It checks for alignment between documentation and the affected integration code, ensuring updates reflect actual API changes, especially for vendor onboarding and workflow automation features. If discrepancies are found, the hook blocks the merge and notifies the developer with a summary of required documentation/code sync. On successful review, the hook merges the documentation updates with the corresponding code changes, maintaining compliance and transparency for vendor management processes in the Demo platform. This ensures that all API documentation remains accurate and up-to-date with the evolving microservices architecture and supports audit requirements for enterprise governance.

## Project Context Adaptations

### Files and Paths Targeted by the Hook

- API usage documentation files:
  - `docs/api/*.md` (Markdown documentation for API usage and examples)
- Integration code files:
  - Backend microservices (e.g., vendor service, workflow service)
  - Frontend modules (Node.js, Java/Spring Boot, React codebases)
- Example code files:
  - Code snippets illustrating request/response formats, authentication flows, error handling, and usage patterns, committed alongside integration code

### Project-Specific Bindings

- The hook should trigger on PR events where:
  - Documentation files in `docs/api/` are modified together with integration code in backend microservices or frontend modules.
  - Example code files demonstrating third-party API integration are committed alongside documentation.
- The review process must verify that documentation covers:
  - Request and response formats
  - Authentication flows
  - Error handling strategies (including retry and circuit-breaker logic)
  - Typical usage patterns relevant to the Demo platform's integration workflow
- Ensure documentation is accessible to all Demo developers and stakeholders by confirming files are placed in `docs/api/` and referenced in PR descriptions.

### Supplementary List of Commands and Actions

- On PR open or post-merge:
  - Inspect changes in `docs/api/*.md` and corresponding integration code files.
  - Validate that documentation includes code examples for the third-party API integration workflow steps.
  - Block merge if documentation does not sufficiently detail request/response formats, authentication, error handling, or usage patterns.

## Project Context Adaptations

### Files and Paths Targeted by the Hook

- API usage documentation files:
  - `docs/api/*.md` (Markdown files containing API usage documentation and examples)
- Integration code files:
  - Files committed as part of the third-party API integration workflow, including implementations for typed client wrappers, error handling, retry and circuit-breaker logic, and authentication flows

### Project-Specific Bindings

- The hook should trigger on PR events where:
  - Documentation files in `docs/api/` are committed alongside integration code implementing any of the structured 9-step workflow for third-party API integration
  - Code examples illustrating request/response formats, authentication flows, error handling, and typical usage patterns are included as part of the documentation

- The review process must verify that documentation:
  - Covers request/response formats, authentication flows, error handling (including retry and circuit-breaker logic), and typical usage patterns relevant to the Demo project's integration workflow
  - Is accessible to all Demo developers and stakeholders by ensuring files are placed in `docs/api/` and referenced in PR descriptions

### Supplementary List of Commands and Actions

- On PR open or post-merge:
  - Inspect changes in `docs/api/*.md` and corresponding integration code files related to the third-party API integration workflow steps
  - Validate that documentation includes code examples for workflow steps such as contract review, mock server setup, typed client wrapper implementation, robust error handling, retry/circuit-breaker logic, end-to-end testing, secrets management, and production enablement
  - Block merge if documentation does not sufficiently detail the workflow step requirements, especially request/response formats, authentication, error handling, or usage patterns

## Trigger

Fires automatically **on lifecycle events**. No manual invocation required.
