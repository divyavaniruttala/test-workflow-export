# Architecture Review Checklist

# Architecture Review Checklist

## Scope Verification
- [ ] Solution boundaries clearly defined — what is in and out of scope
- [ ] Integration points with existing systems identified and documented
- [ ] Data flows mapped: where does data originate, transform, and rest
- [ ] Non-functional requirements captured (performance, availability, security)

## Design Quality
- [ ] Architecture aligns with agreed ADRs — no silent deviations
- [ ] Single points of failure identified and mitigation planned
- [ ] Scalability path clear: how does this handle 10× current load
- [ ] Technology choices justified (ADR or documented rationale)
- [ ] No vendor lock-in without explicit business case

## Security & Compliance
- [ ] Threat model completed for any feature touching PII or payments
- [ ] Authentication and authorisation design reviewed
- [ ] Data encryption plan documented

## Operational Readiness
- [ ] Observability plan: what metrics, logs, and traces will be emitted
- [ ] Runbook outline for top 3 failure scenarios
- [ ] Rollback plan defined and tested

## Approval
- [ ] Lead architect sign-off
- [ ] Security review sign-off (if PII/payments involved)
