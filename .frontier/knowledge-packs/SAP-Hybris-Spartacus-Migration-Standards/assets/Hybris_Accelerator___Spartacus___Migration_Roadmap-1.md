# Hybris Accelerator → Spartacus — Migration Roadmap

# Hybris Accelerator → Spartacus — Migration Roadmap

## Conceptual shift
| Accelerator (old) | Spartacus (new) |
|---|---|
| JSP + tag libraries, server-rendered | Angular components (client + SSR) |
| Spring MVC controllers / facades in Java | OCC v2 REST calls from the storefront |
| Storefront extension you fork & edit | npm libraries you configure & extend |
| Add-ons (`*addon`) | Feature libraries + custom Angular libraries |
| SmartEdit + CMS | Same CMS, mapped to Angular components |
| Session-based server state | NgRx client state + OCC |

## Phase 1 — Assess & inventory (do not skip)
- Build a **spreadsheet of every customisation** — this becomes the migration backlog: JSP pages, custom controllers, add-ons, custom facades/populators, storefront JS, custom CMS component types.
- For each item record: business purpose, OCC coverage (does an endpoint exist?), complexity, priority.
- **Minimum Commerce version 1905** for the simplified API layer; ideally upgrade to **2211/latest** first.

## Phase 2 — OCC / API strategy
- **Expose everything via OCC first.** Migration is two-sided: storefront **and** the OCC surface.
- Treat migration as a chance to **improve OCCv2**: streamline existing calls, remove unused endpoints, add purpose-built endpoints for components.
- For components with **no suitable OCC endpoint**, build a **custom OCC extension**; prioritise by criticality on a roadmap.

## Phase 3 — Phased build (never big-bang)
- Start with a **walking skeleton**: home, PLP, PDP, cart, login/register, checkout happy-path.
- Migrate **page-by-page / component-by-component**, expanding outward.
- Map each custom **CMS component type** to an Angular component (`cmsComponents`).
- Migrate add-ons to feature libraries / custom libraries — do not rebuild ad-hoc.

## Phase 4 — Validation
- Replace mock interceptors with **live OCC**.
- **Regression test against JSP output**; **parallel-run** JSP and Spartacus for A/B comparison before cutover.
- **Lighthouse** profiling (Core Web Vitals) + **accessibility audit**.

## Phase 5 — Cutover & monitor
- Cut traffic over per-site/per-region; monitor **Core Web Vitals and conversion**.
- **Decommission JSP infrastructure only after a stability period.**

## Common pitfalls
- Forking Spartacus like you forked the Accelerator → kills upgradability.
- Forgetting the OCC side → custom features silently have no API.
- Porting server-session logic that should now be client/OCC state.
- Big-bang cutover with no parallel run.
- Lifting Accelerator CSS wholesale instead of re-mapping to theme tokens.
