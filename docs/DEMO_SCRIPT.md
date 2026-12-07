# Demo script

1. Start the local static preview with `npm run dev`. Show desktop and narrow mobile layout. The saved screenshots show the local UI.
2. In n8n, manually run the main draft with a fictional question and valid session UUID. Ask a return-policy question and trace the retrieved IDs through generation into the final sources.
3. Ask an unsupported question and show the fallback. Ask to cancel a fictional order, then find its saved ticket by request ID in the tickets Data Table.
4. Trace an ingestion execution from the canonical knowledge loader through the splitter, embeddings and the Qdrant insert node. Use existing execution evidence for demos. Only run fresh ingestion when creating a new collection.
5. Open the published Vercel site at https://supportflow-ai-coral.vercel.app/ or the local preview at http://127.0.0.1:4173/. Enter the privately supplied demo access code, then show the grounded answer, fallback, and saved simulated ticket. Unpublish the webhook after the demonstration.
