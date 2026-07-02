---
inclusion: always
---

# Security Baseline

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
