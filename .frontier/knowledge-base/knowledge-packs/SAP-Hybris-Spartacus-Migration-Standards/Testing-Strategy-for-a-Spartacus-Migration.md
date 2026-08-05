# Testing Strategy for a Spartacus Migration

# Testing Strategy for a Spartacus Migration

A large migration needs a test net so component-by-component conversion stays safe.

## Layers
- **Unit tests** (Jest) for component classes, facades, adapters/**normalizers** — especially the OCC mapping logic where migration bugs hide.
- **Component/template tests** for CMS-mapped components (render + key interactions).
- **E2E** (Cypress/Playwright) for critical journeys: home -> PLP -> PDP -> cart -> checkout -> order; login/register; B2B approval.
- **OCC contract checks**: verify custom endpoints return the shape the adapters assume.
- **SSR checks**: key pages render server-side; TransferState prevents double-fetch.

## Migration-specific rules
- **Write the test against the Accelerator behaviour first** (the acceptance criteria), then migrate the component until it passes — preserves business logic.
- Add tests per migrated component **before merge**; treat coverage of migrated areas as a gate.
- **Regression vs JSP** and **parallel A/B run** before cutover; **Lighthouse** + **accessibility** audits each release.
- Test each **context** (language/currency/base-site) for multi-region storefronts.

## Definition of done for a migrated component
Rendered via CMS mapping - data via facade/OCC - i18n externalised - themed via tokens - SSR-safe - `OnPush` - unit + E2E covered - no Spartacus source fork.
