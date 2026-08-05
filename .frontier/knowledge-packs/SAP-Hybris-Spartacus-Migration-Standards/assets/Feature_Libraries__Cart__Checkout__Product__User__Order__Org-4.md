# Feature Libraries (Cart, Checkout, Product, User, Order, Org)

# Spartacus Feature Libraries

Functionality ships as installable **feature libraries**. Import only what a site needs; lazy-load where possible.

## Key libraries
- **@spartacus/product** — PDP, variants, reviews, image zoom, references.
- **@spartacus/cart** — cart, saved cart, quick order, import/export.
- **@spartacus/checkout** — base + scheduled replenishment + B2B variants.
- **@spartacus/user** — profile, account, address book, consents.
- **@spartacus/order** — history, details, returns, reorder.
- **@spartacus/organization** — B2B: units, roles, cost centers, budgets, approvals.
- **storefinder, asm, smartedit, tracking, cds, pickup-in-store, epd-visualization** — add as needed.

## Usage rules
- **Add via schematics**: `ng add @spartacus/<feature>` — wires module, styles, i18n and SSR consistently.
- **Lazy-load** feature modules to keep the initial bundle small (SSR TTFB + mobile).
- Consume features through their **facades**, never internal services.
- Ship only what a site uses — a B2C site must not bundle the whole B2B org library.

## Migration mapping
- Map each Accelerator functional area (cart, checkout, account) to the matching feature library instead of rebuilding.
- Custom flows **extend** the feature lib (override a step component, add a checkout step) — never fork it.
