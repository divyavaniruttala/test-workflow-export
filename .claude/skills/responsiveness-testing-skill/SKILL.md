---
name: "responsiveness-testing-skill"
description: "Use when the user asks to verify the app's UI is responsive and accessible on all target platforms. Triggers on: responsiveness testing, cross-device UI validation, accessibility checks. Handles..."
user-invocable: true
---

> Project context: see `.frontier/project-context.md` for overall project background.

1. Identify the latest build or deployment of the online food ordering app (React/Angular frontend, mobile web, or PWA).
2. Use BrowserStack or Sauce Labs to launch automated cross-browser and cross-device tests. Target at least: Chrome, Firefox, Safari, and Edge on desktop; Chrome and Safari on iOS/Android mobile devices.
3. For each major UI flow (menu browsing, item selection, cart, checkout, order tracking, review submission), verify:
   - Layout adapts correctly to screen size and orientation.
   - Touch targets and controls are usable on mobile.
   - No horizontal scrolling or clipped content.
   - Images and text scale appropriately.
   - All interactive elements are accessible via keyboard navigation.
4. Run automated accessibility checks using axe-core or Lighthouse. Example: `npx axe http://localhost:3000` or `lighthouse http://localhost:3000 --only-categories=accessibility`.
5. Manually test at least one flow on a real mobile device and a desktop browser to catch device-specific issues not covered by emulators.
6. Document all issues found (screenshots, device/browser details, steps to reproduce) in Azure DevOps as bugs or tasks, referencing the specific UI component or flow.
7. Collaborate with frontend engineers to validate fixes and retest affected areas.
8. Generate a concise responsiveness test report summarizing coverage, issues found, and resolution status. Attach this report to the relevant Azure DevOps work item or pull request for traceability.

Example invocation:  
`/responsiveness_testing_skill "v1.2.0 release candidate build"`

## Project Context Adaptations

### Alignment with Project Workflow

- This skill should be invoked during the "Test, Review, and Validate Security, Responsiveness, and Compliance" phase of the SDLC workflow for the online food ordering app.
- Responsiveness testing must explicitly include flows related to menu management, order tracking, review and rating submission, and data privacy controls, as these are core business objectives.
- Ensure that responsiveness and accessibility validation also covers any UI components handling privacy-related prompts or consent dialogs, in line with regulatory compliance requirements.

### Integration with Azure DevOps

- All responsiveness and accessibility test results, including screenshots and device/browser details, should be documented as Azure DevOps bugs or tasks.
- Attach the generated responsiveness test report to the corresponding Azure DevOps work item or pull request to support code review enforcement and traceability.

### Review and Collaboration

- Collaborate with both frontend engineers and compliance reviewers to ensure that any UI changes for responsiveness do not compromise data privacy controls or regulatory compliance features.
- Validate that any fixes for responsiveness issues are also reviewed for potential impacts on security and compliance.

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
