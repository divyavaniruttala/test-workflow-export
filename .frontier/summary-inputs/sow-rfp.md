# Statement of Work / RFP

### RFP_Tool_Schema_Routing_POC

## Project Overview
The project will build a proof-of-concept (POC) tool-schema routing layer for an internal LLM agent platform at [Company Name]. The goal is to enable the agent to receive only the schemas of tools relevant to each user question, rather than all available tool schemas, thereby improving efficiency and accuracy as the tool catalog scales.

## Objectives & Success Criteria
- Demonstrate that selective schema routing (top-2/top-3 tools) reduces input tokens and latency compared to the all-schemas baseline.
- Maintain or improve tool-selection accuracy and end-to-end agent task success.
- Achieve zero exposure of unauthorized tool schemas via permission filtering.
- Achieve retrieval recall@3 ≥ [90]% on the test set.
- Achieve ≥ [40]% input-token reduction vs. baseline.
- Provide reproducible evaluation results across all required metrics.

## Scope
### In Scope
- Design and implementation of five modules:
  - Tool Embeddings (vectorization and indexing)
  - Tool Classification (mapping questions to tools/categories)
  - Top-K Tool Retrieval (configurable k, ranked results)
  - Schema Compression (lossless reduction of schema tokens)
  - Permission Filtering (role-based tool access)
- Evaluation harness for controlled A/B/C testing and metric reporting.
- Results dashboard/report with comparison tables and charts.
- Configuration for sensitivity analysis (vary k, compression, retrieval strategy).
- Documentation and knowledge transfer.

### Out of Scope
- Production hardening, high availability, autoscaling, multi-region deployment.
- Full enterprise IAM integration (stubbed policy set only).
- UI beyond minimal results/inspection view.
- Migration of live production traffic.

## Key Stakeholders

| Role               | Responsibility                               | Organisation     |
|--------------------|----------------------------------------------|------------------|
| Product Owner      | Requirements, acceptance, test-set approval   | [Company Name]   |
| Technical Lead     | Architecture review, module approval          | [Company Name]   |
| End Users          | Provide test questions, validate outcomes     | [Company Name]   |
| Agent Platform Dev | Integration support, tool schema provision    | [Company Name]   |

## Deliverables
1. Solution Design Document (architecture, module design, evaluation methodology)
2. POC Codebase (modules M1–M5 + evaluation harness, setup instructions)
3. Deployed POC (sandbox pipeline with configurable arms)
4. Evaluation Report (full A/B/C results, methodology, raw logs)
5. Recommendations Report (findings, failure-mode analysis, roadmap, config recommendations)
6. Demo & Handover (live demo, knowledge-transfer sessions)

## Timeline & Milestones
- Discovery & Design: Weeks 1–2
- Build: Weeks 2–4
- Evaluation: Weeks 5–6
- Reporting & Handover: Weeks 6–7

## Technical Constraints & Assumptions
- Sandbox environment provided by [Company].
- Tool schemas, permission policy set, and test questions supplied by [Company].
- Agent model for evaluation specified by [Company] (e.g., Claude Sonnet); embedding model proposed by vendor, approved by [Company].
- Synthetic or anonymized data only; no production or customer data used.
- [Company] technical POC available ≥ [4] hours/week.
- Permission rules supplied as a simple policy set for POC.
- Compression must be lossless for correct tool invocation.

## Risks & Dependencies
- Risk of poor retrieval performance on ambiguous or multi-tool queries.
- Risk that schema compression could break tool calls if not truly lossless.
- Dependency on timely provision of tool schemas, permission policies, and test questions from [Company].
- Dependency on access to LLM API and embedding models.
- Risk that permission filtering may not be correctly implemented, leading to unauthorized schema exposure.
- Dependency on [Company] technical lead for reviews and approvals.