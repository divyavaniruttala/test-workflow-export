---
description: "Step 2 — Draft User Experience and Interface Design: Design wireframes and user flows for the app, ensuring a user-friendly interface for browsing menus, customizing orders, managing carts, and tracking…"
---

Objective: Design intuitive, responsive wireframes and user flows for the online food ordering app, ensuring seamless menu browsing, order customization, cart management, order tracking, and flows for registration, login, and reviews.

Sub-tasks:
1. Identify key user journeys: menu browsing, order customization, cart management, order tracking, registration, login, and review submission.
2. Draft initial wireframes for each journey using Figma or Draw.io, ensuring clarity and accessibility.
3. Map user flows visually, showing step-by-step navigation and decision points for each journey.
4. Apply responsive design principles to ensure usability across mobile and desktop devices.
5. Review wireframes and flows for usability, accessibility, and privacy compliance (e.g., minimal PII collection, clear consent prompts).
6. Solicit feedback from stakeholders or conduct a peer review; iterate as needed.
7. Validate final designs against usability and responsiveness criteria.

Tools & Techniques: Use Figma and Draw.io for wireframe and flow creation. Apply usability validation and responsive UI design methodologies. Reference privacy and accessibility guidelines.

Output: Save finalized wireframes and user flow diagrams in 'specs/online-food-ordering-app/design.md', or in a richer multi-file structure if defined by the project's spec-generation skill.

Definition of Done: The design artifacts are validated for usability and responsiveness, covering all required user journeys and compliance flows, and are ready for handoff to frontend implementation.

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

- UX/UI design artifacts are validated for usability and responsiveness.

## Next Step

When done, run `/define-api-contracts-and-data-models` to proceed to Step 3: Define API Contracts and Data Models.
