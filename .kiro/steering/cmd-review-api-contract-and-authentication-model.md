---
inclusion: manual
description: "Step 1 — Review API Contract and Authentication Model: Analyze the third-party API contract and authentication model, capturing all endpoints, request/response schemas, and security mechanisms in a…"
---

Objective: The goal of this step is to thoroughly analyze the third-party API contract and authentication model, ensuring all endpoints, schemas, and security mechanisms are documented and aligned with Demo’s requirements. This forms the foundation for secure and compliant integration.

Sub-tasks:
1. Obtain the latest third-party API documentation, including endpoint list, request/response schemas, and authentication details.
2. Review each endpoint for supported operations, required parameters, and expected responses.
3. Analyze the authentication model (e.g., OAuth2, API keys, JWT) and map it against Demo’s RBAC and authentication architecture.
4. Identify integration boundaries, including which endpoints will be consumed and any limitations or constraints.
5. Assess compliance considerations (PII handling, audit logging, encryption) and document any gaps or risks.
6. Draft a written integration specification covering endpoints, schemas, authentication, boundaries, and compliance notes.
7. Save the specification as specs/third-party-api-integration/requirements.md in the designated repository.
8. Submit the specification for review and approval by the technical lead.

Tools & Techniques: Use Confluence search and page retrieval to reference existing Demo security and RBAC documentation. Apply API contract review methodology and compliance assessment checklist. Document findings in markdown format.

Output: The completed integration specification in specs/third-party-api-integration/requirements.md.

Definition of Done: The specification is reviewed and approved by the technical lead, confirming alignment with Demo’s authentication, RBAC, and compliance requirements.

## Spec Generation

The **Frontier Spec Generation** steering document is always active in this
workspace (`inclusion: always`). Kiro will automatically apply the full
8-phase SDLC lifecycle whenever you ask for requirements, user stories,
architecture, design docs, tasks, or test plans. All output lands in
`specs/` (per-feature) and `docs/` (cross-cutting) — git-tracked and IDE-neutral. Do not write spec artefacts
manually outside `specs/` (per-feature) and `docs/` (cross-cutting).

## Exit Gate

Verify before running the next command:

- Integration specification reviewed and approved by technical lead.

## Next Step

When done, run `/step-10` to proceed to Step 2: step 10.
