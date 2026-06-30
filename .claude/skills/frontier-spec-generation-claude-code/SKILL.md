---
name: Frontier Spec Generation
slug: frontier-spec-generation-claude-code
description: Use this skill whenever you are generating project specs (requirements, user stories, architecture, API contracts). Ensures specs are written in a parallel-work-friendly style so multiple developers can build in parallel without merge conflicts.
when_to_use: User asks for specs, requirements, user stories, architecture design, API contracts, "spec out feature X", or "design the system for Y". Also invoke proactively whenever a new feature is starting and no specs exist yet.
allowed_tools:
  - Read
  - Write
  - Edit
  - Glob
  - Grep
  - Bash
paths:
  - ".claude/specs/**"
  - "**/*.md"
---

## Purpose

Drive any agent in this Claude Code workspace through the full spec
lifecycle for a new feature or project: **requirements gathering →
user stories → architecture design → API contracts → review**. Output
lands in `.claude/specs/` so it lives next to the code and flows
through git like any other artefact.

This skill is methodology, not theatre. It encodes guardrails — how to
ask the right questions, how to slice stories so teams don't collide,
how to keep architecture decisions traceable — so the resulting specs
are usable on day one.

**Always use this skill when creating specs.** If the user asks for
requirements, user stories, architecture, or API contracts and you
are not already inside it, load it now.

## Instructions

### Phase 1 — Requirements Gathering

Goal: produce `.claude/specs/01-requirements.md`.

1. Ask the user **one block of clarifying questions** before writing
   anything. Cover:
   - Who are the users? (personas, roles)
   - What problem are we solving and what does success look like?
   - What's explicitly out of scope?
   - Hard constraints (performance, compliance, deadlines, tech stack)
   - Existing systems / data we must integrate with
2. After the user answers, draft the requirements doc using this
   shape:
   ```markdown
   # Requirements — <feature name>

   ## Context
   <why this exists, who asked for it>

   ## Users & personas
   - <persona>: <what they need>

   ## Functional requirements
   - FR-1: <atomic, testable statement>
   - FR-2: ...

   ## Non-functional requirements
   - NFR-1: <perf / security / compliance>

   ## Out of scope
   - <explicit non-goal>

   ## Open questions
   - <thing we still don't know>
   ```
3. Number every requirement (`FR-1`, `NFR-1`) so user stories and
   architecture decisions can reference them later.
4. List **open questions** explicitly. Don't paper over ambiguity.

### Phase 2 — User Stories (the parallel-work-critical phase)

Goal: produce `.claude/specs/02-user-stories.md`.

This is the phase that determines whether multiple developers can work
in parallel without merge conflicts. Follow these rules **strictly**:

1. **Slice vertically.** Each story spans a thin column of the system
   (UI → API → DB), not a horizontal layer. "Add login button" is
   horizontal; "User can log in with email + password" is vertical.
2. **Tag primary ownership.** Every story declares its primary file or
   module in an `Owns:` line. **No two stories own the same primary
   file.** If two stories want the same file, one of them is wrong —
   split or merge.
3. **Forbid cross-cutting stories.** A story that touches shared files
   (config, base models, type definitions, shared utils) gets split:
   create a **prep story** that establishes the shared shape first,
   then dependent stories follow sequentially in `depends_on`.
4. **Branch naming.** Each story emits a `Branch: feat/<story-slug>`
   line so devs work isolated.
5. **Surface contention.** When two stories must touch the same
   non-primary file (e.g. both add a route to the same router file),
   add a `## Coordination` block at the bottom of the doc listing the
   conflict and the recommended sequencing.

Story shape:
```markdown
### US-1: <one-line summary>
- **As a** <persona> **I want** <capability> **so that** <outcome>
- **Owns:** `services/auth/login.py`
- **Branch:** `feat/login-email-password`
- **Depends on:** US-0 (shared user model)
- **Acceptance:**
  - [ ] <testable criterion>
  - [ ] <testable criterion>
- **Satisfies:** FR-1, FR-3
```

Aim for stories **small enough to ship in a day**. If a story takes
more than a day, split it.

### Phase 3 — Architecture Design

Goal: produce `.claude/specs/03-architecture.md` plus one
`.claude/specs/adr/ADR-NNN-<slug>.md` per non-trivial decision.

1. Read the requirements + user stories before deciding anything.
2. Sketch the architecture as **C4 Level 2 (Containers)** at minimum.
   Use a Mermaid `flowchart` block. Don't draw class diagrams.
3. For every meaningful technical choice (DB engine, async framework,
   auth pattern, deployment target), write a short ADR with this
   shape:
   ```markdown
   # ADR-001 — <title>
   Status: Accepted | Proposed | Superseded
   ## Context
   ## Decision
   ## Consequences
   ## Alternatives considered
   ```
4. Cross-reference: each architectural component lists which `FR-*` /
   `NFR-*` it serves. Each ADR lists which `US-*` / `FR-*` motivated
   it.

### Phase 4 — API Contracts

Goal: produce `.claude/specs/04-api-contracts.md` (or
`.openapi.yaml` if the project is OpenAPI-shaped, `.proto` for gRPC,
or event-schema files for event-driven systems).

1. Pick the format that matches the project's existing style. Don't
   invent a new one.
2. Every endpoint / message lists the user story it implements
   (`Implements: US-3`).
3. For HTTP: include path, method, request shape, response shape,
   error shapes, auth requirement.
4. For events: include topic, schema, producers, consumers, retry /
   ordering semantics.
5. **Contract-first.** Generate this doc *before* code, not after.

### Phase 5 — Review

Goal: human approval before code starts.

1. Print this checklist and confirm each item:
   - [ ] All FR have at least one US
   - [ ] All US have an `Owns:` and a `Branch:`
   - [ ] No two US share a primary file
   - [ ] Every cross-cutting concern has a prep story
   - [ ] Architecture references FR / NFR
   - [ ] Every ADR has Status, Context, Decision, Consequences
   - [ ] API contracts cover every US that needs them
2. Ask the user explicitly: **"Ready to start implementation, or do
   we iterate on the specs?"**
3. Do not start coding until the user says yes. This is the gate.

## Output Format

All spec files are committed to `.claude/specs/`:

```
.claude/specs/
├── 01-requirements.md
├── 02-user-stories.md
├── 03-architecture.md
├── 04-api-contracts.md           (or 04-api-contracts.openapi.yaml)
└── adr/
    ├── ADR-001-<slug>.md
    └── ADR-002-<slug>.md
```

Append a short pointer block to `CLAUDE.md` (create the file if it
doesn't exist) so future Claude Code sessions discover the specs:

```markdown
## Specs
Specs for this project live in `.claude/specs/`. Read them before
starting any new feature work.
```

## When NOT to use this skill

- Tiny bug fixes or one-off scripts — skip directly to coding.
- Throwaway prototypes — don't spec what you'll delete tomorrow.
- The user says "just write the code" — respect that.

Target: $ARGUMENTS
