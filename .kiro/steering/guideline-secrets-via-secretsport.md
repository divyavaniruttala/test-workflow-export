---
inclusion: always
---

# Secrets Via Secretsport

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
