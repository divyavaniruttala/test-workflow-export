# Project Context — Demo
> **Customer:** Sonata Internal | **Project:** Demo  
> **Generated:** 2026-07-31 13:49 UTC | **Status:** Active | **Framework:** Frontier Context Framework

---

## Section 1 — Resolved Context

### Business Context

#### Business Objectives

```
Define the key business outcomes driving this engagement — e.g. reduce operational costs, modernise legacy systems, accelerate time-to-market, improve customer experience.
```

### Engineering

#### Development Approach

Standalone components.

#### Engineering Principles

```
Clean code with meaningful naming. Test coverage ≥ 80%. Code reviews mandatory before merge. No TODOs left in production. Continuous integration enforced on every commit.
```

#### Technology Stack

```
Angular 17+ (latest LTS). TypeScript 5 with strict mode. Angular Material or PrimeNG as the component library. RxJS 7+ for reactive patterns. NgRx (complex apps) or Angular Signals + Services (standard apps) for state management. Angular HttpClient with interceptors for API calls. Karma + Jasmine (default) or Jest + Spectator for testing. Cypress or Playwright for E2E. Angular CLI for project scaffolding and build.
```

### Quality

#### Performance Expectations

```
API response time p95 ≤ 500 ms at nominal load. System availability ≥ 99.5% uptime excluding agreed maintenance windows. All services load-tested to 2× expected peak traffic before go-live. Degraded-mode behaviour defined and tested — the system must operate at reduced capacity under partial failure rather than failing completely. Performance budgets agreed at design time, not tuned post-launch.

Storefront page load: < 1.5s at p95 (Google Core Web Vitals: LCP < 2.5s). Checkout API: < 500ms response at p99. Auto-scale to handle 50x normal traffic during peak sale events (Diwali, Black Friday, end-of-season). Search results: < 300ms. Order confirmation email: < 30s after payment confirmation. 99.95% availability for checkout and payment flows.

Core Web Vitals: LCP < 2.5s, INP < 200ms, CLS < 0.1. Lazy loading for all feature routes. OnPush change detection strategy for all presentational components. Angular signals for fine-grained reactivity where appropriate. Bundle size tracked in CI — alert on > 10% increase. Zone.js performance impact assessed — evaluate zoneless mode in Angular 18+.
```

#### Quality Expectations

```
Unit test coverage ≥ 80% on all new code. Integration tests cover every critical user journey end-to-end. Acceptance tests written by the team and signed off by the customer Product Owner before each release. Zero known Critical or High defects permitted in production at any point. Defects found in production are prioritised above new feature work until resolved.

Checkout flow end-to-end tested across all payment methods and devices before release. Load testing to 3x anticipated peak load before every major sale event. Payment integration tested in sandbox for all card types and failure scenarios. Returns and refund flows tested for all fulfilment scenarios. Accessibility: WCAG 2.1 AA compliance for the storefront.

Unit test coverage >= 80% for services and components (non-trivial logic). Angular ESLint (not TSLint — deprecated) with strict rules in CI. Accessibility: Angular CDK a11y module for focus management and ARIA attributes. WCAG 2.1 AA compliance tested with axe-core. Bundle budget enforced in angular.json — build fails on budget overage. Lighthouse CI for performance regression detection.
```

### AI Governance

#### AI Governance

```
AI operates within Sonata Responsible AI framework. All autonomous decisions are explainable and auditable. No personally identifiable information processed without explicit consent and data residency controls in place.
```

#### Human Approval Gates

```
Critical AI-driven decisions require human sign-off before execution. All autonomous deployments must pass through designated approval gates. Escalation path defined for out-of-policy outputs.
```

#### responsible AI policy

It should follow the guidelines

---

## Section 2 — Project Summary

## Project Overview
The project will build a proof-of-concept (POC) tool-schema routing layer for an internal LLM agent platform at [Company Name]. The goal is to enable the agent to receive only the schemas of tools relevant to each user question, rather than all available tool schemas, thereby improving efficiency and accuracy as the tool catalog scales.

## Objectives & Success Criteria
- Demonstrate that selective schema routing (top-2/top-3 tools) reduces input tokens and latency compared to the all-schemas baseline.
- Maintain or improve tool-selection accuracy and end-to-end agent task success.
- Achieve zero exposure of unauthorized tool schemas via permission filtering.
- Achieve retrieval recall@3 ≥ [90]% on the test set.
- Achieve ≥ [40]% input-token reduction vs. baseline.
- Provide reproducible evaluation results across all required metrics.

## Scope
### In Scope
- Design and implementation of five modules:
  - Tool Embeddings (vectorization and indexing)
  - Tool Classification (mapping questions to tools/categories)
  - Top-K Tool Retrieval (configurable k, ranked results)
  - Schema Compression (lossless reduction of schema tokens)
  - Permission Filtering (role-based tool access)
- Evaluation harness for controlled A/B/C testing and metric reporting.
- Results dashboard/report with comparison tables and charts.
- Configuration for sensitivity analysis (vary k, compression, retrieval strategy).
- Documentation and knowledge transfer.

### Out of Scope
- Production hardening, high availability, autoscaling, multi-region deployment.
- Full enterprise IAM integration (stubbed policy set only).
- UI beyond minimal results/inspection view.
- Migration of live production traffic.

## Key Stakeholders

| Role               | Responsibility                               | Organisation     |
|--------------------|----------------------------------------------|------------------|
| Product Owner      | Requirements, acceptance, test-set approval   | [Company Name]   |
| Technical Lead     | Architecture review, module approval          | [Company Name]   |
| End Users          | Provide test questions, validate outcomes     | [Company Name]   |
| Agent Platform Dev | Integration support, tool schema provision    | [Company Name]   |

## Deliverables
1. Solution Design Document (architecture, module design, evaluation methodology)
2. POC Codebase (modules M1–M5 + evaluation harness, setup instructions)
3. Deployed POC (sandbox pipeline with configurable arms)
4. Evaluation Report (full A/B/C results, methodology, raw logs)
5. Recommendations Report (findings, failure-mode analysis, roadmap, config recommendations)
6. Demo & Handover (live demo, knowledge-transfer sessions)

## Timeline & Milestones
- Discovery & Design: Weeks 1–2
- Build: Weeks 2–4
- Evaluation: Weeks 5–6
- Reporting & Handover: Weeks 6–7

## Technical Constraints & Assumptions
- Sandbox environment provided by [Company].
- Tool schemas, permission policy set, and test questions supplied by [Company].
- Agent model for evaluation specified by [Company] (e.g., Claude Sonnet); embedding model proposed by vendor, approved by [Company].
- Synthetic or anonymized data only; no production or customer data used.
- [Company] technical POC available ≥ [4] hours/week.
- Permission rules supplied as a simple policy set for POC.
- Compression must be lossless for correct tool invocation.

## Risks & Dependencies
- Risk of poor retrieval performance on ambiguous or multi-tool queries.
- Risk that schema compression could break tool calls if not truly lossless.
- Dependency on timely provision of tool schemas, permission policies, and test questions from [Company].
- Dependency on access to LLM API and embedding models.
- Risk that permission filtering may not be correctly implemented, leading to unauthorized schema exposure.
- Dependency on [Company] technical lead for reviews and approvals.

## Business Context
The Frontier platform's frontend, currently built in React, is being migrated to Angular using a micro-frontend architecture. The business goal is to achieve pixel- and behavior-identical parity with the existing UI, maintaining all authentication, authorization, and multi-tenant logic, while leaving backend APIs and data untouched. This migration addresses maintainability and scalability pain points, enabling domain-based separation and operational improvements without disrupting current backend services.

## Functional Capabilities

### Application Shell & Navigation
- FR-001: Rebuild the full application shell in Angular, including login (SSO), admin login, sign-out, access-pending, workspace selector, three-tier sidebar navigation, header, footer, breadcrumbs, dashboard, and remote-loading shell.
- FR-002: Sidebar must display all navigation items from the source; non-migrated screens route to a labeled placeholder, never a broken link (AC-6).

### Micro-Frontend Architecture
- FR-003: Implement one host Angular app and multiple remote apps split by domain, using a federation mechanism (Native Federation or Module Federation via custom builder).
- FR-004: Each screen (~91 routes) is assigned to exactly one remote or the host/shared library.
- FR-005: Host must degrade gracefully if a remote is unreachable at runtime; defined fallback for that remote’s routes, rest of host remains usable.

### Shared Services & UI Library
- FR-006: Shared UI component library and singleton services (auth, session, workspace, permission) must be consumed by host and all remotes, never duplicated per remote.
- FR-007: Version alignment of Angular, RxJS, and zone.js across host and remotes; verified at dev and production build (AC-1).

### Authentication & Authorization
- FR-008: Preserve all authentication (real SSO and break-glass admin) and authorization logic, including three-tier multi-tenant structure (Platform / Customer / Project).
- FR-009: Route guards enforce existing role/tier rules, consistent across host and remotes.

### Screen Fidelity & Validation
- FR-010: Recreate all in-scope screens with identical fields, labels, validation, error/empty/loading states, and API behavior.
- FR-011: Match visual design exactly (colors, banners, gradients, icons, spacing, badges, modals) using the same design tokens as the source.
- FR-012: All screens must render with real backend data, zero console errors (AC-2).
- FR-013: Any deviation from 1:1 fidelity must be documented with rationale (AC-8).

### Routing & State Management
- FR-014: Lazy-loaded routes per remote; host resolves route-to-remote mapping.
- FR-015: Signal-based singleton services mirror the source’s store pattern 1:1.

### Dev Orchestration
- FR-016: Documented port allocation for host and each remote; single script starts all together.

### Acceptance Criteria
- AC-1: Production build completes with zero errors.
- AC-2: All screens render with real backend data, zero console errors.
- AC-3: Every field, label, validation rule, and error message matches the source exactly.
- AC-4: Visual output matches the source exactly.
- AC-5: Login works end-to-end against the live backend.
- AC-6: Sidebar shows every navigation item; non-migrated items route to labeled placeholder.
- AC-7: No changes to backend repository.
- AC-8: Any deviation from 1:1 fidelity is documented explicitly.

## Non-Functional Requirements

### Performance
- Production build must complete with zero errors (AC-1).
- All screens must render with real backend data and zero console errors (AC-2).

### Visual Fidelity
- Visual output (colors, banners, spacing, icons) must match the source exactly (AC-4).

### Reliability
- Host must remain usable if any remote is unreachable; defined fallback for affected routes.

### Version Alignment
- Angular, RxJS, and zone.js versions must be pinned identically across host and remotes; verified at dev and production build.

## User Roles

| Role               | Key Responsibilities                                      | Primary Needs                                  |
|--------------------|----------------------------------------------------------|------------------------------------------------|
| Platform Admin     | Manage platform users, feature flags, configuration      | Access to admin screens, reliable auth, full navigation |
| Customer Admin     | Manage customer users, projects, marketplace selections  | Access to customer/project screens, correct role enforcement |
| Project User       | Manage project assets, context, execution workflows      | Access to project-level screens, seamless navigation |
| General User       | Access dashboard, profile, knowledge base, audit logs    | Consistent UI, accurate data, secure authentication |

## Integration Points

- OAuth/SSO Provider (inbound): For authentication and session management.
- Existing REST APIs (outbound): For all data operations; contracts unchanged.
- Design token config files (inbound): For visual fidelity (colors, fonts, spacing).

## Key Data Entities

- User (with role/tier attributes)
- Customer
- Project
- Asset
- Estimate
- Workflow
- Knowledge Base Entry
- Audit Log
- Marketplace Item
- Context Type
- Blueprint

## Technical & Regulatory Constraints

- Must use Angular (latest stable), standalone components, native control-flow syntax.
- Micro-frontend topology: host + N remotes, with federation mechanism applied identically.
- Shared dependencies (auth/session/workspace/permission services, UI kit) must be singleton-consumed, not duplicated.
- No changes to backend, database, or API contracts.
- Styling must use same CSS/Tailwind config and design tokens as source.
- Dev server must run on environment-fixed port for SSO testing.
- Angular, RxJS, and zone.js versions must be pinned and aligned across host and remotes.
- No backend code or infrastructure changes permitted.

## Open Questions & Gaps

- Screens gated behind a tier/role not held by available test accounts cannot be live-verified without a role change; these must be flagged explicitly.

## Architecture Overview
The system is a modular, service-oriented architecture implemented as a set of Python (FastAPI) services orchestrated via Docker Compose. Its core design goal is to efficiently and securely route user questions to only the relevant tool schemas, filtered by user permissions, and inject those schemas into an LLM agent's context to minimize context size and maximize accuracy. The primary constraints are strict permission enforcement (zero-leakage of unauthorized schemas), offline-computed schema compression with correctness validation, and reproducibility of evaluation runs.

## Components & Responsibilities

| Component            | Responsibility                                                                                   | Technology                       |
|----------------------|--------------------------------------------------------------------------------------------------|-----------------------------------|
| Agent Gateway        | Receives user/test harness questions and user identity; orchestrates routing and agent execution | FastAPI                          |
| Tool-Schema Routing Layer | Core pipeline: embeds queries, classifies tools, filters by permission, retrieves top-k, compresses schemas, assembles context | FastAPI, Python                   |
| Tool Registry        | Stores tool definitions, schemas, and metadata                                                   | PostgreSQL                        |
| Vector Index         | Stores and serves vector embeddings for tools and queries                                        | pgvector or FAISS                 |
| Permission Policy Store | Stores static RBAC policies mapping roles to allowed tool IDs                                 | PostgreSQL                        |
| Tool Embedding (M1)  | Builds and maintains vector representations for tools; embeds queries at runtime                 | Embedding model (vendor-proposed) |
| Tool Classification (M2) | Classifies questions to tool categories/candidates using a two-tier approach                 | scikit-learn, small LLM           |
| Top-K Retriever (M3) | Ranks and selects top-k permitted tools using hybrid scoring and fallback policies               | Python                            |
| Schema Compressor (M4) | Compresses tool schemas offline, validates correctness, caches compressed forms                | Python                            |
| Permission Filter (M5) | Filters candidate tools by user permission before retrieval and at context assembly            | Python                            |
| Context Assembler    | Builds the final agent prompt/context with compressed schemas and question                       | Python                            |
| Tool Executor        | Dispatches agent tool calls to endpoints or deterministic stubs; validates calls                 | Python                            |
| Evaluation Harness   | Runs test sets across experiment arms, logs results, computes metrics, generates reports         | Python, Streamlit/static report   |
| Routing Logs/Metrics | Stores structured logs and metrics for observability and auditability                           | PostgreSQL                        |

## Technology Stack

| Layer         | Technology                   | Version/Notes                  |
|---------------|-----------------------------|-------------------------------|
| Frontend      | Streamlit or static report  | Dashboard/report (optional)   |
| Backend       | Python (FastAPI)            | 3.12                          |
| Database      | PostgreSQL                  |                               |
| Vector Index  | pgvector or FAISS           |                               |
| Message Queue | N/A                         |                               |
| Infrastructure| Docker Compose              | Sandbox only                  |
| Observability | Structured JSON logs        | Trace ID propagation          |
| CI            | GitHub Actions or Company CI|                               |

## Data Flow & Integration

- User or test harness submits a question and user identity to the Agent Gateway.
- Gateway forwards to the Tool-Schema Routing Layer, which:
  - Embeds the question (M1) and classifies it (M2).
  - Filters candidate tools by user permission (M5) using the Permission Policy Store.
  - Retrieves and ranks top-k permitted tools (M3) using the Vector Index and classifier signals.
  - Fetches compressed schemas (M4) from cache.
  - Assembles the context (Context Assembler) and passes it to the LLM Agent.
- LLM Agent executes, making tool calls via the Tool Executor (which uses deterministic stubs for POC).
- Logs and metrics are written to PostgreSQL for observability and evaluation.
- Offline: Tool Registry updates trigger embedding and compression jobs.
- External integrations:
  - LLM API (agent and judge): Outbound API calls.
  - Embedding API: Outbound API calls.
- Key data entities and ownership:
  - Tool, ToolEmbedding, CompressedSchema: Tool Registry, Vector Index, Schema Compressor.
  - PermissionPolicy: Permission Policy Store.
  - RoutingLog, AgentRunLog: Routing Layer/Evaluation Harness.

## Key Architectural Decisions

- **Permission filter runs pre-retrieval and is re-asserted at context assembly** — Ensures zero-leakage of unauthorized schemas, even under fallback widening.
- **Hybrid scoring (embeddings + classifier) with configurable fusion** — Improves retrieval accuracy on ambiguous/short queries; allows measurable comparison to embedding-only.
- **Schema compression is computed offline per schema version and validated by invocation tests** — Ensures runtime speed and correctness; tools failing validation ship uncompressed.
- **Executor validates tool calls against the full (uncompressed) schema** — Correctly attributes failures to compression vs. agent errors.
- **Baseline arm applies permission filtering** — Ensures experimental isolation of selection logic, not entitlement differences.
- **Deterministic tool stubs for evaluation** — Ensures consistent, automatable task-success judging.

## Security & Compliance Constraints

- **Authentication/Authorization:** Static RBAC model; permission filter enforced before retrieval and at context assembly. No schema is ever injected into agent context unless user is entitled.
- **Data Handling:** Sandbox only; no production or customer data.
- **Secrets Management:** Via environment variables or vault.
- **Auditability:** All permission filtering actions and outcomes are logged per request for zero-leakage verification.
- **Reliability:** Router hard-fails safe; never widens past entitlement on error.

## Known Constraints & Risks

- **Must run in a sandboxed Docker Compose environment; no Kubernetes or production hardening.**
- **Routing latency target:** ≤ 50 ms p95 (excluding LLM call).
- **Evaluation-scale throughput only; no autoscaling.**
- **Reproducibility:** Pinned model versions, fixed prompts/configs, seeded runs, versioned test set.
- **Compression failures:** Tools failing invocation-test validation are shipped uncompressed (fail-open to correctness).
- **Routing overhead:** Included in cost metrics; mitigated by offline compression and tiered classifier.
- **No fallback to broader tool set on router error for permissioning.**
- **Observability:** Structured JSON logs with trace IDs; all metrics and logs stored in PostgreSQL.
