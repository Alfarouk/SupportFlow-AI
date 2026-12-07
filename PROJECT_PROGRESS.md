# SupportFlow AI progress

## Implemented and verified

- Added 45 approved synthetic passages with stable IDs and matching Markdown, static responsive chat, five draft cloud workflows and the two Data Tables.
- Manual ingestion execution #3 inserted 45 passages. Qdrant collection read #156 confirmed **45 points**, **3,072 dimensions**, **Cosine**, collection `supportflow_kb_v1`.
- The isolated `supportflow_kb_v2_eval` stored the revised policy and returned the updated Cairo estimate. Retrieval was restored to v1. Temporary verification workflows were archived.
- Live models: `gemini-3.5-flash-lite` and `gemini-embedding-001`. Live retrieval returned source metadata. Manual webhook executions verified grounded answers, unknowns, guardrails, a saved simulated ticket, sequential retry deduplication, blank input and a controlled provider failure.
- Frozen integration cases 30/30; local Playwright Chromium 3/3 with intercepted HTTP. Normal median 2.123 s. See `docs/evaluation.md`, `tests/test-results.csv` and `docs/verification-evidence.json`.

## Cloud references

| Workflow or table | ID |
|---|---|
| SupportFlow 01 — Knowledge Ingestion | puDNvfi9jRmGN3C7 |
| SupportFlow 02 — RAG Retrieval | qg8u9crUidQEvrWj |
| SupportFlow 03 — AI Generation and Guardrails | RP5wnH7WG2mUaNCl |
| SupportFlow 04 — Main Chat Orchestration | OLbJMw8J36fj6y8K |
| SupportFlow 05 — Support Logging and Escalation | z57mQjK05TA0G5Fn |
| interactions | U4OMmu0IzWxzeiBD |
| tickets | Hv1DesvHP57YHSZK |

## Open delivery items

- Production webhook remains unpublished. Vercel static configuration is ready. No existing SupportFlow Vercel project was found. Browser preflight and live browser requests need a protected, approved demo deployment.
- Desktop and mobile screenshots are in `docs/screenshots/`. Cloud canvas screenshots and a live browser walkthrough remain outstanding. Workflow JSON files are sanitized snapshots from live MCP metadata and require credential remapping. Exact managed n8n version was unavailable.
- Retention for new chat executions is disabled. Synthetic diagnostic histories remain subject to instance retention. Concurrent first-time duplicate submissions are not guaranteed to deduplicate. Provider or platform throttling can occur; billing status and billable execution usage were not inferred from execution IDs.

**Next implementation step:** Agree on the published demo audience and access control, configure a protected entry point with a request cap and the exact frontend origin, then publish, connect Vercel to the private repository, and run a real browser CORS and chat smoke test. Record the deployment and capture the cloud and browser evidence.
