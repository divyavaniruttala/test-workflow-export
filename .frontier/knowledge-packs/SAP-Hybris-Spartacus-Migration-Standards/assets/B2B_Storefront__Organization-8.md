# B2B Storefront (Organization)

# B2B Storefront (Organization)

If any storefront is B2B, use the Spartacus **Organization** feature set (`@spartacus/organization`).

## What it covers
- **Units** (org hierarchy), **users & roles**, **cost centers**, **budgets**.
- **Order approval workflows** for orders exceeding budget/limits.
- **Quotes**, **scheduled replenishment**, **requisition / quick order**, **saved carts**, bulk/CSV order import.
- **My Company** account-management UIs.

## Rules
- Enable the org library **only on B2B sites** — it is heavy; never ship it to B2C.
- Model org hierarchy and roles on the backend (OCC) first; the storefront reflects it.
- Approval flows are **backend-driven**; the storefront surfaces state — keep logic server-side.
- Re-establish punchout / procurement integrations via OCC + the right extensions.

## Migration note
Accelerator B2B add-ons (organization add-on, approvals) map to the organization library — migrate to it and reconcile the OCC org endpoints rather than rebuilding.
