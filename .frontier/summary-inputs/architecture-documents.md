# Architecture Documents

### Architecture_Tool_Schema_Routing_POC

**Source file:** `.frontier/docs/architecture-documents/Architecture_Tool_Schema_Routing_POC.md`

## Architecture Overview
The system is a modular, service-oriented architecture implemented as a set of Python (FastAPI) services orchestrated via Docker Compose. Its core design goal is to efficiently and securely route user questions to only the relevant tool schemas, filtered by user permissions, and inject those schemas into an LLM agent's context to minimize context size and maximize accuracy. The primary constraints are strict permission enforcement (zero-leakage of unauthorized schemas), offline-computed schema compression with correctness validation, and reproducibility of evaluation runs.

## Components & Responsibilities

| Component            | Responsibility                                                                                   | Technology                       |
|----------------------|--------------------------------------------------------------------------------------------------|-----------------------------------|
| Agent Gateway        | Receives user/test harness questions and user identity; orchestrates routing and agent execution | FastAPI                          |
| Tool-Schema Routing Layer | Core pipeline: embeds queries, classifies tools, filters by permission, retrieves top-k, compresses schemas, assembles context | FastAPI, Python                   |
| Tool Registry        | Stores tool definitions, schemas, and metadata                                                   | PostgreSQL                        |
| Vector Index         | Stores and serves vector embeddings for tools and queries                                        | pgvector or FAISS                 |
| Permission Policy Store | Stores static RBAC policies mapping roles to allowed tool IDs                                 | PostgreSQL                        |
| Tool Embedding (M1)  | Builds and maintains vector representations for tools; embeds queries at runtime                 | Embedding model (vendor-proposed) |
| Tool Classification (M2) | Classifies questions to tool categories/candidates using a two-tier approach                 | scikit-learn, small LLM           |
| Top-K Retriever (M3) | Ranks and selects top-k permitted tools using hybrid scoring and fallback policies               | Python                            |
| Schema Compressor (M4) | Compresses tool schemas offline, validates correctness, caches compressed forms                | Python                            |
| Permission Filter (M5) | Filters candidate tools by user permission before retrieval and at context assembly            | Python                            |
| Context Assembler    | Builds the final agent prompt/context with compressed schemas and question                       | Python                            |
| Tool Executor        | Dispatches agent tool calls to endpoints or deterministic stubs; validates calls                 | Python                            |
| Evaluation Harness   | Runs test sets across experiment arms, logs results, computes metrics, generates reports         | Python, Streamlit/static report   |
| Routing Logs/Metrics | Stores structured logs and metrics for observability and auditability                           | PostgreSQL                        |

## Technology Stack

| Layer         | Technology                   | Version/Notes                  |
|---------------|-----------------------------|-------------------------------|
| Frontend      | Streamlit or static report  | Dashboard/report (optional)   |
| Backend       | Python (FastAPI)            | 3.12                          |
| Database      | PostgreSQL                  |                               |
| Vector Index  | pgvector or FAISS           |                               |
| Message Queue | N/A                         |                               |
| Infrastructure| Docker Compose              | Sandbox only                  |
| Observability | Structured JSON logs        | Trace ID propagation          |
| CI            | GitHub Actions or Company CI|                               |

## Data Flow & Integration

- User or test harness submits a question and user identity to the Agent Gateway.
- Gateway forwards to the Tool-Schema Routing Layer, which:
  - Embeds the question (M1) and classifies it (M2).
  - Filters candidate tools by user permission (M5) using the Permission Policy Store.
  - Retrieves and ranks top-k permitted tools (M3) using the Vector Index and classifier signals.
  - Fetches compressed schemas (M4) from cache.
  - Assembles the context (Context Assembler) and passes it to the LLM Agent.
- LLM Agent executes, making tool calls via the Tool Executor (which uses deterministic stubs for POC).
- Logs and metrics are written to PostgreSQL for observability and evaluation.
- Offline: Tool Registry updates trigger embedding and compression jobs.
- External integrations:
  - LLM API (agent and judge): Outbound API calls.
  - Embedding API: Outbound API calls.
- Key data entities and ownership:
  - Tool, ToolEmbedding, CompressedSchema: Tool Registry, Vector Index, Schema Compressor.
  - PermissionPolicy: Permission Policy Store.
  - RoutingLog, AgentRunLog: Routing Layer/Evaluation Harness.

## Key Architectural Decisions

- **Permission filter runs pre-retrieval and is re-asserted at context assembly** — Ensures zero-leakage of unauthorized schemas, even under fallback widening.
- **Hybrid scoring (embeddings + classifier) with configurable fusion** — Improves retrieval accuracy on ambiguous/short queries; allows measurable comparison to embedding-only.
- **Schema compression is computed offline per schema version and validated by invocation tests** — Ensures runtime speed and correctness; tools failing validation ship uncompressed.
- **Executor validates tool calls against the full (uncompressed) schema** — Correctly attributes failures to compression vs. agent errors.
- **Baseline arm applies permission filtering** — Ensures experimental isolation of selection logic, not entitlement differences.
- **Deterministic tool stubs for evaluation** — Ensures consistent, automatable task-success judging.

## Security & Compliance Constraints

- **Authentication/Authorization:** Static RBAC model; permission filter enforced before retrieval and at context assembly. No schema is ever injected into agent context unless user is entitled.
- **Data Handling:** Sandbox only; no production or customer data.
- **Secrets Management:** Via environment variables or vault.
- **Auditability:** All permission filtering actions and outcomes are logged per request for zero-leakage verification.
- **Reliability:** Router hard-fails safe; never widens past entitlement on error.

## Known Constraints & Risks

- **Must run in a sandboxed Docker Compose environment; no Kubernetes or production hardening.**
- **Routing latency target:** ≤ 50 ms p95 (excluding LLM call).
- **Evaluation-scale throughput only; no autoscaling.**
- **Reproducibility:** Pinned model versions, fixed prompts/configs, seeded runs, versioned test set.
- **Compression failures:** Tools failing invocation-test validation are shipped uncompressed (fail-open to correctness).
- **Routing overhead:** Included in cost metrics; mitigated by offline compression and tiered classifier.
- **No fallback to broader tool set on router error for permissioning.**
- **Observability:** Structured JSON logs with trace IDs; all metrics and logs stored in PostgreSQL.