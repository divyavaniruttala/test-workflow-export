---
description: "Step 2 — Draft System Design Specification: Create a detailed system design document outlining the architecture, microservices boundaries, data flow, and integration points for the library…"
---

## Objective
Draft a comprehensive system design specification for the library management system, detailing architecture, microservices boundaries, data flow, integration points, technology stack, security, and scalability. This document will serve as the technical blueprint and must be stored in the designated Confluence artifact path for traceability and approval.

## Sub-tasks
1. Review all functional and non-functional requirements for the library management system.
2. Define the overall system architecture, including high-level diagrams and component interactions.
3. Specify microservices boundaries, describing the responsibilities and APIs of each service.
4. Design data flow between services, including event-driven patterns and data storage choices.
5. Identify and document all integration points with external systems or services.
6. Select and justify the technology stack for frontend, backend, data, messaging, and deployment.
7. Analyze and document security considerations, including authentication, authorization, data protection, and compliance.
8. Plan for scalability, outlining strategies for horizontal scaling, load balancing, and resilience.
9. Consolidate all findings into a structured design document.
10. Store the completed specification in Confluence at 'specs/library-management/design.md'.
11. Notify technical leads for review and incorporate feedback until approval is granted.

## Tools & Techniques
- Use Confluence MCP integration to store and version the design document.
- Apply architecture design, microservices boundary definition, and security analysis methodologies.
- Use standard diagramming tools for architecture visuals.

## Output
- Artifact: 'specs/library-management/design.md' in Confluence, formatted as a structured markdown document with diagrams and tables as needed.

## Definition of Done
- The system design specification is complete, reviewed, and explicitly approved by technical leads in Confluence.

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

- System design specification is complete and approved by technical leads.

## Next Step

When done, run `/define-user-stories-and-acceptance-criteria` to proceed to Step 3: Define User Stories and Acceptance Criteria.
