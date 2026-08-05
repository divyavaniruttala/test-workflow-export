---
name: "acceptance-criteria-authoring-skill"
description: "Acceptance Criteria Authoring"
user-invocable: true
---

To author acceptance criteria, follow this structured procedure:

1. Review the business requirements and any stakeholder feedback provided.
2. Engage stakeholders to clarify expectations and identify measurable outcomes for each requirement.
3. Draft acceptance criteria as clear, testable statements that specify what must be true for the requirement to be considered complete.
4. Ensure each criterion is aligned with the original business requirement and reflects stakeholder intent.
5. Validate criteria with stakeholders to confirm mutual understanding and agreement.
6. Document the finalized acceptance criteria in a dedicated section of the requirements documentation, using consistent formatting for readability and traceability.

## Project Context Adaptations

### Online Food Ordering App-Specific Guidance

When authoring acceptance criteria for the Online Food Ordering App, ensure that criteria are tailored to the following project-specific areas:

- **User Interface (UI):**
  - Acceptance criteria should specify requirements for a responsive and intuitive UI across devices (desktop, tablet, mobile).
  - Include accessibility standards and ease-of-use for both customers and restaurant partners.

- **Secure Registration and Login:**
  - Criteria must address secure account creation, authentication, and authorization for both user types.
  - Include requirements for password policies, session management, and error handling.

- **Menu Management:**
  - Acceptance criteria should cover the ability for restaurant partners to add, edit, and remove menu items, including images, descriptions, and pricing.
  - Specify validation for menu data and real-time updates.

- **Shopping Cart and Payment Integration:**
  - Criteria must define expected behaviors for adding/removing items, calculating totals, and handling discounts or promotions.
  - Include secure payment processing, support for multiple payment methods, and confirmation of successful transactions.

- **Order Tracking:**
  - Acceptance criteria should detail real-time order status updates for customers and restaurants.
  - Specify notification triggers and expected information displayed at each stage of the order lifecycle.

- **Review System:**
  - Criteria must cover the ability for customers to submit, edit, and view reviews, and for restaurants to respond where appropriate.
  - Include moderation requirements and visibility rules.

- **Regulatory Compliance:**
  - Acceptance criteria should reference compliance with privacy regulations (e.g., GDPR), including data handling, consent management, and user data deletion requests.

- **Traceability:**
  - Document acceptance criteria in a dedicated section linked to each functional or non-functional requirement for traceability.

### Example Acceptance Criteria Format

For consistency, use the following format for each criterion:

```
Given [context or precondition],
When [action or event],
Then [expected outcome].
```

#### Example (Order Tracking):

- Given a customer has placed an order,
- When the restaurant updates the order status to "Out for Delivery",
- Then the customer receives a real-time notification and the order status is updated in their app dashboard.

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
