# Technology Evaluation Framework

# Technology Evaluation Framework

## When to Evaluate
Trigger a formal evaluation when:
- Introducing a technology not in the current approved stack
- Replacing an existing component (migration or consolidation)
- A vendor signals EOL for a component we depend on

## Evaluation Matrix (score 1–5)
| Criterion | Weight | Notes |
|-----------|--------|-------|
| Functional fit | 30% | Does it solve the problem completely? |
| Operational maturity | 20% | Battle-tested in production at scale? |
| Security posture | 15% | CVE history, security controls |
| Total cost of ownership | 15% | License + ops + migration cost |
| Team capability | 10% | Skills available or hireable? |
| Ecosystem fit | 10% | Integrates with existing stack? |

## PoC Criteria
- Test the top 2 riskiest assumptions, not the happy path
- Time-box to 2 sprints maximum
- Output: a recommendation with evidence, not just "it works"

## ADR After Evaluation
Every evaluation must result in an ADR — even if the decision is to keep the status quo.
