---
name: "authentication-security-review-skill"
description: "Use when the user asks to review authentication logic for security and privacy compliance. Triggers on: authentication code review, privacy checklist, security vulnerability assessment. Handles..."
user-invocable: true
---

> Project context: see `.frontier/project-context.md` for overall project background.

1. Identify the authentication codebase and relevant modules (e.g., FastAPI endpoints, Angular login/register components, database models for users and sessions).
2. Run static analysis tools (e.g., Bandit for Python, SonarQube for frontend) to detect common vulnerabilities such as weak password handling, insecure token storage, or missing input validation.
3. Manually review password hashing logic (e.g., ensure bcrypt or Argon2 is used, never store plaintext passwords), session/token management (e.g., JWT with secure claims, HTTP-only cookies), and role-based access control enforcement in backend routes.
4. Cross-check against the privacy checklist: verify no personally identifiable information (PII) is exposed in logs, responses, or client storage; confirm explicit consent flows and data residency controls are implemented.
5. Document findings in a security review report, noting any vulnerabilities, privacy gaps, or areas needing improvement. Include code snippets and references to specific files (e.g., `backend/auth/routes.py`, `frontend/src/app/login.component.ts`).
6. Example invocation: `/authentication_security_review_skill backend/auth/` — this will trigger a review of the authentication logic in the specified directory.
7. If critical issues are found, escalate for human approval per governance policy before remediation or deployment.

## Project Context Adaptations

### Online Food Ordering App Considerations

- Focus authentication security review on both customer and restaurant partner flows, ensuring role-based access control is enforced for each user type.
- Pay special attention to registration and login endpoints that handle sensitive data for both user groups.
- Verify that password hashing (e.g., bcrypt or Argon2) is implemented in backend modules responsible for user credential storage.
- Ensure session or token management (e.g., JWTs or secure cookies) is robust, with secure claims and proper expiration, especially given multi-role access.

### Integration with Azure DevOps

- Confirm that authentication-related code changes are tracked and reviewed via Azure DevOps pull requests.
- Ensure that any critical vulnerabilities identified are documented in Azure DevOps work items and escalated according to the project's governance policy.

### Privacy and Compliance

- Validate that all authentication flows comply with relevant data privacy regulations (e.g., GDPR), particularly regarding the handling of personally identifiable information (PII) during registration and login.
- Check that explicit consent is obtained where required, and that data residency controls are respected in user management modules.

### Example Project-Specific File References

- Backend authentication logic: `backend/auth/routes.py`, `backend/auth/models.py`
- Frontend login/register components: `frontend/src/app/login.component.ts`, `frontend/src/app/register.component.ts`

### Documentation

- When documenting findings, reference Azure DevOps work item IDs where applicable to facilitate traceability and remediation tracking.

## Knowledge Resources

### React Frontend Patterns

- **React Component Architecture Standard** — `.frontier/knowledge-base/knowledge-packs/React-Frontend-Patterns/React-Component-Architecture-Standard.md`
- **State Management Patterns** — `.frontier/knowledge-base/knowledge-packs/React-Frontend-Patterns/State-Management-Patterns.md`
- **React Performance Optimisation Guide** — `.frontier/knowledge-base/knowledge-packs/React-Frontend-Patterns/React-Performance-Optimisation-Guide.md`

### Standalone Knowledge Assets

- **REST API Design Guidelines** — `.frontier/knowledge-base/standalone/REST-API-Design-Guidelines.md`

Target: $ARGUMENTS



## Integration Actions (MANDATORY)

Only the capabilities listed below are enabled on connected integrations. Call the specified MCP tool for each artifact this skill produces — do not leave it only in a local file:

- **Azure DevOps** (`create_work_item`) — for every work item, task, user story, or epic this skill produces, call `create_work_item` via the Azure DevOps MCP. Set `work_item_type` to User Story / Task / Epic / Bug.
- **Azure DevOps** (`create_iteration`, `list_iterations`) — use these when organising work into sprints/iterations.
- **Azure DevOps** (`create_pull_request`) — when pushing code changes, call `create_pull_request` via the Azure DevOps MCP.
