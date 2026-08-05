---
name: "stakeholder-interview-facilitation-skill"
description: "Use when the user asks to facilitate interviews to gather detailed requirements and clarify stakeholder needs. Triggers on: \"stakeholder interview\", \"requirements gathering\", \"clarify user/business..."
user-invocable: true
---

### Stakeholder Interview Facilitation

Follow this structured process to plan and conduct interviews with stakeholders, ensuring comprehensive input on review scope and critical focus areas:

1. **Preparation**
   - Review project documentation to understand context and objectives.
   - Identify and list key stakeholders relevant to the review.
   - Develop a tailored interview guide with questions focused on scope, concerns, and critical features.

2. **Scheduling**
   - Coordinate interview sessions with stakeholders, ensuring availability and clarity of purpose.
   - Share interview agenda and objectives in advance.

3. **Interview Execution**
   - Begin each session by stating the review purpose and desired outcomes.
   - Elicit stakeholder concerns, priorities, and suggestions regarding scope and critical areas.
   - Probe for specific features, risks, and dependencies that may impact the review.

4. **Documentation**
   - Record detailed interview notes, capturing direct quotes and actionable insights.
   - Highlight recurring themes, prioritized concerns, and unique perspectives.

5. **Synthesis**
   - Summarize findings across all interviews, organizing concerns by priority and relevance.
   - Document critical areas and features identified by stakeholders.
   - Prepare a concise report for requirements analysis, including interview notes and prioritized concerns.

## Project Context Adaptations

### Tailoring Stakeholder Interview Facilitation for Online Food Ordering App Requirements

When facilitating stakeholder interviews for the "Document Functional and Non-Functional Requirements" step of the Online Food Ordering App project, adapt the process as follows:

#### Preparation Adaptations
- Review any initial business objectives and engineering constraints specific to the online food ordering domain, such as secure registration, menu management, order tracking, payment integration, and privacy compliance.
- Identify stakeholders across both customer and restaurant partner groups, as well as internal teams (e.g., product, engineering, compliance).
- Customize the interview guide to include questions about:
  - User interface preferences for both customers and restaurant partners.
  - Specific needs for secure registration and login.
  - Menu management workflows and expectations.
  - Shopping cart and payment integration requirements.
  - Order tracking features and desired user experience.
  - Review and rating system expectations.
  - Responsiveness across devices.
  - Privacy and regulatory compliance concerns.

#### Interview Execution Adaptations
- Explicitly probe for:
  - Pain points in existing food ordering solutions (if any).
  - Prioritized features for MVP versus future releases.
  - Security and privacy expectations, especially regarding payment and personal data.
  - Accessibility and usability requirements for diverse user groups.
  - Any non-functional requirements (e.g., performance, scalability, uptime expectations).

#### Documentation Adaptations
- Organize interview notes to clearly separate functional requirements (e.g., "users can add items to cart") from non-functional requirements (e.g., "system must support 99.9% uptime").
- Tag concerns and suggestions according to stakeholder group (customer, restaurant partner, internal team).

#### Synthesis Adaptations
- Summarize and prioritize requirements based on frequency and criticality as expressed by stakeholders.
- Highlight any regulatory or compliance requirements (e.g., data privacy, payment security) identified during interviews.
- Prepare a requirements report that maps stakeholder input directly to app features and compliance needs, supporting subsequent requirements analysis.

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
