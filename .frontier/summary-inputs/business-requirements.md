# Business Requirements

### SOW_React_to_Angular

**Source file:** `.frontier/docs/business-requirements/SOW_React_to_Angular.md`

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