# Workflow guide

| Workflow | ID | Entry | Output |
|---|---|---|---|
| SupportFlow 01 — Knowledge Ingestion | puDNvfi9jRmGN3C7 | Manual trigger | Completed passage count and collection |
| SupportFlow 02 — RAG Retrieval | qg8u9crUidQEvrWj | Execute Sub-workflow Trigger | Request plus normalized documents and optional retrieval error |
| SupportFlow 03 — AI Generation and Guardrails | RP5wnH7WG2mUaNCl | Execute Sub-workflow Trigger | One grounded outcome with source IDs |
| SupportFlow 04 — Main Chat Orchestration | OLbJMw8J36fj6y8K | POST webhook | HTTP response with answer, sources and any saved ticket ID |
| SupportFlow 05 — Support Logging and Escalation | z57mQjK05TA0G5Fn | Execute Sub-workflow Trigger | Logging success and ticket result |

## 01 Knowledge ingestion

The Code node contains a deliberate snapshot of the canonical JSON, since n8n Cloud cannot open local files. Loop Over Items sends one source at a time. The data loader uses the title and content with source ID, category, owner, title and update date as metadata. Its splitter uses 600 characters and 100 characters of overlap. The Gemini embedding and Qdrant insertion subnodes index the passage. The summary counts completed outputs.

Use a fresh collection for each update. Copy the current approved JSON into the loader, change the collection in both the insert and summary nodes, and run once. Verify the resulting passages before pointing retrieval at the new version. The stock Qdrant node creates new point IDs, so rerunning against an existing collection can duplicate data. Preserve the previous collection until the replacement works.

## 02 Retrieval

The Qdrant vector store runs Get Many with the question and the same Gemini embedding model. The normalization node reads `document.pageContent`, `document.metadata` and `score`, preserves the request and filters scores below 0.60. Successful retrieval includes `retrieval_ok: true`, even if the documents array is empty. On a provider error the retrieval sub-workflow stops. Workflow 04 detects the missing success marker and sets the retrieval error flag.

## 03 Generation

The context gate prevents model calls when there are no qualifying passages. A Basic LLM Chain passes the question and passages as JSON, with the independent system prompt. The structured output parser checks shape. The final Code node checks status and source IDs against the retrieved documents. Invalid citations fall back. Provider and malformed output failures return an error.

## 04 Main chat

Input validation checks the message and session ID, creates a request ID when absent and strips sensitive input from downstream results. Separate routes handle invalid requests, privacy guidance, action requests and ordinary knowledge retrieval. The valid branches join at the sanitizer. The main workflow waits for the logger and only returns ticket IDs passed back by storage. The response node maps the result to its HTTP code.

## 05 Support automation

The interactions and tickets tables use request ID filters for upsert. A normal retry with the same ID updates the same row. Simultaneous first-time requests with the same ID are not guaranteed to deduplicate since Data Tables do not enforce a custom unique constraint here. The logger stores categorical issue text and only acknowledges a ticket when the returned row has the intended ticket ID.

## Restore and remap

Import the workflow snapshots or export native JSON from the n8n editor by opening each workflow and selecting **Download** from the workflow menu. Recreate the two schemas in `data/`, remap both Data Table nodes and the three Execute Sub-workflow nodes, and attach the existing Gemini and Qdrant credentials by type. Leave the webhook unpublished until access controls and publication approval are in place. Verify manual execution, then verify CORS and production URL before a demo.
