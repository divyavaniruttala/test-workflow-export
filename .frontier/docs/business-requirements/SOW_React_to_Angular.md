# Statement of Work — Frontend Framework Migration: React to Angular

**Project:** Frontier — React → Angular Port
**Source:** `/frontend/shell` (React 18 + Vite)
**Target:** `react-to-angular/frontier-angular` — Angular host app + remotes, split by domain (micro-frontend architecture; supersedes the single-app target originally scoped here — see Section 5)
**Backend:** Unchanged — same APIs, same database

---

## 1. Purpose

The Frontier platform's frontend is currently implemented in React. This
Statement of Work defines the scope, approach, and acceptance criteria for
re-implementing the frontend in Angular — with pixel- and behavior-identical
output — while leaving the backend (Python microservices, PostgreSQL, all
REST APIs) completely untouched. The Angular application is built as a new,
isolated project and does not modify the existing React codebase.

## 2. Objectives

- Recreate the agreed set of screens in Angular with identical fields,
  labels, validation, error/empty/loading states, and API behavior.
- Match the visual design exactly — colors, banners, gradients, icons,
  spacing, badges, modals — using the same design tokens as the source.
- Preserve all authentication, authorization, and multi-tenant (three-tier:
  Platform / Customer / Project) behavior unchanged.
- Zero changes to backend services, database schema, or API contracts.
- Every screen outside the agreed scope remains reachable via the navigation
  (as a clearly labeled "not yet ported" placeholder) rather than a broken
  link, so the migrated app is safe to run standalone at any point.

## 3. Scope of Work

### In scope
- Full application shell (host app): login (SSO), break-glass admin login,
  sign-out, access-pending, workspace selector, three-tier sidebar navigation,
  header, footer, breadcrumbs, dashboard, remote-loading shell
- One or more Angular remote apps, split by domain, consumed by the host via
  the federation mechanism chosen in Section 5
- Every screen in the application (~91 routes across all tiers — see Section 4),
  each assigned to exactly one remote (or the host/shared lib, if cross-cutting)
- Shared UI component library and shared singleton services (auth, session,
  workspace, permission) consumed by the host and every remote — never
  duplicated per remote
- Route guards enforcing existing role/tier rules, consistent across host
  and all remotes
- Version alignment of the Angular/framework runtime across host and every
  remote, verified at both dev and production build
- Graceful host degradation if a remote is unreachable at runtime (network
  failure, bad deploy) — the rest of the host must remain usable

### Out of scope
- Any backend, database, or infrastructure change
- New features, redesigns, or UX improvements beyond 1:1 parity
- Automated test suite authoring (manual + build verification only, this pass)
- Production deployment / CI-CD pipeline changes

## 4. Deliverables — Screens by Tier

Full route inventory pulled directly from the source `App.tsx`. 9 screens
already delivered under the prior scope are marked ✅; the remainder are
this SOW's incremental scope.

Per-screen remote assignment (which Angular remote each screen is built in)
is determined by the migration workflow's screen-to-remote mapping step, not
fixed here — the domain groupings below are a starting reference, not a
binding remote boundary. The authoritative assignment is tracked in the
build checklist produced during migration.

| Tier | Area | Screens |
|---|---|---|
| **Any (logged in)** | General | Dashboard, Profile, Admin Dashboard, Shield Admin, Observability, Token & Cost, Asset List/Detail/Contextualize, Audit Logs — 10 screens |
| **Platform** | Customers/Projects | ✅ All Customers, ✅ Onboard Customer — 2 screens |
| **Platform** | Admin | Platform Users, Feature Flags, Workflow Guidelines, Configuration — 4 screens |
| **Platform** | Marketplace | Dashboard, Import, Staging, Review Queue, Enhance — 5 screens |
| **Platform** | Context Engine | Context Types (+form), Platform Setup (+form), Platform Layout, Blueprints (+form) — 7 screens |
| **Platform** | Intelligence | List, Project Intelligence, New, Detail, Edit, Add from Library — 6 screens |
| **Platform** | Knowledge Base | List, New, Detail — 3 screens |
| **Platform** | Workflow Builder | Platform Generator, Editor, Export Preview, Export — 4 screens |
| **Platform + Customer** | Projects/Context | ✅ All Projects, Customer Context, Customer Autofill Preview, Customer Blueprint Setup — 4 screens |
| **Customer** | Team/Marketplace | Customer Users, Marketplace Selections, Marketplace Browse — 3 screens |
| **Customer** | Estimates | ✅ My Projects, ✅ New Project, ✅ All Estimates, New Estimate, Estimate Detail — 5 screens |
| **Project** | Team | Project Users, Team & Organization — 2 screens |
| **Project** | Marketplace | ✅ Browse, Enrich, Add Assets, Review Queue — 4 screens |
| **Project** | Context/Onboarding | Onboarding, Detailed, Merged, Documents, Repo Scan, Confluence Import, ✅ Connections, Autofill Preview, Framework, ✅ Layout — 10 screens |
| **Project** | Execution | Autonomous Delivery, Workflow Generator, Editor, Export Preview, Export, Enrich — 6 screens |
| **Any** | Misc | Generator v2 (unscoped), FAQ, Docs (8 sub-pages) — 10 screens |

## 5. Technical Approach

| Area | Approach |
|---|---|
| Framework | Angular (latest stable), standalone components, native control-flow syntax |
| Application topology | Micro-frontend: one host app + N remotes split by domain, mirroring the source's existing package boundaries. No working federation setup exists on the source side to migrate from — this is new design, built fresh for the Angular target |
| Federation mechanism | Native Federation or Module Federation via a custom builder — selected before scaffolding, applied identically across host and all remotes |
| Shared dependencies | Auth/session/workspace/permission services and the shared UI kit live in a shared lib, singleton-consumed by host and every remote — never duplicated per remote |
| Version alignment | Angular/RxJS/zone.js versions pinned identically across host and every remote; verified at dev build and re-verified against the production build specifically |
| State management | Signal-based singleton services mirroring the source's store pattern 1:1 |
| Styling | Same CSS/Tailwind config and design tokens copied verbatim from source |
| API layer | Same REST endpoints, same request/response contracts, dev-proxy to the existing backend — no mocked data |
| Routing | Lazy-loaded routes per remote; host resolves route-to-remote mapping; guards enforce the same auth/role/tier rules as source, consistently across host and remotes |
| Remote failure handling | Host degrades gracefully if a remote is unreachable at runtime — defined fallback for that remote's routes, rest of host stays usable |
| Dev orchestration | Documented port allocation for host + each remote; single script starts all of them together |
| Delivery method | Screen-by-screen within each remote, build-verified (full-project type-check, not just router-reachable) after every screen; live-verified against the real backend before sign-off |

## 6. Assumptions & Dependencies

- The existing backend remains running and reachable throughout the
  engagement; no backend code is authored as part of this SOW.
- A test account with the required role/tier access is available for live
  verification of every in-scope screen.
- The OAuth/SSO redirect URI is environment-fixed (specific port); the
  Angular dev server must run on that same port to test real SSO end-to-end.
- Design tokens (colors, fonts, spacing) are sourced directly from the
  existing codebase's config files, not redrawn from screenshots.

## 7. Acceptance Criteria

| # | Criterion |
|---|---|
| AC-1 | Production build completes with zero errors |
| AC-2 | All screens render with real backend data, zero console errors |
| AC-3 | Every field, label, validation rule, and error message matches the source exactly |
| AC-4 | Visual output (colors, banners, spacing, icons) matches the source exactly |
| AC-5 | Login (real SSO and break-glass admin) works end-to-end against the live backend |
| AC-6 | Sidebar shows every navigation item from the source; non-migrated items route to a labeled placeholder, never a broken link |
| AC-7 | No changes exist anywhere in the backend repository as a result of this work |
| AC-8 | Any deviation from 1:1 fidelity is documented explicitly with rationale — none are silent |

## 8. Known Risks & Constraints

- Some source screens have significantly larger private dependency trees
  than their own file size suggests — sizing must include imported
  components/API clients, not just the page file, or estimates will be wrong.
- Screens gated behind a tier/role the available test account doesn't hold
  cannot be live-verified without a role change — flagged explicitly rather
  than worked around by altering access control.
- Minor visual defects may surface late (e.g. spacing/layout gaps) even when
  the build is clean — build success is necessary but not sufficient proof
  of pixel parity.
- Angular/RxJS/zone.js version mismatch between host and a remote is the
  most common real-world micro-frontend failure mode — it can build cleanly
  and still break silently at runtime, not at compile time. Version
  alignment must be checked as its own gate, not assumed from a green build.
- A remote unreachable or down at runtime is a new failure class this
  architecture introduces — the host must be explicitly tested against a
  remote failure, not just the happy path where every remote is healthy.
- Running a host plus multiple remotes locally multiplies the number of
  dev-server ports and processes in play — plan port allocation and startup
  orchestration up front to avoid collisions.
- Choosing this micro-frontend topology carries real operational cost
  (federation setup, version-pinning discipline, remote-failure handling)
  that a single-app port does not. That cost is being paid deliberately for
  a stated reason (see Section 5), not assumed to be free because it builds.

## 9. Reporting

On completion, a status report is delivered stating: what was built vs.
scoped-but-not-built (broken down per remote), which screens were
live-verified with real data vs. build-verified only, any fidelity
deviations with rationale, cross-remote integration status (host-to-remote
navigation, remote-failure fallback behavior), version-alignment status at
the production build, and a single completion percentage against the full
application's total screen count (~91 routes) — noting the actual
script-verified count if it differs from this figure.

---

**Prepared by:** Engineering
**Reviewed by:** _______________