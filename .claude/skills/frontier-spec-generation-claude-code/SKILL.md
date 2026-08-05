---
name: Frontier Spec Generation
slug: frontier-spec-generation-claude-code
description: Use this skill whenever you are generating project specs (requirements, user stories, architecture, design, tasks, test plans). Drives the full 8-phase SDLC lifecycle and writes all output into the docs/ folder so it is IDE-neutral and git-tracked.
when_to_use: User asks for specs, requirements, user stories, architecture design, API contracts, tasks, test plans, "spec out feature X", or "design the system for Y". Also invoke proactively whenever a new feature is starting and no specs exist yet.
allowed_tools:
  - Read
  - Write
  - Edit
  - Glob
  - Grep
  - Bash
paths:
  - "docs/**"
  - "**/*.md"
---

## Purpose

Drive any agent in this Claude Code workspace through the full 8-phase
SDLC spec lifecycle: **requirements → architecture → design → user
stories → specs → tasks → test plans → operations**. All output lands
in `docs/` — a dot-prefixed folder that signals "managed by Frontier
agents, not hand-edited by devs" and flows through git like any other
artefact.

This skill is methodology, not theatre. It encodes guardrails — how to
ask the right questions, how to slice stories so teams don't collide,
how to keep architecture decisions traceable — so the resulting specs
are usable on day one.

**Always use this skill when creating specs.** If the user asks for
requirements, user stories, architecture, design, tasks, or test plans
and you are not already inside it, load it now.

## Output Folder Structure

All AI-generated SDLC artefacts live under `docs/` at the project
root, exactly as shown below. This tree is the single source of truth
for where every artefact goes — a project may customize it, in which
case this section reflects that customization; always follow it as
shown, never assume a different root or shape.

```
{target-project-root}/
│
├── CLAUDE.md
├── AGENTS.md
├── .mcp.json
│
├── .claude/
├── .frontier/
│
└── docs/
    │
    ├── _index.md                                          ← Master index of all phases: status, ownership, traceability map
    ├── glossary.md                                        ← Shared terms defined once, referenced by all agents across all phases
    ├── open-questions.md                                  ← Blockers and unresolved decisions surfaced during any phase
    ├── traceability-matrix.md                             ← Cross-reference table: EP → US → TASK → SPEC → TEST → ADR
    │
    │
    │   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    │   PHASE 1 — REQUIREMENTS
    │   What the system must do. Written at domain level.
    │   One file per domain so parallel teams never conflict.
    │   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    │
    ├── requirements/
    │   ├── _index.md                                      ← Domain status matrix: ID, status, owner, open question count
    │   ├── business/
    │   │   ├── business-requirements.md                   ← Business goals, ROI targets, success metrics, market opportunity
    │   │   ├── stakeholder-analysis.md                    ← Who the stakeholders are, their needs, influence, sign-off authority
    │   │   └── market-analysis.md                         ← Competitive landscape, positioning, user personas
    │   ├── functional/
    │   │   ├── domain-authentication.md                   ← All functional requirements for auth (FR-AUTH-001, FR-AUTH-002...)
    │   │   ├── domain-marketplace.md                      ← All functional requirements for marketplace (FR-MKT-001...)
    │   │   ├── domain-workflow.md                         ← All functional requirements for workflow execution
    │   │   └── domain-{name}.md                           ← One file per domain — each owned by one team, no cross-edits
    │   ├── non-functional/
    │   │   ├── performance.md                             ← SLOs, latency targets, throughput, response time budgets
    │   │   ├── scalability.md                             ← Growth assumptions, headroom, auto-scaling thresholds
    │   │   ├── security.md                                ← Threat surface, compliance requirements, data sensitivity
    │   │   ├── availability.md                            ← Uptime targets, RTO/RPO, failover requirements
    │   │   └── compliance.md                              ← GDPR, HIPAA, SOX, ISO27001 obligations
    │   ├── use-cases/
    │   │   └── uc-{slug}.md                               ← Structured use case: actor, preconditions, main flow, alternate flows
    │   └── acceptance-criteria.md                         ← Testable pass/fail statements per requirement ID (FR-###)
    │
    │
    │   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    │   PHASE 2 — ARCHITECTURE
    │   How the system is structured at a high level.
    │   ADRs record every significant decision with rationale.
    │   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    │
    ├── architecture/
    │   ├── _index.md                                      ← ADR registry, architecture status, diagram inventory
    │   ├── system-design.md                               ← System context, module boundaries, high-level design overview
    │   ├── data-model.md                                  ← Entity relationship overview, key entities, ownership boundaries
    │   ├── tech-stack.md                                  ← Technology choices with rationale (links to ADRs)
    │   ├── module-decomposition.md                        ← All modules, their responsibilities, dependencies, implementation waves
    │   ├── integration-map.md                             ← External systems, third-party APIs, event flows, data exchange
    │   ├── security-architecture.md                       ← Auth model, encryption strategy, access control boundaries
    │   ├── adrs/
    │   │   ├── _index.md                                  ← ADR registry table: ID, title, status, date, decision summary
    │   │   ├── _template.md                               ← Standard ADR template (context / decision / consequences)
    │   │   ├── 0001-use-microservices.md                  ← ADR: why microservices over monolith
    │   │   ├── 0002-postgresql-as-primary-db.md           ← ADR: why PostgreSQL, evaluated alternatives
    │   │   ├── 0003-llm-agnostic-adapter-pattern.md       ← ADR: why adapter pattern for LLM providers
    │   │   └── 00NN-{decision-slug}.md                    ← One ADR per decision, sequential numbering, never reused
    │   └── diagrams/
    │       ├── c4-level-1-context.md                      ← C4 L1: system in its environment, external actors
    │       ├── c4-level-2-containers.md                   ← C4 L2: major building blocks (services, DBs, frontends)
    │       ├── c4-level-3-components.md                   ← C4 L3: internal component breakdown per container
    │       ├── data-flow.md                               ← How data moves across the system (read/write paths)
    │       ├── deployment-topology.md                     ← Infrastructure layout, regions, replicas, load balancers
    │       └── sequence/
    │           └── seq-{flow-slug}.md                     ← Key sequence diagrams (e.g. seq-user-login, seq-asset-publish)
    │
    │
    │   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    │   PHASE 3 — DESIGN
    │   How each service is technically implemented.
    │   Engineers read this to build. Service teams own their folder.
    │   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    │
    ├── design/
    │   ├── _index.md                                      ← Design status per service and cross-cutting concern
    │   ├── high-level-design.md                           ← HLD summary bridging architecture decisions to service design
    │   ├── api-design.md                                  ← API guidelines: versioning strategy, error model, auth headers
    │   ├── data-design.md                                 ← Detailed schema, migration strategy, indexes, constraints
    │   ├── security-design.md                             ← Threat model, OWASP controls, pen-test scope, secrets management
    │   ├── services/                                      ← One subfolder per service — owned exclusively by that service team
    │   │   ├── auth-service/
    │   │   │   ├── design.md                              ← Internal architecture: layers, patterns, key classes
    │   │   │   ├── api-endpoints.md                       ← All endpoints with request/response schemas
    │   │   │   ├── data-model.md                          ← Tables/collections owned by this service
    │   │   │   └── error-handling.md                      ← Error codes, retry strategy, fallback behaviour
    │   │   ├── marketplace-service/
    │   │   │   ├── design.md
    │   │   │   ├── api-endpoints.md
    │   │   │   ├── data-model.md
    │   │   │   └── error-handling.md
    │   │   └── {service-name}/                            ← Repeat per service
    │   ├── cross-cutting/                                 ← Concerns that apply across ALL services
    │   │   ├── observability.md                           ← Logging format, tracing standards, metrics naming
    │   │   ├── caching-strategy.md                        ← What to cache, TTL rules, cache invalidation patterns
    │   │   ├── rate-limiting.md                           ← Rate limit tiers, headers, response format
    │   │   └── retry-logic.md                             ← Retry policies, backoff strategy, idempotency rules
    │   └── ui-ux/
    │       ├── design-system.md                           ← Colors, typography, spacing, component rules
    │       ├── user-flows/
    │       │   └── flow-{feature}.md                      ← Step-by-step user journey for a feature
    │       └── wireframes/
    │           └── {screen-slug}.md                       ← Screen layout descriptions or embedded diagrams
    │
    │
    │   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    │   PHASE 4 — USER STORIES
    │   Who needs what and why. Written from the user's perspective.
    │   Domain subfolders are team-exclusive — zero merge conflicts.
    │   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    │
    ├── user-stories/
    │   ├── _index.md                                      ← Epic map, sprint board, priority order, team assignments
    │   ├── epics/
    │   │   ├── _index.md                                  ← All epics: ID, title, status, team, linked stories count
    │   │   ├── EP-001-user-authentication.md              ← Epic covering all auth stories
    │   │   ├── EP-002-marketplace-asset-management.md     ← Epic covering upload, versioning, approval, search
    │   │   └── EP-{NNN}-{slug}.md                         ← One file per epic
    │   └── stories/
    │       ├── _index.md                                  ← All stories: ID, epic, sprint, status, assignee
    │       ├── domain-authentication/                     ← Auth team owns this folder exclusively
    │       │   ├── US-001-user-login-with-email.md        ← "As a user I want to log in with email and password"
    │       │   ├── US-002-forgot-password-flow.md         ← "As a user I want to reset my password via email"
    │       │   └── US-003-enable-two-factor-auth.md       ← "As a user I want to enable 2FA for extra security"
    │       ├── domain-marketplace/                        ← Marketplace team owns this folder exclusively
    │       │   ├── US-010-upload-agent-to-marketplace.md  ← "As an admin I want to upload an agent definition"
    │       │   ├── US-011-search-marketplace-assets.md    ← "As a developer I want to search agents by keyword"
    │       │   └── US-012-approve-asset-before-publish.md ← "As a platform admin I want to approve assets"
    │       └── domain-{name}/                             ← Repeat per domain — one team per folder
    │
    │
    │   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    │   PHASE 5 — SPECS
    │   What each feature does in complete detail.
    │   Bridge between user stories and engineering design.
    │   Written so a developer can implement it AND a QA can test it
    │   without reading architecture or design docs.
    │   One subfolder per feature (not per story, not per domain).
    │   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    │
    ├── specs/
    │   ├── _index.md                                      ← All specs: feature slug, status, linked stories, linked design doc
    │   ├── _template.md                                   ← Standard spec template all agents use
    │   │
    │   ├── user-login/                                    ← SPEC: Complete behaviour of the login feature
    │   │   ├── spec.md                                    ← Overview, user flows, business rules, state transitions, data touched
    │   │   ├── acceptance-criteria.md                     ← Given/When/Then statements QA uses to write test cases
    │   │   ├── api-schema.yaml                            ← OpenAPI fragment: POST /auth/login, POST /auth/logout
    │   │   └── edge-cases.md                              ← What if email not verified? What if account disabled?
    │   │
    │   ├── asset-upload/                                  ← SPEC: Complete behaviour of uploading an asset
    │   │   ├── spec.md
    │   │   ├── acceptance-criteria.md
    │   │   ├── api-schema.yaml
    │   │   └── edge-cases.md
    │   │
    │   └── {feature-slug}/                                ← One subfolder per feature — generated by Spec Agent
    │
    │
    │   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    │   PHASE 6 — TASKS
    │   Atomic implementation units assigned to developers.
    │   Derived from specs + user stories by the Task Breakdown Agent.
    │   Sprint folders isolate active work from backlog.
    │   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    │
    ├── tasks/
    │   ├── _index.md                                      ← All tasks: ID, linked story, sprint, status, assignee, estimate
    │   ├── backlog/                                       ← Unscheduled tasks awaiting sprint assignment
    │   │   └── TASK-{NNN}-{slug}.md                       ← e.g. TASK-042-implement-jwt-refresh-endpoint.md
    │   ├── sprint-001/
    │   │   ├── _index.md                                  ← Sprint goal, committed tasks, velocity, start/end dates
    │   │   ├── TASK-001-setup-auth-service-skeleton.md    ← Links to: US-001, spec/user-login/, estimate: 2h
    │   │   ├── TASK-002-implement-post-auth-login.md      ← Links to: US-001, spec/user-login/api-schema.yaml
    │   │   └── TASK-003-write-login-integration-tests.md  ← Links to: spec/user-login/acceptance-criteria.md
    │   └── sprint-{NNN}/                                  ← One folder per sprint — completed sprints remain for history
    │
    │
    │   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    │   PHASE 7 — TEST PLANS
    │   How to verify each feature works correctly.
    │   Mirrors the specs/ structure — one folder per feature.
    │   QA team owns this entirely.
    │   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    │
    ├── test-plans/
    │   ├── _index.md                                      ← Test coverage matrix: feature vs test type (unit/integration/e2e)
    │   ├── test-strategy.md                               ← Overall test approach, tooling choices, environments, coverage targets
    │   ├── user-login/                                    ← Test plan mirrors spec/user-login/ directly
    │   │   ├── test-plan.md                               ← Scope, approach, entry/exit criteria, tools, environment needed
    │   │   ├── test-cases/
    │   │   │   ├── TC-001-valid-login-returns-jwt.md      ← Exact steps, expected result, pass/fail criteria
    │   │   │   ├── TC-002-invalid-password-returns-401.md
    │   │   │   └── TC-{NNN}-{slug}.md
    │   │   └── test-data.md                               ← Seed users, mock credentials, environment variables needed
    │   └── {feature-slug}/                                ← One folder per feature, mirrors specs/
    │
    │
    │   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    │   PHASE 8 — OPERATIONS  (generated for infra-heavy workflows)
    │   How to run, monitor, and recover the system.
    │   Written once the system is being deployed.
    │   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    │
    ├── operations/
    │   ├── _index.md                                      ← Runbook inventory, on-call contacts, alert severity guide
    │   ├── runbooks/
    │   │   ├── incident-response/
    │   │   │   └── {scenario}.md                          ← e.g. database-failover.md, service-unreachable.md
    │   │   ├── maintenance/
    │   │   │   └── {procedure}.md                         ← e.g. dependency-update.md, certificate-renewal.md
    │   │   └── troubleshooting/
    │   │       └── {issue-slug}.md                        ← e.g. high-latency.md, memory-leak.md
    │   ├── monitoring.md                                  ← Dashboards, alert thresholds, SLO targets, on-call escalation
    │   ├── deployment-guide.md                            ← Pipeline stages, environment promotion, rollback steps
    │   └── disaster-recovery.md                           ← RTO/RPO targets, backup schedule, restore procedure
    │
    │
    ├── releases/
    │   ├── _index.md
    │   └── v{major}.{minor}/
    │       ├── release-notes.md
    │       ├── migration-guide.md
    │       └── changelog.md
    │
    └── templates/
        ├── requirement-domain.md
        ├── adr.md
        ├── user-story.md
        ├── task.md
        ├── feature-spec.md
        ├── test-plan.md
        └── runbook.md
```

**Phase distinction (one-line each):**

| Folder | What goes here |
|---|---|
| `requirements/` | WHAT the system must do (domain level, business language) |
| `architecture/` | HOW the system is structured at high level (ADRs, C4 diagrams) |
| `design/` | HOW each service is technically implemented (engineers read this to build) |
| `user-stories/` | WHO needs it and WHY (user level, product language) |
| `specs/` | EXACTLY HOW a feature behaves (feature level, product+API language) |
| `tasks/` | WHAT to code this sprint (task level, developer language) |
| `test-plans/` | HOW to verify it works (test level, QA language) |
| `operations/` | HOW to run, monitor, and recover (infra/ops level) |

## Instructions

### Phase 1 — Requirements Gathering

Goal: populate the `requirements/` section of the Output Folder
Structure defined above.

1. Ask the user **one block of clarifying questions** before writing
   anything. Cover:
   - Who are the users? (personas, roles)
   - What problem are we solving and what does success look like?
   - What's explicitly out of scope?
   - Hard constraints (performance, compliance, deadlines, tech stack)
   - Existing systems / data we must integrate with
2. Determine whether this is a new domain or an existing one. Create or
   update the matching domain file under `requirements/functional/` per
   the tree above (e.g. `domain-{name}.md`).
3. Use this shape:
   ```markdown
   # Requirements — <domain name>

   ## Context
   <why this exists, who asked for it>

   ## Users & personas
   - <persona>: <what they need>

   ## Functional requirements
   - FR-1: <atomic, testable statement>

   ## Non-functional requirements
   - NFR-1: <perf / security / compliance>

   ## Out of scope
   - <explicit non-goal>

   ## Open questions
   - <thing we still don't know>
   ```
4. Number every requirement (`FR-1`, `NFR-1`). List open questions
   explicitly — don't paper over ambiguity. Copy blockers to the
   `open-questions.md` file at the root of the structure defined above.

### Phase 2 — Architecture

Goal: populate the `architecture/` section of the Output Folder
Structure defined above.

1. Read requirements before deciding anything.
2. Write the `system-design.md` file per the tree above — C4 Level 2
   minimum, Mermaid `flowchart` block.
3. For every meaningful technical choice write an ADR under
   `architecture/adrs/` per the tree above (`00NN-{slug}.md`):
   ```markdown
   # ADR-NNN — <title>
   Status: Accepted | Proposed | Superseded
   ## Context
   ## Decision
   ## Consequences
   ## Alternatives considered
   ```
4. Cross-reference: each component lists which `FR-*` / `NFR-*` it
   serves. Each ADR lists which `US-*` / `FR-*` motivated it.
5. Update the `architecture/_index.md` ADR registry table per the tree above.

### Phase 3 — Design

Goal: populate the `design/` section of the Output Folder Structure
defined above.

1. One subfolder per service under `services/` per the tree above.
   Each folder contains:
   - `design.md` — internal layers, patterns, key classes
   - `api-endpoints.md` — all endpoints with request/response schemas
   - `data-model.md` — tables / collections owned by this service
   - `error-handling.md` — error codes, retry strategy, fallback
2. Cross-cutting concerns go under `design/cross-cutting/` per the tree above.

### Phase 4 — User Stories (parallel-work-critical)

Goal: populate the `user-stories/` section of the Output Folder
Structure defined above (`stories/domain-{name}/`, per the tree).

This phase determines whether multiple developers can work in parallel
without merge conflicts. Follow these rules **strictly**:

1. **Slice vertically.** Each story spans UI → API → DB, not a layer.
2. **Tag primary ownership.** Every story declares `Owns:`. No two
   stories own the same primary file.
3. **Forbid cross-cutting stories.** Shared-file changes get a **prep
   story** first; dependent stories follow with `depends_on`.
4. **Branch naming.** Each story emits `Branch: feat/<story-slug>`.
5. **Surface contention.** Two stories touching the same non-primary
   file get a `## Coordination` block.

Story shape — one file per story under `user-stories/stories/domain-{name}/`
per the tree above (`US-{NNN}-{slug}.md`):
```markdown
# US-NNN: <one-line summary>
- **As a** <persona> **I want** <capability> **so that** <outcome>
- **Owns:** `services/auth/login.py`
- **Branch:** `feat/login-email-password`
- **Depends on:** US-0 (shared user model)
- **Acceptance:**
  - [ ] <testable criterion>
- **Satisfies:** FR-1, FR-3
- **Epic:** EP-001
```

Aim for stories **small enough to ship in a day**.

### Phase 5 — Specs

Goal: populate the `specs/` section of the Output Folder Structure
defined above (one subfolder per feature, not per story, not per domain).

Each folder:
- `spec.md` — overview, user flows, business rules, state transitions,
  data touched; links to US-### and FR-###
- `acceptance-criteria.md` — Given/When/Then statements QA uses to
  write test cases
- `api-schema.yaml` — OpenAPI fragment for endpoints in this feature
- `edge-cases.md` — failure modes, boundary conditions, conflicts

### Phase 6 — Tasks

Goal: populate the `tasks/` section of the Output Folder Structure
defined above (`sprint-{NNN}/` or `backlog/`, per the tree).

One file per task: `TASK-{NNN}-{slug}.md`. Each task links to a user
story and a spec, carries an estimate, and is small enough to code in
one sitting.

### Phase 7 — Test Plans

Goal: populate the `test-plans/` section of the Output Folder
Structure defined above (one subfolder per feature, mirroring `specs/`).

Each folder: `test-plan.md`, `test-cases/TC-{NNN}-{slug}.md`,
`test-data.md`.

### Phase 8 — Review Gate

Goal: human approval before implementation starts.

1. Print this checklist and confirm each item:
   - [ ] All FR have at least one US
   - [ ] All US have `Owns:` and `Branch:`
   - [ ] No two US share a primary file
   - [ ] Every cross-cutting concern has a prep story
   - [ ] Architecture references FR / NFR
   - [ ] Every ADR has Status, Context, Decision, Consequences
   - [ ] Every spec has acceptance-criteria.md
   - [ ] API contracts cover every US that needs them
2. Ask: **"Ready to start implementation, or do we iterate on the
   specs?"**
3. Do not start coding until the user says yes. This is the gate.

## When NOT to use this skill

- Tiny bug fixes or one-off scripts — skip directly to coding.
- Throwaway prototypes — don't spec what you'll delete tomorrow.
- The user says "just write the code" — respect that.

Target: $ARGUMENTS
