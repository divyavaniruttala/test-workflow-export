# Online Food Ordering App End-to-End SDLC Workflow

A structured workflow to design, implement, and validate a secure, user-friendly online food ordering app with menu management, order tracking, responsive UI, and compliance with privacy regulations.

## UX/UI Design Orchestrator
Use when the user asks to coordinate design tasks, validate artifacts, and ensure compliance with usability and responsiveness standards. Triggers on requests for wireframe creation, user flow...

## Payment & Checkout Integration Orchestrator
Use when the user asks to integrate or orchestrate shopping cart, payment gateway, and checkout flows in an online food ordering app. Triggers on: "shopping cart integration", "checkout process",...

## Registration & Login Orchestrator Agent
Use when the user asks to drive the end-to-end process for secure, compliant registration and login implementation. Triggers on registration/login flow design, security enforcement, and Azure...

## Requirements Analyst
Use when the user asks to lead requirements elicitation, documentation, and review process, ensuring traceability and completeness. Triggers on: requirements gathering, documentation, stakeholder...

## API Contract Review Orchestrator
Use when the user asks to oversee the review process, ensuring all requirements and compliance criteria are met before approval. Triggers on: API contract review, data model validation, compliance...

## Secure Release Validation Orchestrator
Use when the user asks to coordinate all quality, security, and compliance checks before release. Triggers on release validation, code review enforcement, and compliance verification. Handles...

## Requirements Gathering
Use when the user asks to gather and document detailed requirements for an online food ordering app, including user interface, secure registration, menu management, shopping cart, payment, order...

## Data Modeling
Use when the user asks to design and document data models, ensuring privacy and security compliance. Triggers on: "define entity schemas," "specify field types and validation," "map relationships...

## Responsiveness Testing
Use when the user asks to verify the app's UI is responsive and accessible on all target platforms. Triggers on: responsiveness testing, cross-device UI validation, accessibility checks. Handles...

## Stakeholder Interview Facilitation
Use when the user asks to facilitate interviews to gather detailed requirements and clarify stakeholder needs. Triggers on: "stakeholder interview", "requirements gathering", "clarify user/business...

## API Specification Authoring
Use when the user asks to author REST API contracts for an online food ordering app. Triggers on: API contract drafting, endpoint schema definition, authentication and security documentation....

## Authentication Security Review
Use when the user asks to review authentication logic for security and privacy compliance. Triggers on: authentication code review, privacy checklist, security vulnerability assessment. Handles...

## Payment Gateway Integration
Use when the user asks to integrate payment gateway(s) into the application. Triggers on: payment gateway integration, checkout payment, secure transaction handling. Handles step-by-step...

## Wireframe Design
Use when the user asks to draft wireframes for each user journey, review for usability, and iterate as needed. Triggers on: wireframe drafting, user flow design, usability review. Handles creation...

## Secure Checkout Implementation
Use when the user asks to implement a secure, PCI-compliant checkout process for an online food ordering app. Triggers on: shopping cart integration, payment gateway setup, secure checkout. Handles...

## Acceptance Criteria Authoring


## Compliance Validation
Step-by-step compliance validation for new features in production.

## User Flow Mapping
Use when the user asks to visualize user flows for each journey, ensuring logical navigation and clear decision points. Triggers on: mapping user flows, designing navigation steps, highlighting...

## Transaction Error Handling
Use when the user asks to handle payment transaction errors, provide clear user feedback, or ensure auditability in an online food ordering app. Triggers on: payment failure, checkout error,...



## Where to write generated artefacts (output layout)

This project's spec-generation skill/rule/steering file (Frontier Spec Generation, always loaded for this IDE) defines the authoritative Output Folder Structure for all spec/doc artefacts — including any nested folders and multiple files per section it shows. Before creating or editing any requirements, user story, design, task, test plan, architecture, ADR, or operations file, consult and follow that skill's Output Folder Structure exactly as shown there. This governs even when an individual workflow step's own instructions name a single different file for the artefact — the skill's Output Folder Structure always wins. If you need to produce a file whose type isn't listed in that Output Folder Structure, use your own best judgement for where to place it based on the project's existing conventions.

Rough orientation only (replace `{feature}` with a kebab-case slug of the feature) — the invoked skill's Output Folder Structure is authoritative for the full breakdown, including any richer nesting it shows:

- **requirements** → `specs/{feature}/requirements.md`
- **user_stories** → `specs/{feature}/user-stories.md`
- **design** → `specs/{feature}/design.md`
- **tasks** → `specs/{feature}/tasks.md`
- **test_plan** → `specs/{feature}/test-plan.md`
- **architecture** → `docs/architecture/`
- **adr** → `docs/architecture/decisions/adr-{nnn}.md`
- **operations** → `docs/operations/`
