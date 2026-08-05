# Solution Architecture Document (SAD)

## Tool-Schema Routing for LLM Agents — Proof of Concept

| Field | Detail |
|---|---|
| Document Type | Solution Architecture Document |
| Project Name | Tool-Schema Routing POC |
| Version | 1.0 |
| Date | 20 July 2026 |
| Author | [Name, Team] |
| Status | Draft — pending design sign-off (Deliverable D1) |
| Related Docs | BRD v1.0, RFP v1.0 |

---

## 1. Purpose and Scope

This document describes the architecture of the Tool-Schema Routing POC: a routing layer that, for each user question, selects only the relevant tools from a large catalog, filters them by user permission, compresses their schemas, and injects only those schemas into the LLM agent's context. It covers component design for the five modules (tool embeddings, tool classification, top-k retrieval, schema compression, permission filtering), the evaluation harness for the baseline vs. top-2 vs. top-3 comparison, data models, technology choices, and non-functional considerations. Production hardening is out of scope.

## 2. Architecture Overview

### 2.1 Context Diagram

```mermaid
flowchart LR
    U[User / Test Harness] -->|question + user identity| GW[Agent Gateway]
    GW --> RT[Tool-Schema Routing Layer]
    RT --> REG[(Tool Registry)]
    RT --> VDB[(Vector Index)]
    RT --> POL[(Permission Policy Store)]
    RT -->|assembled context: prompt + selected schemas| AG[LLM Agent]
    AG -->|tool call| EX[Tool Executor]
    EX --> T1[Tool APIs / Stubs]
    AG -->|response| GW
    RT --> OBS[(Routing Logs / Metrics)]
    AG --> OBS
```

### 2.2 High-Level Component View

```
                        ┌─────────────────────────────────────────────────────┐
                        │           TOOL-SCHEMA ROUTING LAYER                 │
 question, user_id ───► │                                                     │
                        │  ┌──────────┐   ┌──────────────┐   ┌────────────┐   │
                        │  │ M1 Query │   │ M2 Tool      │   │ M5         │   │
                        │  │ Embedder │──►│ Classifier / │──►│ Permission │   │
                        │  │          │   │ Candidate Gen│   │ Filter     │   │
                        │  └──────────┘   └──────────────┘   └─────┬──────┘   │
                        │                                          │          │
                        │                 ┌──────────────┐   ┌─────▼──────┐   │
                        │                 │ M4 Schema    │◄──│ M3 Top-k   │   │
                        │                 │ Compressor   │   │ Retriever/ │   │
                        │                 │              │   │ Re-ranker  │   │
                        │                 └──────┬───────┘   └────────────┘   │
                        │                        │                            │
                        │              ┌─────────▼──────────┐                 │
                        │              │ Context Assembler  │──► to LLM Agent │
                        │              └────────────────────┘                 │
                        └─────────────────────────────────────────────────────┘
   Offline path:  Tool Registry ──► Tool Text Builder ──► M1 Tool Embedder ──► Vector Index
```

### 2.3 Request Pipeline (Runtime Order)

1. **Ingest** — question + user identity received (BR-01).
2. **Embed & classify** — question embedded (M1); classifier proposes categories/candidates (M2).
3. **Permission filter** — candidate set intersected with the user's entitled tools **before** ranking output leaves the router (M5, BR-09). Filtering pre-retrieval guarantees the agent can never see an unauthorized schema, even via fallback expansion.
4. **Top-k retrieval** — hybrid score (embedding similarity + classifier signal) ranks permitted candidates; top-k selected, k ∈ {2, 3}; confidence threshold with fallback widening (M3, BR-02/03).
5. **Schema compression** — selected schemas compressed to their canonical condensed form (M4, BR-07).
6. **Context assembly** — system prompt + compressed schemas + question assembled; token counts recorded.
7. **Agent execution** — LLM agent runs; tool calls dispatched by the executor; outcome and costs logged.

## 3. Component Design

### 3.1 M1 — Tool Embeddings

**Responsibility:** Produce and maintain vector representations of every tool; embed incoming questions at query time.

- **Tool text construction:** per tool, an "embedding document" is built from: tool name, description, parameter names + descriptions, category tags, and [3–5] synthetic example utterances generated once per tool (LLM-assisted, human-reviewed). Example utterances materially improve question↔tool similarity because questions rarely resemble schema prose.
- **Embedding model:** [e.g., a hosted embedding model or open-source alternative — vendor to propose]. Same model for tools and queries.
- **Index:** vector index with cosine similarity; POC scale (30–50 tools, plus synthetic tools up to [200]) permits a lightweight store (e.g., pgvector, FAISS in-process, or a managed vector DB).
- **Refresh (BR-05):** registry change events (or a polling job in POC) re-embed only the changed tool and upsert its vector; no full re-index.

**Interface:**
```
embed_tools(tool_ids[]) -> upserts vectors
embed_query(text) -> vector
```

### 3.2 M2 — Tool Classification

**Responsibility:** Independent signal mapping the question to tool categories or candidate tools.

- **POC approach (proposed):** two-tier —
  - **Tier 1 (cheap, always on):** lightweight classifier over tool categories (e.g., logistic regression / small cross-encoder over category labels, or few-shot LLM call with a strict JSON output of category + confidence).
  - **Tier 2 (optional re-rank):** small-LLM re-ranker over the merged candidate list when Tier-1 confidence is low.
- **Fusion with M1:** final candidate score = `w1 · cosine_sim + w2 · classifier_score` (weights tuned on a held-out slice of the test set). Fusion strategy is a configurable component so the evaluation can compare embedding-only vs. hybrid.

**Interface:**
```
classify(question) -> [{category | tool_id, score}]
```

### 3.3 M3 — Top-K Retrieval

**Responsibility:** Produce the final ranked, permitted top-k tool list with scores.

- **Inputs:** query vector (M1), classifier signals (M2), permitted tool set (M5).
- **Config:** `k` (2 or 3 in POC), `confidence_threshold`, `fallback_policy`.
- **Fallback (BR-03):** if `top1_score < threshold` → widen to `k+Δ` (still permission-filtered) or fall back to a designated "broad set"; the fallback event is logged and reported as a metric segment.
- **Output contract:**
```json
{
  "request_id": "...",
  "candidates": [{"tool_id": "...", "score": 0.87, "source": "hybrid"}],
  "selected": ["tool_a", "tool_b"],
  "fallback_triggered": false
}
```

### 3.4 M4 — Schema Compression

**Responsibility:** Reduce token footprint of selected schemas while preserving correct invocation (BR-07).

- **Techniques (applied in order):**
  1. Strip non-essential prose: marketing text, changelog notes, repeated boilerplate in descriptions.
  2. Truncate parameter descriptions to a token budget, keeping constraints (enums, formats, required flags) verbatim.
  3. Drop optional parameters below a usage threshold, replaced by a single `"...additional optional params available"` marker **only if** invocation tests still pass; otherwise retained.
  4. Deduplicate shared `$defs`/type definitions across selected schemas.
  5. Emit a compact canonical serialization (minified JSON or a terse typed-signature format, e.g. `get_weather(location: string, unit?: "C"|"F") — current weather for a location`).
- **Safety property:** compression is validated per tool with an invocation test suite: for each tool, [N] known-good call examples must be producible by an agent given only the compressed schema. A tool failing validation ships uncompressed (fail-open to correctness, fail-closed to savings).
- **Caching:** compressed form is computed offline per schema version and cached; runtime just fetches it.
- **Metrics:** tokens before/after per tool (BR-08).

### 3.5 M5 — Permission Filtering

**Responsibility:** Ensure the agent never receives a schema the requesting user is not entitled to (BR-09/10).

- **Policy model (POC):** static RBAC — `role -> allowed_tool_ids`, stored as a versioned YAML/DB table supplied by [Company].
- **Placement:** filter applied to the candidate set **before** M3 emits results, and re-asserted by the Context Assembler as a defense-in-depth invariant check (assembler refuses any schema whose tool_id is not in the permitted set — belt and braces).
- **Auditability:** every request logs `user_id, role, candidates_before_filter, filtered_out[], selected[]`, enabling the zero-leakage acceptance check.

### 3.6 Context Assembler

- Builds the final agent context: system prompt (fixed across arms) + tool schema block (arm-dependent) + user question.
- Records exact input-token count via the model tokenizer (BR-13).
- Arm behavior:
  - **Arm A:** all registry schemas, uncompressed.
  - **Arm B/C:** top-2 / top-3, compressed, permission-filtered.

### 3.7 Tool Executor

- Dispatches the agent's tool calls to tool endpoints or **deterministic stubs** (POC uses stubs for synthetic tools so task success is judged consistently).
- Validates call arguments against the *full* (uncompressed) schema — this catches compression-induced invalid calls and attributes them correctly in the evaluation.

### 3.8 Evaluation Harness

```mermaid
flowchart TB
    TS[(Test Set: ≥200 labeled questions)] --> RUN[Run Controller]
    CFG[Arm Configs A / B / C] --> RUN
    RUN -->|per question × arm| PIPE[Routing Pipeline + Agent]
    PIPE --> LOGS[(Run Logs: tokens, candidates, selections, calls, outcomes, costs)]
    LOGS --> SCORE[Scorer: recall@k, tool-selection rate, task success, cost]
    SCORE --> REP[Report Generator / Dashboard]
```

- **Run Controller:** executes the identical test set per arm with fixed prompts, model, temperature and seeds where supported; supports repeat runs for variance reporting (BR-19).
- **Scorer:**
  - *Retrieval recall@k* — ground-truth tool ∈ top-k candidates.
  - *Tool-selection rate* — agent's first tool call matches ground truth.
  - *Task success* — automated per-question checks against stub outputs; LLM-as-judge with human spot-check for free-form tasks (method flagged per question).
  - *Cost* — (input + output tokens × model price) + routing overhead (embedding + classifier calls).
- **Segments reported:** single-tool, multi-tool, ambiguous, permission-denied questions; fallback-triggered subset.

## 4. Data Model (Core Entities)

```
Tool            (tool_id, name, description, schema_json, schema_version,
                 category_tags[], created_at, updated_at)
ToolEmbedding   (tool_id, schema_version, model_id, vector, embedded_text_hash)
CompressedSchema(tool_id, schema_version, compressed_form, tokens_before,
                 tokens_after, validation_status)
PermissionPolicy(role, allowed_tool_ids[], policy_version)
TestQuestion    (question_id, text, ground_truth_tool_ids[], segment,
                 success_criteria, required_role)
RoutingLog      (request_id, question_id, arm, user_role, query_vector_id,
                 candidates[], filtered_out[], selected[], scores[],
                 fallback_triggered, routing_latency_ms)
AgentRunLog     (request_id, arm, input_tokens, output_tokens, tool_calls[],
                 call_valid, task_success, judge_method, model_cost,
                 routing_cost, total_cost, latency_ms)
```

## 5. Technology Stack (Proposed — final choice at design sign-off)

| Layer | Proposed | Notes |
|---|---|---|
| Language/runtime | Python 3.12 (FastAPI) | Rapid POC iteration; rich ML tooling |
| Vector index | pgvector or FAISS | POC scale is small; managed vector DB optional |
| Registry & logs | PostgreSQL | Single store for registry, policies, run logs |
| Agent model | [e.g., Claude Sonnet — per BRD §12] | Fixed across all arms |
| Embedding model | [vendor proposal] | Same model for tools and queries |
| Classifier | scikit-learn / small LLM few-shot | Two-tier per §3.2 |
| Tokenizer | Model-native tokenizer/API count | Exact input-token accounting |
| Orchestration | Docker Compose in sandbox | No K8s needed for POC |
| Dashboard | Lightweight (e.g., Streamlit) or static report | BR-22 (Could-have) |
| CI | GitHub Actions [or Company CI] | Tests + reproducible eval runs |

## 6. Configuration Matrix (Experiment Arms)

| Parameter | Arm A (Baseline) | Arm B | Arm C |
|---|---|---|---|
| Schemas in context | All | Top-2 | Top-3 |
| Compression | Off | On | On |
| Permission filter | On* | On | On |
| Retrieval | n/a | Hybrid (M1+M2) | Hybrid (M1+M2) |
| Fallback | n/a | Widen to k+2 | Widen to k+2 |

\* Baseline also applies permission filtering so the accuracy comparison isolates *selection*, not entitlement differences. A supplementary run with filter-off baseline can quantify P4 exposure if desired.

Sensitivity toggles for D5 recommendations: k ∈ {1..5}, compression on/off, embedding-only vs. hybrid retrieval, threshold sweep.

## 7. Non-Functional Considerations

| Concern | POC Position |
|---|---|
| Routing latency | Target ≤ [50] ms p95 added (excluding LLM call); measured per BR-17 |
| Throughput | Evaluation-scale only ([X] RPS); no autoscaling |
| Security | Sandbox only; no production/customer data; permission invariant enforced twice (§3.5); secrets via env/vault |
| Reliability | Fail-open to broader tool set on router error is **disabled** for permissioning (never widen past entitlement); router hard-fails safe |
| Observability | Structured JSON logs per request; metrics: recall@k, selection rate, tokens, cost, latency, fallback rate; trace ID propagated router→agent→executor |
| Reproducibility | Pinned model versions, fixed prompts/config in repo, seeded runs where supported, versioned test set |

## 8. Key Architectural Decisions (ADR Summary)

| # | Decision | Rationale | Alternatives Considered |
|---|---|---|---|
| AD-1 | Permission filter runs **pre-retrieval**, re-asserted at assembly | Zero-leakage guarantee even under fallback widening | Post-retrieval filter (risk: fallback leaks) |
| AD-2 | Hybrid scoring (embeddings + classifier) with configurable fusion | Embeddings alone weak on ambiguous/short queries; hybrid measurable vs. embedding-only in eval | Pure vector search; pure LLM router (cost) |
| AD-3 | Compression computed offline per schema version, validated by invocation tests | Runtime speed; safety property enforceable; per-tool fail-open to uncompressed | Runtime LLM summarization (cost, nondeterminism) |
| AD-4 | Executor validates calls against the **full** schema | Correctly attributes failures to compression vs. agent | Validate against compressed form (masks defects) |
| AD-5 | Baseline arm also permission-filtered | Isolates the selection variable in the experiment | Unfiltered baseline (confounds results) |
| AD-6 | Deterministic tool stubs for evaluation | Consistent, automatable task-success judging | Live tools (flaky, side effects) |

## 9. Risks and Architectural Mitigations

| Risk (BRD ref) | Mitigation in design |
|---|---|
| R1 Retrieval misses on ambiguous queries | Hybrid scoring (AD-2), threshold + fallback widening, ambiguous segment reported separately |
| R2 Compression breaks tool calls | Invocation-test validation gate, per-tool fail-open to uncompressed (§3.4), full-schema validation at executor (AD-4) |
| R3 Routing overhead erodes savings | Overhead included in cost metric; Tier-2 re-rank only on low confidence; offline compression caching |
| R5 Non-reproducibility | §7 reproducibility controls; repeat runs with variance |
| R6 Permission leakage | AD-1 double enforcement; audit log fields for zero-leakage verification |

## 10. Deployment View (POC Sandbox)

```
Docker Compose:
  ├─ router-api        (FastAPI: M1 query path, M2, M3, M5, assembler)
  ├─ indexer-job       (offline: tool text build, M1 tool embeddings, M4 compression + validation)
  ├─ postgres          (registry, policies, embeddings via pgvector, logs)
  ├─ eval-harness      (run controller, scorer, report generator)
  └─ tool-stubs        (deterministic stub services for synthetic tools)
External: LLM API (agent + judge), Embedding API
```

## 11. Open Questions (to close at design sign-off)

1. Final embedding and agent model selections and pricing assumptions.
2. Whether multi-tool questions require the router to return a union of tools per sub-intent (affects M3 output contract).
3. Compressed-schema serialization format: minified JSON vs. typed-signature text (token savings vs. agent familiarity — candidate for a mini-experiment in Week 2).
4. Threshold and fusion-weight tuning protocol (held-out slice size).
5. Target for routing latency budget confirmation ([50] ms p95 placeholder).

## 12. Approval

| Role | Name | Signature | Date |
|---|---|---|---|
| Platform Engineering Lead | | | |
| AI/ML Lead | | | |
| Security & Compliance | | | |
| Business Sponsor | | | |