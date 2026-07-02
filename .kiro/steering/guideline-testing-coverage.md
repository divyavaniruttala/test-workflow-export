---
inclusion: always
---

# Testing Coverage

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
