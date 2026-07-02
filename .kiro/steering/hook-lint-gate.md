---
inclusion: always
---

# Lint Gate

# Lint Gate

Automatic gate/action hook (`lint-gate`) — fires in the agent runtime (ADR-058/063).

## Project Context Adaptations

- The `lint-gate` hook should be configured to run against all files and code paths where secrets management is implemented, particularly focusing on:
  - Ensuring that no API keys or credentials are hardcoded in source code or configuration files within the Demo environment.
  - Verifying that references to secrets utilize platform-approved vaults or environment variables.
- Project-specific binding:
  - The hook should be integrated into the workflow step for "Implement Secrets Management for API Keys," firing automatically on any commit or pull request that modifies files related to secrets management.
- Recommended command:
  - The lint gate should include a rule/check to flag any instance of hardcoded secrets and enforce documentation of secrets rotation policy in compliance with project standards.

## Trigger

Fires automatically **on lifecycle events**. No manual invocation required.
