---
description: "Step 8 — Test, Review, and Validate Security, Responsiveness, and Compliance: Conduct comprehensive testing for functionality, security, responsiveness, and regulatory compliance. Validate review and rating system, data privacy…"
---

Objective: Ensure the online food ordering app is secure, fully functional, responsive, and compliant with privacy regulations before release, meeting all business and engineering objectives.

Sub-tasks:
1. Retrieve the latest codebase and test plan from Azure DevOps Repos.
2. Author and execute comprehensive test cases covering all functional requirements, security controls, responsiveness (across devices), and regulatory compliance (privacy, data handling, consent flows).
3. Validate the review and rating system for correctness, abuse prevention, and data privacy.
4. Perform automated and manual security scans (e.g., OWASP Top 10, input validation, authentication/authorization checks).
5. Conduct UI responsiveness tests using browser/device emulators and accessibility tools.
6. Document all test results, issues, and remediation actions in the test plan artifact.
7. Initiate and enforce code review via Azure DevOps Pull Requests, ensuring all code is reviewed and approved before merge.
8. Verify that all compliance requirements (privacy, consent, data residency) are met and documented.
9. Block release until all tests pass, code reviews are complete, and compliance is verified.

Tools & Techniques: Azure DevOps Repos/Boards for code, test management, and PR enforcement; automated test runners; security scanning tools; browser/device emulators; compliance checklists.

Output: Save the updated and validated test plan as 'specs/online-food-ordering-app/test-plan.md', including test results, code review records, and compliance verification.

Definition of Done: All tests (functional, security, responsiveness, compliance) pass; code reviews are complete and approved in Azure DevOps; compliance is verified and documented; the test plan artifact is updated and ready for release.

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

- All tests pass, code reviews are complete, and compliance is verified before release.

## Next Step

This is the final step. The workflow is complete.
