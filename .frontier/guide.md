# Application Library Management System SDLC — Claude Code Guide
A structured 12-step SDLC workflow for designing and building a greenfield application library management system, integrating spec-driven development with Azure DevOps and Confluence for traceability and automation.

## Setup

1. Open your project in the terminal.
2. Start Claude Code by running:
   ```
   claude
   ```
   or open the Claude Code IDE extension in your editor.
3. Ensure you are in the root of the project repository.

## Available commands

| Type   | Name                                         | Invocation form                       |
|--------|----------------------------------------------|---------------------------------------|
| Agent  | Staging Deployment Orchestrator              | @staging_deployment_orchestrator      |
| Agent  | BMad Developer Agent (Amelia)                | @bmad-agent-dev                       |
| Agent  | Conduct User Acceptance Testing Agent        | @conduct_user_acceptance_testing_agent|
| Agent  | Plan Testing Strategy Agent                  | @plan_testing_strategy_agent          |
| Agent  | BMad Analyst Agent (Mary)                    | @bmad-agent-analyst                   |
| Agent  | Conduct Integration Testing Agent            | @conduct_integration_testing_agent    |
| Agent  | Conduct Unit Testing Agent                   | @conduct_unit_testing_agent           |
| Agent  | BMad Architect Agent (Winston)               | @bmad-agent-architect                 |
| Skill  | Requirements Gathering                       | /requirements_gathering_skill         |
| Skill  | User Persona Definition                      | /user_persona_definition_skill        |
| Skill  | Stakeholder Interview Facilitation           | /stakeholder_interview_facilitation_skill |
| Skill  | System Design Specification                  | /system_design_specification_skill    |
| Skill  | User Story Authoring                         | /user_story_authoring_skill           |
| Skill  | Acceptance Criteria Authoring                | /acceptance_criteria_authoring_skill  |
| Skill  | Architecture Decision Documentation          | /architecture_decision_documentation_skill |
| Skill  | API Specification                            | /api_specification_skill              |
| Skill  | API Design Review                            | /api_design_review_skill              |
| Skill  | Test Planning                                | /test_planning_skill                  |
| Skill  | API Contract Check                           | /api_contract_check_skill             |
| Skill  | Frontend Development                         | /frontend_development_skill           |
| Skill  | Test Result Tracking                         | /test_result_tracking_skill           |
| Skill  | Defect Triage                                | /defect_triage_skill                  |
| Skill  | User Acceptance Testing                      | /user_acceptance_testing_skill        |
| Skill  | Staging Deployment                           | /staging_deployment_skill             |
| Skill  | Smoke Testing                                | /smoke_testing_skill                  |
| Skill  | Production Monitoring and Alerting           | /production_monitoring_and_alerting_skill |

## Workflow playbook

### Step 1: Conduct Stakeholder Discovery Workshop

Engage with librarians, administrators, and IT to uncover needs, pain points, and workflows. Document user personas, goals, and compliance requirements in Confluence for traceability.

**Execute:**
1. In Claude Code chat, type: `/conduct-stakeholder-discovery-workshop`
2. When prompted, invoke the agent: `@bmad-agent-analyst`
3. Use the following skills as needed:
   - `/requirements_gathering_skill`
   - `/user_persona_definition_skill`
   - `/stakeholder_interview_facilitation_skill`

```text
@bmad-agent-analyst
Please conduct a stakeholder discovery workshop for the application library management system. Engage with librarians, administrators, and IT stakeholders to understand their core needs, pain points, and workflows. Document key user personas, high-level goals, and compliance requirements using Confluence for traceability. Use /requirements_gathering_skill, /user_persona_definition_skill, and /stakeholder_interview_facilitation_skill as needed.
```

**Next step:** [Step 2: Draft System Design Specification](#step-2-draft-system-design-specification)

---

### Step 2: Draft System Design Specification

Create a detailed system design document outlining architecture, microservices, data flow, integration points, technology stack, security, and scalability, and store it in the artifact path.

**Execute:**
1. In Claude Code chat, type: `/draft-system-design-specification`
2. Invoke the agent: `@bmad-agent-architect`
3. Use the skill: `/system_design_specification_skill`

```text
@bmad-agent-architect
Draft a detailed system design specification for the library management system. Outline the architecture, microservices boundaries, data flow, integration points, technology stack choices, security considerations, and scalability strategies. Store the design in the designated artifact path. Use /system_design_specification_skill.
```

**Next step:** [Step 3: Define User Stories and Acceptance Criteria](#step-3-define-user-stories-and-acceptance-criteria)

---

### Step 3: Define User Stories and Acceptance Criteria

Break down requirements into actionable user stories for core modules, each with clear acceptance criteria, and track them in Azure DevOps.

**Execute:**
1. In Claude Code chat, type: `/define-user-stories-and-acceptance-criteria`
2. Invoke the agent: `@bmad-agent-analyst`
3. Use the following skills:
   - `/user_story_authoring_skill`
   - `/acceptance_criteria_authoring_skill`

```text
@bmad-agent-analyst
Define user stories and acceptance criteria for the core modules of the library management system, including book cataloging, member management, lending workflows, and reporting. Each story should have clear acceptance criteria and be tracked in Azure DevOps. Use /user_story_authoring_skill and /acceptance_criteria_authoring_skill.
```

**Next step:** [Step 4: Create Architecture Decision Record](#step-4-create-architecture-decision-record)

---

### Step 4: Create Architecture Decision Record

Document key architecture decisions (e.g., microservices, database, authentication) in an ADR and store it for governance.

**Execute:**
1. In Claude Code chat, type: `/create-architecture-decision-record`
2. Invoke the agent: `@bmad-agent-architect`
3. Use the skill: `/architecture_decision_documentation_skill`

```text
@bmad-agent-architect
Create an Architecture Decision Record (ADR) documenting key decisions such as the use of microservices, database selection, and authentication mechanisms for the library management system. Store the ADR in the architecture decisions directory. Use /architecture_decision_documentation_skill.
```

**Next step:** [Step 5: Develop API Specifications](#step-5-develop-api-specifications)

---

### Step 5: Develop API Specifications

Define OpenAPI 3.1 specs for each core service, detailing endpoints, schemas, and error handling. Store and link specs in Azure DevOps.

**Execute:**
1. In Claude Code chat, type: `/develop-api-specifications`
2. Invoke the agent: `@bmad-agent-architect`
3. Use the following skills:
   - `/api_specification_skill`
   - `/api_design_review_skill`

```text
@bmad-agent-architect
Develop OpenAPI 3.1 specifications for each core service (catalog, members, lending, notifications) of the library management system. Detail endpoints, request/response schemas, and error handling standards. Store API specs in the appropriate design artifact and link them in Azure DevOps work items. Use /api_specification_skill and /api_design_review_skill.
```

**Next step:** [Step 6: Write Test Plan](#step-6-write-test-plan)

---

### Step 6: Write Test Plan

Prepare a comprehensive test plan covering unit, integration, and end-to-end scenarios, including test data, coverage, and traceability.

**Execute:**
1. In Claude Code chat, type: `/write-test-plan`
2. Invoke the agent: `@plan_testing_strategy_agent`
3. Use the skill: `/test_planning_skill`

```text
@plan_testing_strategy_agent
Write a comprehensive test plan for the library management system, covering unit, integration, and end-to-end scenarios. Include test data requirements, coverage targets, and traceability to user stories. Store the plan in the test plan artifact. Use /test_planning_skill.
```

**Next step:** [Step 7: Implement Core Backend Services](#step-7-implement-core-backend-services)

---

### Step 7: Implement Core Backend Services

Develop backend microservices for catalog, member, and lending workflows, pushing code to Azure DevOps and aligning with API specs and architecture.

**Execute:**
1. In Claude Code chat, type: `/implement-core-backend-services`
2. Invoke the agent: `@bmad-agent-dev`
3. Use the skill: `/api_contract_check_skill`

```text
@bmad-agent-dev
Implement the core backend microservices for catalog management, member management, and lending workflows using the chosen technology stack. Push code to Azure DevOps and ensure alignment with the API specifications and architecture decisions. Use /api_contract_check_skill.
```

**Next step:** [Step 8: Build Frontend Application](#step-8-build-frontend-application)

---

### Step 8: Build Frontend Application

Develop the React-based frontend, implementing screens for catalog, member, lending, and admin dashboards, integrating with backend APIs.

**Execute:**
1. In Claude Code chat, type: `/build-frontend-application`
2. Invoke the agent: `@bmad-agent-dev`
3. Use the skill: `/frontend_development_skill`

```text
@bmad-agent-dev
Build the React-based frontend application for the library management system. Implement screens for catalog browsing, member management, lending operations, and administrative dashboards. Integrate with backend APIs and commit code to Azure DevOps. Use /frontend_development_skill.
```

**Next step:** [Step 9: Perform Unit and Integration Testing](#step-9-perform-unit-and-integration-testing)

---

### Step 9: Perform Unit and Integration Testing

Execute unit and integration tests for backend and frontend, ensuring coverage of features and edge cases, and track results in Azure DevOps.

**Execute:**
1. In Claude Code chat, type: `/perform-unit-and-integration-testing`
2. Use the Claude Task tool to run the following agents in parallel:
   - `@conduct_unit_testing_agent`
   - `@conduct_integration_testing_agent`
3. Use the following skills as needed:
   - `/test_result_tracking_skill`
   - `/defect_triage_skill`

```text
@conduct_unit_testing_agent
@conduct_integration_testing_agent
Perform unit and integration testing for both backend and frontend components of the library management system. Ensure coverage of all core features and edge cases. Track test results and issues in Azure DevOps, updating the test plan as needed. Use /test_result_tracking_skill and /defect_triage_skill.
```

**Note:** Run both agents in parallel using the Claude Task tool for independent execution.

**Next step:** [Step 10: Conduct User Acceptance Testing](#step-10-conduct-user-acceptance-testing)

---

### Step 10: Conduct User Acceptance Testing

Organize UAT sessions with librarians and admins to validate requirements and user stories, capturing feedback and logging issues in Azure DevOps.

**Execute:**
1. In Claude Code chat, type: `/conduct-user-acceptance-testing`
2. Invoke the agent: `@conduct_user_acceptance_testing_agent`
3. Use the skill: `/user_acceptance_testing_skill`

```text
@conduct_user_acceptance_testing_agent
Conduct user acceptance testing (UAT) sessions with librarians and administrators to validate that the system meets documented requirements and user stories. Capture feedback, record acceptance results, and log any issues in Azure DevOps. Use /user_acceptance_testing_skill.
```

**Next step:** [Step 11: Deploy to Staging Environment](#step-11-deploy-to-staging-environment)

---

### Step 11: Deploy to Staging Environment

Deploy the system to a staging environment mirroring production using CI/CD pipelines, perform smoke tests, and validate deployment.

**Execute:**
1. In Claude Code chat, type: `/deploy-to-staging-environment`
2. Invoke the agent: `@staging_deployment_orchestrator`
3. Use the following skills:
   - `/staging_deployment_skill`
   - `/smoke_testing_skill`

```text
@staging_deployment_orchestrator
Deploy the application library management system to a staging environment that mirrors production, using automated CI/CD pipelines in Azure DevOps. Perform smoke tests and validate deployment success. Use /staging_deployment_skill and /smoke_testing_skill.
```

**Next step:** [Step 12: Release to Production and Monitor](#step-12-release-to-production-and-monitor)

---

### Step 12: Release to Production and Monitor

Deploy the system to production using blue-green or canary strategies via Azure DevOps. Monitor health, error rates, user activity, and set up alerting.

**Execute:**
1. In Claude Code chat, type: `/release-to-production-and-monitor`
2. Invoke the agent: `@bmad-agent-dev`
3. Use the skill: `/production_monitoring_and_alerting_skill`

```text
@bmad-agent-dev
Release the library management system to the production environment using blue-green or canary deployment strategies via Azure DevOps. Monitor system health, error rates, and user activity, and establish alerting for critical issues. Use /production_monitoring_and_alerting_skill.
```

**Workflow complete.**

---

## Coding standards

_No coding standards are specified for this workflow. If any are added, they will be loaded automatically by Claude Code._

## Project context

See `.frontier/project-context.md` for project context and `.frontier/docs/` for private documentation.