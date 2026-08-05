---
name: "api-specification-authoring-skill"
description: "Use when the user asks to author REST API contracts for an online food ordering app. Triggers on: API contract drafting, endpoint schema definition, authentication and security documentation...."
user-invocable: true
---

> Project context: see `.frontier/project-context.md` for overall project background.

1. Gather user stories and business requirements for the online food ordering app, focusing on flows such as menu browsing, order customization, secure registration/login, menu management, shopping cart, checkout, real-time order tracking, reviews, and notifications. Reference the workflow objective for domain specifics.
2. Select target technologies: RESTful API design using OpenAPI 3.0 (Swagger) and JSON schema; backend stack is Python (FastAPI) with secure JWT-based authentication. Ensure compliance with privacy and security requirements (e.g., GDPR, PCI DSS for payments).
3. Draft endpoint definitions for each domain:
   - `/auth/register` and `/auth/login` for user and restaurant partner authentication (POST, with request/response schemas).
4. Specify request and response schemas using JSON schema syntax, ensuring all sensitive fields (e.g., passwords, payment info) are encrypted and never logged. Example:
   ```
   POST /auth/register
   Request: { "email": "string", "password": "string", "role": "customer|restaurant" }
   Response: { "userId": "uuid", "token": "jwt" }
   ```
5. Document authentication flows: require JWT tokens in Authorization headers for protected endpoints; define error handling for authentication failures, invalid input, and permission violations. Include sample error responses (e.g., 401 Unauthorized, 403 Forbidden, 422 Validation Error).
6. Review data models for each domain: User, Restaurant, MenuItem, Order, Cart, Payment, Review, Notification. Use meaningful field names and enforce validation rules (e.g., price > 0, rating 1-5).
7. Ensure all endpoints and data flows comply with privacy and security requirements: do not expose PII in logs or error messages, use HTTPS, and implement rate limiting.
9. Example invocation: To generate the API contract for menu management, run:
   ```
   /api_specification_authoring_skill menu-management
   ```
10. Output: A complete OpenAPI 3.0 YAML/JSON contract covering all endpoints, request/response schemas, authentication, error handling, and security notes.

## Project Context Adaptations

### Alignment with Workflow Step

- This skill is directly mapped to the "Define API Contracts and Data Models" step in the Online Food Ordering App End-to-End SDLC Workflow.
- When authoring API specifications, ensure that all endpoint definitions and data models explicitly support secure user registration, login, menu management, order processing, payment integration, review system, and notifications, as required by the workflow step goal.

### Privacy and Security Emphasis

- All API contracts must include documentation for privacy and security compliance, reflecting the workflow’s emphasis on privacy regulations.
- Explicitly state in the API documentation that no personally identifiable information (PII) should be exposed in logs, error messages, or API responses, in accordance with the workflow goal.
- Reinforce the requirement for HTTPS for all endpoints and recommend rate limiting to mitigate abuse.

### User Experience Considerations

- When defining request/response schemas and error handling, prioritize clear, user-friendly error messages and validation feedback to support the workflow’s goal of a user-friendly application.

### Output Expectations

- The OpenAPI contract output should be comprehensive, covering all specified domains (user authentication, menu management, orders, payments, reviews, notifications) and reflecting the structured, end-to-end workflow approach.
- Ensure that all data models and endpoint definitions are validated against privacy and security requirements before finalization, as per the workflow’s compliance objectives.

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
