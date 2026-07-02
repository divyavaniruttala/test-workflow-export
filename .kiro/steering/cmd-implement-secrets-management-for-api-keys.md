---
inclusion: manual
description: "Step 8 — Implement Secrets Management for API Keys: Configure secure secrets management for API keys and credentials in the Demo environment, ensuring no hardcoded values in code or configuration. Use…"
---

**Objective**: Securely configure secrets management for third-party API keys and credentials in the Demo environment, ensuring compliance and eliminating hardcoded values in code or configuration files.

**Sub-tasks:**
1. Identify all locations where third-party API keys and credentials are required in the Demo project (backend, frontend, CI/CD, infra).
2. Select the platform-approved secrets storage mechanism (e.g., Azure Key Vault, AWS Secrets Manager, or environment variables as per project guideline).
3. Refactor code and configuration to reference secrets from the chosen vault or environment variables, ensuring no hardcoded values remain.
4. Author a secrets rotation policy outlining frequency, responsible parties, and rotation procedures for API keys and credentials.
5. Scan the codebase for any hardcoded credentials using automated tools and manual review.
6. Document the secrets management approach and rotation policy in `specs/third-party-api-integration/design.md`.
7. Set up pre-commit and on-PR-open hooks to detect hardcoded secrets in future changes.

**Tools & Techniques:**
- Use platform guidelines (e.g., `secrets-via-secretsport`) for implementation.
- Employ code scanning tools (e.g., git-secrets, truffleHog) for detection.
- Reference Azure DevOps and GitHub hooks for automation.
- Document procedures in Confluence as needed.

**Output:**
- Update and save `specs/third-party-api-integration/design.md` with the secrets management setup and rotation policy.

**Definition of Done:**
- Secrets management is validated, no hardcoded credentials are detected in the codebase, and rotation policy is documented.

## Spec Generation

The **Frontier Spec Generation** steering document is always active in this
workspace (`inclusion: always`). Kiro will automatically apply the full
8-phase SDLC lifecycle whenever you ask for requirements, user stories,
architecture, design docs, tasks, or test plans. All output lands in
`specs/` (per-feature) and `docs/` (cross-cutting) — git-tracked and IDE-neutral. Do not write spec artefacts
manually outside `specs/` (per-feature) and `docs/` (cross-cutting).

## Exit Gate

Verify before running the next command:

- Secrets management setup validated and no hardcoded credentials detected in codebase.

## Next Step

When done, run `/commit-api-usage-documentation-and-examples` to proceed to Step 9: Commit API Usage Documentation and Examples.
