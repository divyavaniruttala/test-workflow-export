# User Stories Document

## Tool-Schema Routing for LLM Agents — Proof of Concept

| Field | Detail |
|---|---|
| Document Type | User Stories / Product Backlog |
| Project Name | Tool-Schema Routing POC |
| Version | 1.0 |
| Date | 20 July 2026 |
| Author | [Name, Team] |
| Related Docs | BRD v1.0 (BR-xx references), Architecture v1.0, RFP v1.0 |

---

## 1. Personas

| Persona | Code | Description |
|---|---|---|
| Platform Engineer | PE | Builds/operates the routing layer and agent platform |
| ML Engineer | ML | Owns embeddings, classification, retrieval quality |
| Security Officer | SEC | Verifies permission filtering and auditability |
| Evaluation Engineer / QA | QA | Runs experiments, scores results, checks reproducibility |
| Product Owner / Sponsor | PO | Needs evidence for a go/no-go production decision |
| Agent End User (internal) | EU | Asks questions; expects fast, correct agent behavior |
| Tool Owner | TO | Registers tools; cares that compression doesn't break their tool |

Estimation scale: story points (1, 2, 3, 5, 8). Priority: **M**ust / **S**hould / **C**ould (aligned to BRD).

---

## Epic E1 — Tool Registry & Embeddings (Module M1)

### US-1.1 Register tools in a central registry
**As a** Tool Owner, **I want** to register my tool's schema (name, description, parameters, category tags, version) in a central registry, **so that** the routing layer can discover and index it.
- **AC1:** Given a valid tool schema, when I register it, then it is stored with a version and retrievable by `tool_id`.
- **AC2:** Given an invalid schema (missing name/parameters), when I register it, then it is rejected with a clear error.
- **AC3:** Updating a tool creates a new `schema_version` without deleting the prior one.
- Priority: M · Points: 3 · Refs: BR-05, Arch §3.1, §4

### US-1.2 Build embedding documents per tool
**As an** ML Engineer, **I want** each tool's embedding text to combine name, description, parameter info, tags, and reviewed example utterances, **so that** question-to-tool similarity is high even when questions don't resemble schema prose.
- **AC1:** Every registered tool has an embedding document containing all required fields.
- **AC2:** Each tool has [3–5] example utterances, LLM-generated and human-approved, stored with the tool.
- **AC3:** The embedded text hash is stored so changes are detectable.
- Priority: M · Points: 3 · Refs: BR-01, Arch §3.1

### US-1.3 Embed and index all tools
**As an** ML Engineer, **I want** all tool embedding documents vectorized and stored in a vector index, **so that** query-time similarity search is possible.
- **AC1:** All registered tools have a vector in the index using the approved embedding model.
- **AC2:** Cosine-similarity search over the index returns ranked tools for a query vector.
- **AC3:** Index build for the full POC catalog ([30–200] tools) completes in ≤ [10] minutes.
- Priority: M · Points: 3 · Refs: BR-01, Arch §3.1

### US-1.4 Incremental re-embedding on tool change
**As a** Platform Engineer, **I want** only changed tools to be re-embedded and upserted, **so that** the catalog stays fresh without full re-indexing.
- **AC1:** When a tool's definition changes, only that tool's vector is recomputed and upserted.
- **AC2:** Unchanged tools' vectors are untouched (verified by hash).
- Priority: S · Points: 2 · Refs: BR-05

### US-1.5 Embed the user question at query time
**As a** Platform Engineer, **I want** the incoming question embedded with the same model as the tools, **so that** similarity scores are meaningful.
- **AC1:** Every routing request produces a query vector using the same model/version as tool vectors.
- **AC2:** Embedding failures return a structured error and are logged; the request fails safe (no unfiltered broad context).
- Priority: M · Points: 2 · Refs: BR-01

---

## Epic E2 — Tool Classification (Module M2)

### US-2.1 Classify questions into tool categories
**As an** ML Engineer, **I want** a lightweight classifier that maps a question to tool categories with confidence scores, **so that** retrieval has a second signal beyond embeddings.
- **AC1:** Given a question, the classifier returns ≥1 category (or tool candidates) with scores in [0,1].
- **AC2:** Classifier latency ≤ [20] ms p95 (Tier 1).
- **AC3:** Output is strict JSON; malformed outputs are rejected and logged.
- Priority: M · Points: 5 · Refs: BR-01, Arch §3.2

### US-2.2 Fuse classifier and embedding signals
**As an** ML Engineer, **I want** a configurable fusion of embedding similarity and classifier score, **so that** we can compare embedding-only vs. hybrid retrieval in the evaluation.
- **AC1:** Final candidate score = weighted combination with configurable weights.
- **AC2:** Fusion strategy (embedding-only / hybrid) is switchable per run config without code change.
- **AC3:** Weights are tuned on a held-out slice, and the tuning protocol is documented.
- Priority: M · Points: 3 · Refs: Arch §3.2, AD-2

### US-2.3 Low-confidence re-ranking (Tier 2)
**As an** ML Engineer, **I want** an optional small-LLM re-ranker triggered only when Tier-1 confidence is low, **so that** hard queries get better candidates without paying re-rank cost on every request.
- **AC1:** Re-ranker triggers only below a configurable confidence threshold.
- **AC2:** Re-rank invocations and their cost are logged and included in routing-overhead cost.
- Priority: S · Points: 5 · Refs: Arch §3.2, R3

---

## Epic E3 — Top-K Retrieval (Module M3)

### US-3.1 Retrieve top-k permitted tools
**As a** Platform Engineer, **I want** the router to return a ranked top-k list (k configurable; 2 and 3 in POC) drawn only from the user's permitted tools, **so that** the agent context contains only relevant, entitled tools.
- **AC1:** Response contains exactly k tools (or fewer if fewer are permitted), ranked with scores.
- **AC2:** k is configurable per run without code change.
- **AC3:** No tool outside the user's permitted set ever appears in the output (tested with permission-denied cases).
- Priority: M · Points: 3 · Refs: BR-02, BR-09, AD-1

### US-3.2 Confidence threshold with fallback widening
**As a** Platform Engineer, **I want** the router to widen k (within permitted tools) when top-1 confidence is below threshold, **so that** ambiguous questions don't fail outright.
- **AC1:** When `top1_score < threshold`, k widens to `k+Δ` per config.
- **AC2:** Fallback events are flagged in the routing log and reported as an evaluation segment.
- **AC3:** Fallback never bypasses permission filtering.
- Priority: M · Points: 3 · Refs: BR-03, Arch §3.3

### US-3.3 Routing decision logging
**As a** QA Engineer, **I want** every routing decision logged with question, candidates, scores, filtered-out tools, selection, and latency, **so that** results are analyzable and auditable.
- **AC1:** Each request writes a `RoutingLog` record with all fields in Arch §4.
- **AC2:** A request_id correlates routing log ↔ agent run log ↔ tool calls.
- Priority: M · Points: 2 · Refs: BR-18, BR-10

---

## Epic E4 — Schema Compression (Module M4)

### US-4.1 Compress selected tool schemas
**As a** Platform Engineer, **I want** each schema compressed via the defined technique stack (strip prose, truncate descriptions keeping constraints, prune rare optionals, dedupe types, compact serialization), **so that** context tokens are reduced.
- **AC1:** Each tool has a cached compressed form per schema version with tokens_before/tokens_after recorded.
- **AC2:** Enum values, formats, and required flags are never removed.
- **AC3:** Mean compression ratio across the catalog is reported.
- Priority: M · Points: 5 · Refs: BR-07, BR-08, Arch §3.4

### US-4.2 Invocation-preserving validation gate
**As a** Tool Owner, **I want** every compressed schema validated by invocation tests before use, **so that** compression can never break correct calls to my tool.
- **AC1:** For each tool, [N] known-good calls are producible by an agent given only the compressed schema.
- **AC2:** A tool failing validation is served uncompressed and flagged in the report.
- **AC3:** Validation status is visible per tool (pass/fail/uncompressed-fallback).
- Priority: M · Points: 5 · Refs: BR-07, AD-3, R2

### US-4.3 Full-schema call validation at the executor
**As a** QA Engineer, **I want** the executor to validate agent tool calls against the full (uncompressed) schema, **so that** compression-induced invalid calls are caught and attributed correctly.
- **AC1:** Every tool call is validated against the full schema; invalid calls are logged with the failure reason.
- **AC2:** Evaluation reports separate "invalid call under compression" from other failure modes.
- Priority: M · Points: 3 · Refs: AD-4

---

## Epic E5 — Permission Filtering (Module M5)

### US-5.1 Role-based tool entitlement policy
**As a** Security Officer, **I want** a versioned role→allowed-tools policy store, **so that** entitlements are explicit and reviewable.
- **AC1:** Policies load from a versioned source (YAML/DB) with a policy_version recorded per request.
- **AC2:** Policy changes take effect without redeploying the router.
- Priority: M · Points: 2 · Refs: BR-09, Arch §3.5

### US-5.2 Pre-retrieval permission filtering
**As a** Security Officer, **I want** unpermitted tools removed from the candidate set before retrieval output is produced, **so that** the agent can never see an unauthorized schema — even under fallback widening.
- **AC1:** Given a user lacking permission for the ground-truth tool, that tool never appears in candidates, selection, or agent context.
- **AC2:** The context assembler independently re-asserts the permitted set and hard-fails on violation (defense in depth).
- **AC3:** Zero unauthorized schema exposures across the full evaluation (acceptance gate).
- Priority: M · Points: 3 · Refs: BR-09, AD-1, Acceptance #4

### US-5.3 Permission audit trail
**As a** Security Officer, **I want** per-request logs of user, role, pre-filter candidates, and filtered-out tools, **so that** zero-leakage is verifiable after the fact.
- **AC1:** Audit fields per Arch §3.5 exist for 100% of requests.
- **AC2:** An audit query/report demonstrates zero leakage across all runs.
- Priority: M · Points: 2 · Refs: BR-10

---

## Epic E6 — Context Assembly & Agent Execution

### US-6.1 Arm-aware context assembly
**As a** Platform Engineer, **I want** the assembler to build the agent context per experiment arm (A: all schemas uncompressed; B: top-2 compressed; C: top-3 compressed) with an identical system prompt, **so that** arms differ only in tool-context strategy.
- **AC1:** System prompt and agent model/config are byte-identical across arms.
- **AC2:** Exact input-token count is recorded per request via the model tokenizer.
- Priority: M · Points: 3 · Refs: BR-06, BR-12, BR-13, Arch §3.6

### US-6.2 Deterministic tool stubs
**As a** QA Engineer, **I want** deterministic stub implementations for evaluation tools, **so that** task success can be judged consistently and automatically.
- **AC1:** Stubs return deterministic outputs for identical inputs.
- **AC2:** Stub coverage exists for every tool referenced by the test set.
- Priority: M · Points: 3 · Refs: AD-6

---

## Epic E7 — Evaluation Harness & Experimentation

### US-7.1 Labeled test set
**As a** QA Engineer, **I want** a version-controlled test set of ≥[200] questions with ground-truth tools, segment tags (single-tool, multi-tool, ambiguous, permission-denied), and success criteria, **so that** all metrics are computable against ground truth.
- **AC1:** Every question has ground_truth_tool_ids, a segment tag, success criteria, and a required_role.
- **AC2:** Segment mix approved by [Company] SMEs.
- Priority: M · Points: 5 · Refs: BR-12, R4

### US-7.2 Run controller for A/B/C arms
**As a** QA Engineer, **I want** to run the identical test set across arms A, B, C from a single config, **so that** the comparison is controlled and repeatable.
- **AC1:** One command runs any arm end to end and writes complete logs.
- **AC2:** Repeat runs on the same config reproduce reported metrics within stated variance.
- **AC3:** Model versions, prompts, and configs are pinned and recorded per run.
- Priority: M · Points: 5 · Refs: BR-12, BR-19

### US-7.3 Metric scoring
**As a** QA Engineer, **I want** automated scoring of recall@k, correct tool-selection rate, task success, tokens, latency, and total cost per arm, **so that** the outcome metrics are produced without manual tallying.
- **AC1:** All BR-13..BR-17 metrics computed per arm, overall and per segment.
- **AC2:** Cost includes model cost + routing overhead (embedding/classifier/re-rank calls).
- **AC3:** LLM-as-judge results (where used) are flagged and human spot-checked on a [10]% sample.
- Priority: M · Points: 5 · Refs: BR-13–BR-17

### US-7.4 Sensitivity analysis toggles
**As an** ML Engineer, **I want** to sweep k, compression on/off, retrieval strategy, and thresholds, **so that** the final recommendation is grounded in sensitivity data.
- **AC1:** Each toggle is a config change, not a code change.
- **AC2:** Sweep results feed the recommendations report (D5).
- Priority: S · Points: 3 · Refs: Arch §6

---

## Epic E8 — Reporting & Decision Support

### US-8.1 Evaluation report
**As a** Product Owner, **I want** a report comparing all arms across all required metrics with per-segment breakdowns and charts, **so that** I can see exactly where selective routing wins or loses.
- **AC1:** Report covers tokens (mean/p95, % reduction), selection rate, recall@k, task success, cost/task and cost/1k tasks, latency, fallback rate.
- **AC2:** Raw run logs are attached/linkable for verification.
- Priority: M · Points: 3 · Refs: BR-20, D4

### US-8.2 Go/no-go recommendation
**As a** Product Owner, **I want** a recommendations report stating the proposed production configuration (k, compression, retrieval strategy) or a justified no-go, with a failure-mode analysis, **so that** I can make an evidence-based investment decision.
- **AC1:** Recommendation names a specific configuration with supporting numbers.
- **AC2:** Top failure modes are analyzed with examples from run logs.
- Priority: M · Points: 3 · Refs: BR-21, D5

### US-8.3 Results inspection view
**As a** QA Engineer, **I want** a simple dashboard to browse runs, per-question outcomes, and routing decisions, **so that** anomalies can be investigated quickly.
- **AC1:** Filter by arm, segment, outcome; drill into a single request's full log chain.
- Priority: C · Points: 5 · Refs: BR-22

---

## 2. Backlog Summary

| Epic | Stories | Must | Should | Could | Points |
|---|---|---|---|---|---|
| E1 Registry & Embeddings | 5 | 4 | 1 | 0 | 13 |
| E2 Classification | 3 | 2 | 1 | 0 | 13 |
| E3 Top-K Retrieval | 3 | 3 | 0 | 0 | 8 |
| E4 Schema Compression | 3 | 3 | 0 | 0 | 13 |
| E5 Permission Filtering | 3 | 3 | 0 | 0 | 7 |
| E6 Assembly & Execution | 2 | 2 | 0 | 0 | 6 |
| E7 Evaluation Harness | 4 | 3 | 1 | 0 | 18 |
| E8 Reporting | 3 | 2 | 0 | 1 | 11 |
| **Total** | **26** | **22** | **3** | **1** | **89** |

## 3. Suggested Sprint Mapping (aligned to 7-week plan)

| Sprint | Weeks | Focus | Stories |
|---|---|---|---|
| Sprint 0 | 1 | Design sign-off, test set, registry | US-1.1, US-7.1 (start) |
| Sprint 1 | 2–3 | Embeddings, classification, retrieval | US-1.2–1.5, US-2.1–2.2, US-3.1–3.3 |
| Sprint 2 | 4 | Compression, permissions, assembly | US-4.1–4.3, US-5.1–5.3, US-6.1–6.2, US-2.3 |
| Sprint 3 | 5–6 | Evaluation runs, sensitivity, scoring | US-7.1 (finish), US-7.2–7.4 |
| Sprint 4 | 6–7 | Reports, dashboard, handover | US-8.1–8.3 |

## 4. Definition of Done (applies to every story)

- Acceptance criteria pass with automated tests where applicable.
- Logging/metrics fields specified in the architecture are emitted.
- Config-driven behavior verified (no code change needed for run variants).
- Code reviewed and merged; documentation updated.
- No unauthorized tool schema exposure introduced (E5 invariant holds).