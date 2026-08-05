# Spartacus / Composable Storefront — Architecture Overview

# Spartacus / Composable Storefront — Architecture Overview

Spartacus (**SAP Composable Storefront**) is a lean, Angular-based, **headless** SPA that talks to SAP Commerce Cloud **exclusively through the OCC (Omni-Commerce Connect) v2 REST API**. It replaces the server-rendered Hybris **Accelerator** (JSP + tag-libs, tightly coupled to the platform).

## First principles
- **Decoupled & independently deployable.** The storefront ships and scales separately from commerce. On CCv2 the JS storefront and backend share a domain, so use **relative OCC URLs (empty `baseUrl`)** — no CORS.
- **Library-based, not a template you fork.** Spartacus ships as npm libraries (`@spartacus/*`). You **extend and configure**, never modify library source. This is the single biggest mindset shift from the Accelerator.
- **Configuration over code.** Routes, layout, OCC endpoints, and CMS component mappings are all declared via `provideConfig(...)`.
- **CMS-driven rendering.** Page structure comes from the backend CMS/SmartEdit as slots + components; Spartacus maps each **CMS component type -> Angular component** at runtime. Content managers change pages in SmartEdit with no redeploy.
- **NgRx state + OCC adapter layer.** Global state flows through NgRx; backend access flows through `Adapter -> Connector -> Facade`.
- **SSR-first.** Angular Universal SSR is standard for SEO and first paint.

## The four customisation levers (smallest first)
1. **Configuration** — change behaviour via config objects.
2. **Outlets** (`cxOutlet`) — inject/replace/wrap a template region without replacing a whole component.
3. **CMS component override** — map a CMS type to *your* Angular component.
4. **DI override** — swap a service/connector via Angular providers.

## Recommended workspace structure
```
mystore/
  apps/storefront/         # thin shell app (config only)
  libs/
    feature-<x>/           # each custom feature as its own Angular library
      src/{state,connectors,components,public-api.ts}
    shared/                # UI components, pipes, directives
    theme/                 # SCSS theme / brand tokens
  nx.json
```
Keep custom features in their own libraries with clean `public-api.ts` boundaries — mirrors Spartacus's own modular design and keeps upgrades safe.

## Golden rules
- **Never fork Spartacus source.** Customise via config, outlets, CMS mapping, DI.
- **Everything goes through OCC.** Accelerator logic that read the DB/Java services directly must become an OCC endpoint.
- **Prefer the smallest override** that achieves the need.
- Target a **recent Commerce version** before migrating (1905 is the practical minimum for the simplified API layer; **2211+ / latest preferred**).
