---
inclusion: manual
description: "Step 6 — Implement Retry and Circuit-Breaker Logic: Develop and integrate retry and circuit-breaker logic into the client wrapper, covering all failure modes identified in the error handling…"
---

1. **Objective** — Integrate robust retry and circuit-breaker logic into the third-party API client wrapper to ensure resilience against transient errors, rate limits, and service outages, as specified in the error handling documentation.

2. **Sub-tasks** —
   1. Review the error handling specification and enumerate all failure modes (e.g., network timeouts, 5xx responses, rate limiting, connection refused).
   2. Design and implement retry logic with exponential backoff for transient errors and rate limits, ensuring configuration for max attempts, delay, and jitter.
   3. Implement a circuit-breaker pattern that tracks failure rates, opens the circuit on threshold breach, and supports half-open recovery attempts.
   4. Integrate both mechanisms into the typed client wrapper, ensuring all API calls are protected.
   5. Make thresholds, backoff, and circuit-breaker parameters externally configurable (e.g., via environment variables or config files).
   6. Write integration tests that simulate all identified failure modes, verifying correct retry and circuit-breaker behavior.
   7. Document the configuration options and logic in the API usage documentation.
   8. Save all user stories and technical notes to `specs/third-party-api-integration/user-stories.md`.

3. **Tools & Techniques** — Use established libraries for retry/circuit-breaker if available (e.g., `opossum` for Node.js, `resilience4j` for Java), or implement custom logic if required. Follow best practices for resilience patterns. Use integration test frameworks to simulate failures.

4. **Output** — Update and commit `specs/third-party-api-integration/user-stories.md` with implementation details, configuration, and test results.

5. **Definition of Done** — The retry and circuit-breaker logic is validated in integration tests with simulated failures, and all acceptance criteria are documented in the user stories file.

## Spec Generation

The **Frontier Spec Generation** steering document is always active in this
workspace (`inclusion: always`). Kiro will automatically apply the full
8-phase SDLC lifecycle whenever you ask for requirements, user stories,
architecture, design docs, tasks, or test plans. All output lands in
`specs/` (per-feature) and `docs/` (cross-cutting) — git-tracked and IDE-neutral. Do not write spec artefacts
manually outside `specs/` (per-feature) and `docs/` (cross-cutting).

## Exit Gate

Verify before running the next command:

- Retry and circuit-breaker logic validated in integration tests with simulated failures.

## Next Step

When done, run `/run-end-to-end-integration-tests-against-sandbox` to proceed to Step 7: Run End-to-End Integration Tests Against Sandbox.
