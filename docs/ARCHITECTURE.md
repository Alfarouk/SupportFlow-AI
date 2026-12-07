# Architecture

```mermaid
flowchart LR
    UI[Static TechNova chat] -->|JSON POST| W4[04 Chat orchestration]
    W1[01 Manual knowledge ingestion] --> E[Gemini Embedding 001]
    E --> Q[(Qdrant knowledge)]
    W4 --> W2[02 Semantic retrieval]
    W2 --> Q
    W2 --> E
    W4 --> W3[03 Grounded generation]
    W3 --> G[Gemini 3.5 Flash-Lite]
    W4 --> W5[05 Support automation]
    W5 --> D[(n8n interactions and tickets)]
```

Webhook validation precedes provider calls. Sensitive inputs are stripped from downstream items, and action requests bypass retrieval and generation when recognized. Retrieval returns score-filtered source documents. Generation sees the current question and the selected passages, validates citations and returns one result. Logging stores category, outcome, time and source IDs, with generic issue summaries for eligible simulated tickets. The browser renders text and source titles using DOM text nodes.

The repository holds the canonical JSON and versioned workflow snapshots. n8n Cloud runs the workflows. Changes to GitHub do not update Cloud workflow definitions. The knowledge base and hosted frontend can evolve separately while preserving the webhook contract.
