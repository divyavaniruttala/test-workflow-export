# Application Library Management System SDLC

A structured 12-step SDLC workflow for designing and building a greenfield application library management system, leveraging spec-driven development and integrating with Azure DevOps and Confluence for traceability and automation.

## Staging Deployment Orchestrator
Orchestrate the deployment to staging, run smoke tests, and determine if the deployment is successful or requires remediation.

## BMad Developer Agent (Amelia)
Senior software engineer for story execution and code implementation. Use when the user asks to talk to Amelia or requests the developer agent.

## Conduct User Acceptance Testing Agent
Handles the 'Conduct User Acceptance Testing' step of the workflow

## Plan Testing Strategy Agent
Handles the 'Plan Testing Strategy' step of the workflow

## BMad Analyst Agent (Mary)
Strategic business analyst and requirements expert. Use when the user asks to talk to Mary or requests the business analyst.

## Conduct Integration Testing Agent
Handles the 'Conduct Integration Testing' step of the workflow

## Conduct Unit Testing Agent
Handles the 'Conduct Unit Testing' step of the workflow

## BMad Architect Agent (Winston)
System architect and technical design leader. Use when the user asks to talk to Winston or requests the architect.

## Requirements Gathering
Step-by-step procedure for gathering and documenting project requirements.

## User Persona Definition
Reusable methodology for defining and documenting user personas.

## Stakeholder Interview Facilitation
Reusable playbook for facilitating stakeholder interviews and capturing key information.

## System Design Specification
Step-by-step procedure for creating a detailed system design specification, covering architecture, microservices, data flow, integrations, technology stack, security, and scalability.

## User Story Authoring
Break down requirements into granular, actionable user stories for each feature/module.

## Acceptance Criteria Authoring
Write precise acceptance criteria for each user story using the Given/When/Then format.

## Architecture Decision Documentation
Follow the ADR template to document each architecture decision, ensuring all required sections are completed and rationale is clear.

## API Specification
Follow OpenAPI 3.1 standard to define all required aspects of the service API.

## API Design Review
Systematically review API specs to ensure they meet project and industry standards.

## Test Planning
Step-by-step procedure for authoring a test plan with traceability and coverage targets.

## API Contract Check
Step-by-step procedure to ensure backend code matches the agreed API contract.

## Frontend Development
Step-by-step procedure for building, integrating, and committing a React frontend application.

## Test Result Tracking
Procedure for recording test results and managing defect traceability.

## Defect Triage
Methodology for evaluating test failures and managing defect assignment.

## User Acceptance Testing
Follow a structured UAT process to validate system readiness and stakeholder acceptance.

## Staging Deployment
Step-by-step method for deploying the application to a staging environment.

## Smoke Testing
Run core functionality tests to quickly validate deployment health.

## Production Monitoring and Alerting
Step-by-step playbook for post-deployment monitoring and alerting in production.



## Where to write generated artefacts (output layout)

All spec/doc artefacts MUST be written to these paths (replace `{feature}` with a kebab-case slug of the feature):

- **requirements** → `specs/{feature}/requirements.md`
- **user_stories** → `specs/{feature}/user-stories.md`
- **design** → `specs/{feature}/design.md`
- **tasks** → `specs/{feature}/tasks.md`
- **test_plan** → `specs/{feature}/test-plan.md`
- **architecture** → `docs/architecture/`
- **adr** → `docs/architecture/decisions/adr-{nnn}.md`
- **operations** → `docs/operations/`
