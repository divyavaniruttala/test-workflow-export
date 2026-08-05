---
name: "user-flow-mapping-skill"
description: "Use when the user asks to visualize user flows for each journey, ensuring logical navigation and clear decision points. Triggers on: mapping user flows, designing navigation steps, highlighting..."
user-invocable: true
---

> Project context: see `.frontier/project-context.md` for overall project background.

1. Gather user journey requirements for the online food ordering app, including flows for browsing menus, customizing orders, registration/login, menu management, cart/checkout, order tracking, and reviews. Reference the workflow objective and any stakeholder-provided scenarios.
2. Select diagramming tools such as Figma and Lucidchart for wireframe and flow visualization. For responsive design, ensure flows cover both mobile and desktop navigation using domain terms like "menu browsing," "shopping cart," and "order tracking."
3. For each user journey (e.g., customer ordering, restaurant menu management), map the sequence of screens and actions. Identify entry points (e.g., login, registration), navigation steps (e.g., menu selection, cart review), and decision points (e.g., payment method selection, order confirmation).
4. Create wireframe sketches for each flow using Figma, labeling screens and transitions. Example: In Figma, create a flow diagram for "Customer Order Journey" starting from "Home Screen" → "Menu Browsing" → "Item Selection" → "Customize Order" → "Add to Cart" → "Checkout" → "Payment" → "Order Tracking."
5. Validate logical navigation and decision points by reviewing flows with stakeholders. Ensure flows include error handling (e.g., failed payment, invalid login) and comply with data security/privacy requirements.
6. Export user flow diagrams as PNG or PDF for inclusion in design documentation. Reference these diagrams in UI development tickets or handoff docs.
7. If additional flows are needed, repeat steps 3-6 for each journey. For complex flows, use Lucidchart to add swimlanes for roles (customer, restaurant partner).

## Project Context Adaptations

### Alignment with Workflow Goals

- Emphasize mapping flows for all major user journeys required by the workflow: browsing menus, customizing orders, cart management, order tracking, registration/login, menu management, and reviews.
- Ensure all user flows are designed with responsiveness in mind, explicitly covering both mobile and desktop navigation scenarios as required by the workflow step goal.

### Privacy and Security Considerations

- Integrate privacy regulation compliance checks into the user flow mapping process, reflecting the workflow's focus on privacy and security.
- When visualizing flows, clearly indicate steps where user data is collected, processed, or stored, and highlight any security checkpoints (e.g., authentication, payment processing).

### Stakeholder Collaboration

- Reference the workflow objective to ensure all mapped flows address stakeholder-provided scenarios and requirements.
- Schedule stakeholder reviews of user flow diagrams to validate logical navigation, decision points, and error handling, as mandated by the workflow.

### Documentation and Handoff

- Export finalized user flow diagrams for inclusion in design documentation, ensuring they are referenced in UI development tickets and handoff documents as part of the structured SDLC workflow.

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
