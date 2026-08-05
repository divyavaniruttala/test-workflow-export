---
description: "Step 3 — Define API Contracts and Data Models: Specify the REST API contracts and data models for secure user registration, login, menu management, order processing, payment integration, review…"
---

Objective: Define comprehensive, secure, and privacy-compliant REST API contracts and data models for the online food ordering app, ensuring all functional domains (user management, menu, orders, payments, reviews, notifications) are covered and compliant.

Sub-tasks:
1. Analyze the user stories and business requirements to enumerate all necessary API endpoints and data entities.
2. Draft REST API contracts for each functional area, specifying endpoints, HTTP methods, request/response schemas, authentication/authorization requirements, and error handling.
3. Design data models for all core entities (users, menu items, orders, payments, reviews, notifications), including field types, validation rules, and relationships.
4. Annotate each endpoint and data flow with privacy and security considerations (e.g., PII handling, encryption, access control, data minimization).
5. Cross-check all contracts and models against privacy regulations (GDPR, CCPA, etc.) and the Sonata Responsible AI framework to ensure no PII is processed without explicit consent and data residency controls are in place.
6. Review the draft specification for completeness, correctness, and compliance, involving relevant stakeholders if needed.
7. Save the final specification as 'specs/online-food-ordering-app/user-stories.md' (or follow the richer structure if defined by the project's spec-generation skill).

Tools & Techniques: Use structured API specification methodologies (e.g., OpenAPI/Swagger syntax for REST), data modeling best practices, and privacy/security compliance checklists. Leverage the 'API Specification Authoring' and 'Data Modeling' skills.

Output: A complete, reviewed API and data model specification saved in the designated artifact location.

Definition of Done: The API contracts and data models are reviewed, validated for completeness and compliance, and approved by relevant stakeholders, satisfying the exit gate.

## Spec Generation

Before writing any requirements, user stories, architecture, design docs,
tasks, or test plans for this step — invoke the Frontier Spec Generation skill:

```
/frontier-spec-generation-claude-code [topic or feature name]
```

This skill drives the full 8-phase SDLC lifecycle and writes all output
into `specs/` (per-feature) and `docs/` (cross-cutting) so it is IDE-neutral and git-tracked. Do not write spec
artefacts manually outside `specs/` (per-feature) and `docs/` (cross-cutting).

## Exit Gate

Verify before running the next command:

- API contracts and data models are reviewed for completeness and compliance.

## Next Step

When done, run `/implement-secure-user-registration-and-login` to proceed to Step 4: Implement Secure User Registration and Login.
