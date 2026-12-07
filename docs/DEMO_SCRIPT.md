# Demo script

1. Start the local static preview with `npm run dev`. Show desktop and narrow mobile layout. The saved screenshots show the local UI.
2. In n8n, manually run the main draft with a fictional question and valid session UUID. Ask a return-policy question and trace the retrieved IDs through generation into the final sources.
3. Ask an unsupported question and show the fallback. Ask to cancel a fictional order, then find its saved ticket by request ID in the tickets Data Table.
4. Trace an ingestion execution from the canonical knowledge loader through the splitter, embeddings and the Qdrant insert node. Use existing execution evidence for demos. Only run fresh ingestion when creating a new collection.
5. Show the test CSVs and evaluation denominators. For a browser demo using live AI, first authorize and protect the endpoint, set its exact frontend origin and verify browser preflight.
