# Retrieval design

Qdrant collection `supportflow_kb_v1` is configured for 3,072-dimensional Gemini Embedding 001 vectors with Cosine distance. Every canonical passage fits within the 600-character split size. The configured 100-character overlap applies when longer passages cross a split boundary. One record enters the subnode per loop iteration to protect metadata binding.

Top K is four and the baseline score cutoff is 0.60. A cosine score is a ranking signal. A relevant source sometimes ranks below an adjacent policy, and an unrelated question can still have a high score. The model receives the remaining candidate passages and is instructed to decline insufficient evidence. The evaluation uses frozen expected source IDs. Its results reflect this version of the corpus and the deployed prompt.

To update knowledge, preserve stable source IDs, index a full snapshot into a fresh versioned collection, and verify passages before switching retrieval. Keep the earlier collection for rollback.
