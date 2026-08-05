# C4 Diagramming Standard

# C4 Diagramming Standard

## The Four Levels
| Level | Audience | Shows |
|-------|----------|-------|
| L1 System Context | Anyone | Your system + users + external systems |
| L2 Container | Architects, developers | Deployable units (services, DBs, SPAs) |
| L3 Component | Developers | Components within one container |
| L4 Code | Developers | Classes, interfaces |

## Rules
- **Every box needs a label and a description** — a name alone is not enough
- **Arrows have labels** describing the relationship (protocol, data)
- **Consistent technology tags**: every container shows its tech stack
- **No abbreviations** in L1/L2 — use full names for external systems

## Mandatory Diagrams per Project
1. L1 System Context — created in Discovery, updated at every architecture change
2. L2 Container — created before implementation begins
3. L3 Component for each architecturally significant service

## Storage
- Diagrams stored as code (PlantUML/Mermaid) in `docs/architecture/`
- Rendered PNGs committed alongside source
