---
name: "data-modeling-skill"
description: "Use when the user asks to design and document data models, ensuring privacy and security compliance. Triggers on: \"define entity schemas,\" \"specify field types and validation,\" \"map relationships..."
user-invocable: true
---

1. Gather domain requirements for Kanban entities (e.g., board, card, user) and compliance needs (GDPR, SOC 2) from the business context.
2. Define normalized entity-relationship diagrams using platform-approved tools (e.g., Azure Data Studio for SQL on Azure, AWS Glue Data Catalog for AWS). Ensure each entity includes audit fields: created_at, updated_at, created_by, updated_by, and a unique traceable identifier.
3. Align schema with event-driven patterns: for each entity, specify event payloads for create/update/delete actions, ensuring compatibility with microservices and stateless APIs.
4. Apply Frontier Shield requirements: add fields or metadata for traceability, auditability, and PII tagging per platform security guardrails.
5. Validate schema compliance and normalization using the chosen cloud-native database engine (e.g., Azure SQL Database, Amazon Aurora, or Google Cloud SQL). Run normalization checks (up to 3NF) and enforce referential integrity.
6. Document the schema in OpenAPI 3.1 format for API contracts and generate migration scripts using platform tooling (e.g., Entity Framework Core for .NET on Azure, AWS Schema Conversion Tool).
7. Example invocation: /data-modeling-skill KanbanBoard — generates a normalized, auditable schema for Kanban board, card, and user entities, ready for deployment in Azure SQL Database with event-driven integration points.

## Project Context Adaptations

### Online Food Ordering App Data Modeling Adaptations

- **Domain Entities**: In addition to generic Kanban entities, apply data modeling to core food ordering domain entities, such as:
  - User (with registration and authentication details)
  - MenuItem (including categories, pricing, availability)
  - Order (with order status, timestamps, and user references)
  - Payment (with transaction details, status, and PII handling)
  - Review (user-generated content linked to orders/menu items)
  - Notification (for order updates and marketing, with delivery status)
- **Compliance Focus**: Ensure all data models support privacy regulations relevant to the food ordering domain (e.g., GDPR for user data, PCI DSS for payment information). Explicitly tag and document PII and sensitive fields for audit and compliance.
- **Auditability**: For every entity, include audit fields (`created_at`, `updated_at`, `created_by`, `updated_by`, and unique identifiers) to support traceability of actions such as order placement, payment processing, and review submissions.
- **Event-Driven Integration**: Define event payloads for critical actions such as:
  - User registration/login/logout
  - Menu item addition/update/removal
  - Order creation/update/cancellation
  - Payment initiation/completion/failure
  - Review submission/moderation
  - Notification sent/read
- **API Contract Alignment**: Model schemas to align with REST API contracts for all endpoints described in the workflow step, ensuring that data structures are consistent across API and database layers.
- **Security and Privacy**: Incorporate fields and metadata to support security guardrails, such as:
  - PII tagging for user and payment data
  - Access control metadata (e.g., user roles, ownership)
  - Data minimization and field-level encryption where applicable
- **Documentation and Migration**: Document all schemas in OpenAPI 3.1 format, including field-level compliance annotations (e.g., `x-pii: true` for PII fields). Prepare migration scripts for initial schema deployment and future updates, ensuring rollback capability for critical tables (e.g., Orders, Payments).

### Example Invocation for the Food Ordering App

```
/data-modeling-skill Order, MenuItem, User, Payment, Review, Notification
```
This command will generate normalized, auditable schemas for all primary entities in the online food ordering app, ready for integration with REST APIs and compliant with privacy/security requirements.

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
