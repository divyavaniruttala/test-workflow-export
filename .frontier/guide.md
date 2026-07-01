# Application Library Management System SDLC — Claude Code Guide
A structured 12-step SDLC workflow for designing and building a greenfield application library management system, integrating with Azure DevOps and Confluence for traceability and automation.

## Setup

1. Open your project in the terminal.
2. Start Claude Code by running:
   ```
   claude
   ```
   or open the Claude Code IDE extension in your editor.
3. Ensure you are in the correct project directory before proceeding.

## Available commands

| Type   | Name                                         | Invocation form                                   |
|--------|----------------------------------------------|---------------------------------------------------|
| Agent  | Staging Deployment Orchestrator              | @staging_deployment_orchestrator                  |
| Agent  | BMad Developer Agent (Amelia)                | @bmad-agent-dev                                   |
| Agent  | Conduct User Acceptance Testing Agent        | @conduct_user_acceptance_testing_agent            |
| Agent  | Plan Testing Strategy Agent                  | @plan_testing_strategy_agent                      |
| Agent  | BMad Analyst Agent (Mary)                    | @bmad-agent-analyst                               |
| Agent  | Conduct Integration Testing Agent            | @conduct_integration_testing_agent                |
| Agent  | Conduct Unit Testing Agent                   | @conduct_unit_testing_agent                       |
| Agent  | BMad Architect Agent (Winston)               | @bmad-agent-architect                             |
| Skill  | Requirements Gathering                       | /requirements_gathering_skill                     |
| Skill  | User Persona Definition                      | /user_persona_definition_skill                    |
| Skill  | Stakeholder Interview Facilitation           | /stakeholder_interview_facilitation_skill         |
| Skill  | System Design Specification                  | /system_design_specification_skill                |
| Skill  | User Story Authoring                         | /user_story_authoring_skill                       |
| Skill  | Acceptance Criteria Authoring                | /acceptance_criteria_authoring_skill              |
| Skill  | Architecture Decision Documentation          | /architecture_decision_documentation_skill        |
| Skill  | API Specification                            | /api_specification_skill                          |
| Skill  | API Design Review                            | /api_design_review_skill                          |
| Skill  | Test Planning                                | /test_planning_skill                              |
| Skill  | API Contract Check                           | /api_contract_check_skill                         |
| Skill  | Frontend Development                         | /frontend_development_skill                       |
| Skill  | Test Result Tracking                         | /test_result_tracking_skill                       |
| Skill  | Defect Triage                                | /defect_triage_skill                              |
| Skill  | User Acceptance Testing                      | /user_acceptance_testing_skill                    |
| Skill  | Staging Deployment                           | /staging_deployment_skill                         |
| Skill  | Smoke Testing                                | /smoke_testing_skill                              |
| Skill  | Production Monitoring and Alerting           | /production_monitoring_and_alerting_skill         |

## Workflow playbook

### Step 1: Conduct Stakeholder Discovery Workshop

This step involves engaging with key stakeholders (librarians, administrators, IT) to understand their needs, pain points, and workflows. You will document user personas, high-level goals, and compliance requirements, ensuring traceability in Confluence.

**Execute:**
1. In Claude Code chat, type `/conduct-stakeholder-discovery-workshop` and submit.
2. When prompted, invoke the agent and relevant skills:
   - `@bmad-agent-analyst`
   - `/requirements_gathering_skill`
   - `/user_persona_definition_skill`
   - `/stakeholder_interview_facilitation_skill`

```text
@bmad-agent-analyst
Please conduct a stakeholder discovery workshop for the application library management system. Use /requirements_gathering_skill, /user_persona_definition_skill, and /stakeholder_interview_facilitation_skill to engage with librarians, administrators, and IT stakeholders. Document key user personas, high-level goals, and compliance requirements, and ensure all findings are traceable in Confluence.
```

**Next step:** [Step 2: Draft System Design Specification](#step-2-draft-system-design-specification)

---

### Step 2: Draft System Design Specification

Here, you will create a detailed system design document, outlining architecture, microservices, data flow, integration points, technology stack, security, and scalability. The design should be stored in the designated artifact path.

**Execute:**
1. In Claude Code chat, type `/draft-system-design-specification` and submit.
2. Invoke the agent and skill:
   - `@bmad-agent-architect`
   - `/system_design_specification_skill`

```text
@bmad-agent-architect
Draft a comprehensive system design specification for the library management system. Use /system_design_specification_skill to outline architecture, microservices boundaries, data flow, integration points, technology stack choices, security, and scalability strategies. Store the final document in the designated artifact path.
```

**Next step:** [Step 3: Define User Stories and Acceptance Criteria](#step-3-define-user-stories-and-acceptance-criteria)

---

### Step 3: Define User Stories and Acceptance Criteria

Break down requirements into actionable user stories for core modules (cataloging, member management, lending, reporting), each with clear acceptance criteria. Track these in Azure DevOps for implementation planning.

**Execute:**
1. In Claude Code chat, type `/define-user-stories-and-acceptance-criteria` and submit.
2. Invoke the agent and skills:
   - `@bmad-agent-analyst`
   - `/user_story_authoring_skill`
   - `/acceptance_criteria_authoring_skill`

```text
@bmad-agent-analyst
Define user stories and acceptance criteria for the library management system. Use /user_story_authoring_skill and /acceptance_criteria_authoring_skill to cover modules like book cataloging, member management, lending workflows, and reporting. Ensure each story is tracked in Azure DevOps.
```

**Next step:** [Step 4: Create Architecture Decision Record](#step-4-create-architecture-decision-record)

---

### Step 4: Create Architecture Decision Record

Document key architecture decisions (e.g., microservices, database, authentication) in an ADR following the project format. Store the ADR for future governance.

**Execute:**
1. In Claude Code chat, type `/create-architecture-decision-record` and submit.
2. Invoke the agent and skill:
   - `@bmad-agent-architect`
   - `/architecture_decision_documentation_skill`

```text
@bmad-agent-architect
Create an Architecture Decision Record (ADR) for the library management system. Use /architecture_decision_documentation_skill to document decisions on microservices, database selection, authentication mechanisms, and store the ADR in the designated directory.
```

**Next step:** [Step 5: Develop API Specifications](#step-5-develop-api-specifications)

---

### Step 5: Develop API Specifications

Define OpenAPI 3.1 specifications for each core service, detailing endpoints, schemas, and error handling. Store API specs in the correct design artifact and link them in Azure DevOps.

**Execute:**
1. In Claude Code chat, type `/develop-api-specifications` and submit.
2. Invoke the agent and skills:
   - `@bmad-agent-architect`
   - `/api_specification_skill`
   - `/api_design_review_skill`

```text
@bmad-agent-architect
Develop OpenAPI 3.1 specifications for all core services (catalog, members, lending, notifications) of the library management system. Use /api_specification_skill and /api_design_review_skill to detail endpoints, request/response schemas, and error handling. Store the specs in the appropriate artifact and link them in Azure DevOps work items.
```

**Next step:** [Step 6: Write Test Plan](#step-6-write-test-plan)

---

### Step 6: Write Test Plan

Prepare a comprehensive test plan covering unit, integration, and end-to-end scenarios. Include test data requirements, coverage targets, and traceability to user stories.

**Execute:**
1. In Claude Code chat, type `/write-test-plan` and submit.
2. Invoke the agent and skill:
   - `@plan_testing_strategy_agent`
   - `/test_planning_skill`

```text
@plan_testing_strategy_agent
Write a comprehensive test plan for the library management system. Use /test_planning_skill to cover unit, integration, and end-to-end scenarios, including test data requirements, coverage targets, and traceability to user stories. Store the plan in the test plan artifact.
```

**Next step:** [Step 7: Implement Core Backend Services](#step-7-implement-core-backend-services)

---

### Step 7: Implement Core Backend Services

Develop backend microservices for catalog, member management, and lending workflows using the chosen stack. Ensure alignment with API specs and architecture decisions, and push code to Azure DevOps.

**Execute:**
1. In Claude Code chat, type `/implement-core-backend-services` and submit.
2. Invoke the agent and skill:
   - `@bmad-agent-dev`
   - `/api_contract_check_skill`

```text
@bmad-agent-dev
Implement the core backend microservices for catalog management, member management, and lending workflows. Use /api_contract_check_skill to ensure alignment with API specifications and architecture decisions. Push the code to Azure DevOps.
```

**Next step:** [Step 8: Build Frontend Application](#step-8-build-frontend-application)

---

### Step 8: Build Frontend Application

Develop the React-based frontend, implementing screens for catalog browsing, member management, lending, and admin dashboards. Integrate with backend APIs and commit code to Azure DevOps.

**Execute:**
1. In Claude Code chat, type `/build-frontend-application` and submit.
2. Invoke the agent and skill:
   - `@bmad-agent-dev`
   - `/frontend_development_skill`

```text
@bmad-agent-dev
Build the React-based frontend application for the library management system. Use /frontend_development_skill to implement catalog browsing, member management, lending operations, and admin dashboards. Integrate with backend APIs and commit the code to Azure DevOps.
```

**Next step:** [Step 9: Perform Unit and Integration Testing](#step-9-perform-unit-and-integration-testing)

---

### Step 9: Perform Unit and Integration Testing

Execute unit and integration tests for backend and frontend, ensuring coverage of all features and edge cases. Track results and issues in Azure DevOps, updating the test plan as needed.

**Execute:**
1. In Claude Code chat, type `/perform-unit-and-integration-testing` and submit.
2. Invoke both agents in parallel using the Claude Task tool:
   - `@conduct_unit_testing_agent`
   - `@conduct_integration_testing_agent`
3. Use the following skills:
   - `/test_result_tracking_skill`
   - `/defect_triage_skill`

```text
@conduct_unit_testing_agent
@conduct_integration_testing_agent
Perform unit and integration testing for both backend and frontend components of the library management system. Use /test_result_tracking_skill and /defect_triage_skill to ensure all core features and edge cases are tested, and track results and issues in Azure DevOps. Update the test plan as needed.
```

**Note:** Run `@conduct_unit_testing_agent` and `@conduct_integration_testing_agent` in parallel using the Claude Task tool.

**Next step:** [Step 10: Conduct User Acceptance Testing](#step-10-conduct-user-acceptance-testing)

---

### Step 10: Conduct User Acceptance Testing

Organize UAT sessions with librarians and administrators to validate the system against requirements and user stories. Capture feedback, record acceptance results, and log issues in Azure DevOps.

**Execute:**
1. In Claude Code chat, type `/conduct-user-acceptance-testing` and submit.
2. Invoke the agent and skill:
   - `@conduct_user_acceptance_testing_agent`
   - `/user_acceptance_testing_skill`

```text
@conduct_user_acceptance_testing_agent
Conduct user acceptance testing (UAT) with librarians and administrators for the library management system. Use /user_acceptance_testing_skill to validate that the system meets documented requirements and user stories. Capture feedback, record acceptance results, and log any issues in Azure DevOps.
```

**Next step:** [Step 11: Deploy to Staging Environment](#step-11-deploy-to-staging-environment)

---

### Step 11: Deploy to Staging Environment

Deploy the system to a staging environment mirroring production using Azure DevOps CI/CD. Perform smoke tests and validate deployment success.

**Execute:**
1. In Claude Code chat, type `/deploy-to-staging-environment` and submit.
2. Invoke the agent and skills:
   - `@staging_deployment_orchestrator`
   - `/staging_deployment_skill`
   - `/smoke_testing_skill`

```text
@staging_deployment_orchestrator
Deploy the library management system to the staging environment using Azure DevOps CI/CD pipelines. Use /staging_deployment_skill and /smoke_testing_skill to perform smoke tests and validate deployment success.
```

**Next step:** [Step 12: Release to Production and Monitor](#step-12-release-to-production-and-monitor)

---

### Step 12: Release to Production and Monitor

Deploy the system to production using blue-green or canary strategies via Azure DevOps. Monitor system health, error rates, and user activity, and set up alerting for critical issues.

**Execute:**
1. In Claude Code chat, type `/release-to-production-and-monitor` and submit.
2. Invoke the agent and skill:
   - `@bmad-agent-dev`
   - `/production_monitoring_and_alerting_skill`

```text
@bmad-agent-dev
Release the library management system to production using blue-green or canary deployment strategies via Azure DevOps. Use /production_monitoring_and_alerting_skill to monitor system health, error rates, and user activity, and establish alerting for critical issues.
```

**Workflow complete.**

---

## Coding standards

No coding guidelines are specified for this workflow. If guidelines are added, they will be loaded automatically by Claude Code.

## Project context

For full project context, see `.frontier/project-context.md` and any private documentation in `.frontier/docs/`.