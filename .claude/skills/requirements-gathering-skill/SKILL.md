---
name: "requirements-gathering-skill"
description: "Use when the user asks to gather and document detailed requirements for an online food ordering app, including user interface, secure registration, menu management, shopping cart, payment, order..."
user-invocable: true
---

1. Use the Confluence MCP server's search tool (search_content) to find pages whose title, labels, or body text match "requirements", "business requirements", "functional requirements", or similar terms.
2. For each matching page, use get_page to retrieve its full content and metadata (title, URL, last updated date, author).
3. For each matching page, check for linked child pages and retrieve those as well, up to two levels deep from the original matching page. Track visited page IDs to avoid fetching the same page twice.
4. Compile all retrieved page content, along with each page's title and Confluence URL, into a single consolidated source document for the next step to summarize.
5. If no pages are found matching the requirements criteria, report this clearly rather than fabricating content.
6. Example invocation: Run /requirements_gathering_skill to search the connected Confluence space and gather all requirements-related source content.

## Project Context Adaptations

### Domain-Specific Requirements Focus

- When searching Confluence for requirements, prioritize pages and content that reference:
  - Online food ordering workflows
  - Menu management features
  - Order tracking systems
  - User interface (UI) and user experience (UX) requirements for both customers and restaurant partners
  - Secure user registration and login processes
  - Shopping cart and payment integration
  - Review and rating system
  - Responsive design considerations
  - Privacy and regulatory compliance (e.g., data protection, user consent)

### Requirements Categorization

- When compiling the consolidated source document, organize retrieved content under the following categories to align with the project’s documentation step:
  - Functional Requirements (e.g., menu management, order placement, payment processing)
  - Non-Functional Requirements (e.g., security, responsiveness, compliance, performance)
  - Business Objectives (e.g., user-friendliness, partner onboarding)
  - Engineering Constraints (e.g., technology stack limitations, integration points)

### Workflow Alignment

- Ensure that the gathered requirements explicitly support the goal of designing, implementing, and validating a secure, user-friendly online food ordering app.
- Highlight any requirements related to end-to-end SDLC workflow steps, such as validation, testing, and deployment, if present in the Confluence content.

### Reporting Gaps

- If certain requirement categories (e.g., privacy compliance or order tracking) are missing from the gathered content, clearly note these gaps in the summary to inform stakeholders of areas needing further input.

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
