# Evaluation

Expected statuses and source IDs were frozen in `tests/test-cases.csv`. The 30 final cases used authenticated n8n manual executions, real Qdrant queries and Gemini where applicable. Three independent Chromium tests exercised the desktop and mobile UI with intercepted requests. Browser-to-production HTTPS and CORS were not tested because the production webhook is unpublished.

| Metric | Result | Denominator |
|---|---:|---|
| Frozen cases passed | 30/30 | Includes the update and controlled failure |
| Grounded substantive answers | 18/18 | Reviewed against retrieved fictional passages |
| Retrieval relevance | 18/18 | Supported, paraphrased, and update questions |
| Correct expected citation | 18/18 | The same answerable cases |
| Expected fallbacks handled | 7/7 | Five unknown questions and two instruction override tests |
| Normal workflow outcomes completed | 29/29 | Excludes the controlled provider error |
| Median normal response | 2.12 s | 29 responses measured by the workflow |
| Browser tests | 3/3 | Local Chromium and mocked HTTP |

The 0.60 cutoff kept known shipping passages in the development run. Several unrelated prompts still found a superficially similar match, and generation correctly declined them. The live answer set was manually checked for factual support and the CSVs retain the actual text. Latency varied, including one normal request over 22 seconds. No end-user feedback was collected.

The revised Cairo estimate was tested in an isolated collection and retrieval was restored to v1. A nonexistent collection initially appeared as empty knowledge. An intentionally unknown embedding model produced a real provider error and exposed an error-routing bug. Retrieval now requires an explicit success marker and the rerun returned HTTP 503. The normal shipping smoke test and a simulated ticket retry subsequently passed on the restored configuration. Configuration and the frozen expected answers were kept separate.

Additional checks produced HTTP 400 for blank input, stripped a synthetic credential-shaped string before downstream processing, and confirmed that sequential retries produced exactly one ticket row and one interaction row. The test records in Cloud contain fictional data.
