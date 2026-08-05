---
name: "wireframe-design-skill"
description: "Use when the user asks to draft wireframes for each user journey, review for usability, and iterate as needed. Triggers on: wireframe drafting, user flow design, usability review. Handles creation..."
user-invocable: true
---

1. Review feature requirements, user personas, and Sonata Software Frontier AI Platform design system guidelines. Confirm domain terminology (e.g., "agents," "skills," "workflows") and ensure all screens reflect context-driven orchestration and multi-tenant SaaS patterns.
2. Select Figma or Sketch as the wireframing tool (Figma preferred for Azure/AWS/Google Cloud-native workflows). Set up a new project referencing Sonata’s FLAT design system and accessibility standards (WCAG 2.1, color contrast, keyboard navigation).
3. Draft low-fidelity wireframes for each required screen: vendor portal, admin dashboard, onboarding flows, and event-driven notification panels. Clearly map user journeys, including error, empty, and loading states. Ensure microservices boundaries and stateless API interactions are visually represented.
4. Iterate wireframes to high-fidelity, embedding domain-driven design elements (e.g., agent onboarding, skill invocation, workflow orchestration). Validate compliance with Responsible AI policies and Frontier Shield security guardrails—include traceability/auditability UI affordances.
5. Share wireframes with stakeholders for feedback. Incorporate revisions, ensuring full observability and zero-trust security cues are visible in layouts. Reference SAP, Salesforce, Databricks, and OpenAI integration points where relevant.
6. Export wireframe artifacts in Figma (.fig) or Sketch (.sketch) format. Document screen flows and accessibility checks in a README.md within the wireframe folder.
7. Example invocation: `/wireframe_design_skill vendor-onboarding-flow` produces wireframes for the vendor onboarding workflow, including credential provisioning screens, audit documentation panels, and compliance check layouts.

## Project Context Adaptations

### Online Food Ordering App Adaptations

- **Domain Terminology and Flows:** Adapt wireframes to reflect the online food ordering domain. Ensure screens and flows cover:
  - Menu browsing and search
  - Item customization (e.g., toppings, dietary preferences)
  - Cart management and checkout
  - Order tracking (real-time status updates)
  - User registration, login, and profile management
  - Review and rating submission
  - Responsive layouts for both mobile and desktop

- **Screen Requirements:**
  - Design wireframes for the following key screens:
    - Home/landing page
    - Menu/category listing
    - Item detail and customization
    - Cart view and editing
    - Checkout and payment
    - Order confirmation and tracking
    - User registration and login
    - Order history
    - Review/rating submission
    - Error, empty state, and loading screens

- **User Journey Mapping:**
  - Clearly map user journeys for:
    - First-time user onboarding (registration/login)
    - Browsing and searching for menu items
    - Placing and customizing orders
    - Managing cart contents
    - Tracking orders post-purchase
    - Leaving reviews after order completion

- **Accessibility and Responsiveness:**
  - Ensure all wireframes adhere to accessibility standards (e.g., WCAG 2.1) and are designed for responsive behavior across mobile and desktop devices.
  - Include keyboard navigation, sufficient color contrast, and clear focus indicators.

- **Security and Privacy Compliance:**
  - Visually represent privacy notices (e.g., data usage consent on registration/login screens).
  - Include cues for secure payment and account management (e.g., password fields, two-factor prompts if applicable).

- **Export and Documentation:**
  - When exporting wireframes, include a README.md summarizing:
    - Screen flow rationale (how each screen supports the user journey)
    - Accessibility checks performed
    - Responsive design considerations

- **Example Invocation:**
  - `/wireframe_design_skill menu-browsing-flow` produces wireframes for the menu browsing and item selection workflow, including responsive layouts for mobile and desktop, dietary filter options, and add-to-cart interactions.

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
