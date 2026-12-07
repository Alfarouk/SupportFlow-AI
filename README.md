# SupportFlow AI

SupportFlow AI is an undergraduate customer support project for TechNova, a fictional Egyptian electronics retailer. It uses real retrieval-augmented generation and saves eligible requests in a simulated support queue.

## Run locally

```sh
npm ci
npx playwright install chromium
npm run dev
npm test
```

Open http://127.0.0.1:4173/ and enter the privately supplied demo access code. The frontend uses the production n8n webhook in `frontend/config.js`. The code is held in memory until the page reloads. Share the code only with the team and instructors, then unpublish the main workflow after the demonstration.

The hosted demo is https://supportflow-ai-coral.vercel.app/. See [deployment verification](docs/DEPLOYMENT_VERIFICATION.md) for the live browser checks.

`npm test` runs isolated UI tests with intercepted requests. Run `node scripts/live-demo-check.js` while the local server is running to check the real endpoint. The script reads the code from `SUPPORTFLOW_DEMO_CODE` or the ignored `.env.demo-access` file. Pass the production site URL as its first argument to check the hosted site.

## Stack and accounts

The frontend uses HTML, CSS and vanilla JavaScript. n8n Cloud runs five workflows and the `interactions` and `tickets` Data Tables. The managed Qdrant Cloud cluster stores the 3,072-dimensional Cosine collection `supportflow_kb_v1`. n8n uses the saved Google Gemini and Qdrant credential types `googlePalmApi` and `qdrantApi`. The Gemini models are `gemini-3.5-flash-lite` and `gemini-embedding-001`. Node.js is for local preview and Playwright. The static deployment can use the existing private GitHub repository and Vercel.

The exact managed n8n version was not exposed in the available instance metadata. See the workflow snapshots for actual node type versions and the n8n editor for the managed build version.

## Set up or restore n8n

1. Follow the [workflow guide](docs/WORKFLOW_GUIDE.md) to restore the workflows and map credentials, tables and sub-workflow IDs.
2. Create the [interactions schema](data/interactions-schema.csv) and [tickets schema](data/tickets-schema.csv) in n8n. Keep provider credentials in n8n.
3. For a new collection, copy [canonical knowledge](knowledge-base/knowledge-base.json) into the ingestion loader. Run the ingestion draft once and verify actual retrieval and source metadata.
4. Test the main workflow with a manual POST payload described in the [API guide](docs/API_DOCUMENTATION.md). Review the CORS allowlist and approved abuse controls before publishing.
5. Configure [Vercel](vercel.json) for the static site root and use the approved production webhook URL in `frontend/config.js`. Verify HTTPS browser preflight and a complete request after publication.

## Project materials

- [Scope](PROJECT_SCOPE.md) and [progress](PROJECT_PROGRESS.md)
- [Architecture](docs/ARCHITECTURE.md) and [retrieval design](docs/retrieval-design.md)
- [Evaluation](docs/evaluation.md), [frozen test cases](tests/test-cases.csv) and [demo script](docs/DEMO_SCRIPT.md)
- [Five-member defense guide](docs/TEAM_DEFENSE_GUIDE.md)

## Limits and portability

The English demo uses fictional text and EGP prices. It handles each question independently and keeps the transcript only in the current browser page. Tickets simulate human review. The prototype cannot place orders or execute account, refund, cancellation or payment actions. CORS does not prevent non-browser abuse, and personal or payment data should never be entered.

The Cloud trial began December 7, 2026 and is expected to last about 14 days. Check the account for the actual end date. Preserve the workflow graphs, schemas, canonical knowledge and prompt in GitHub. To restore elsewhere, remap credentials and IDs and re-index into a fresh collection. Disable demo webhooks when the demo ends. Static frontend hosting does not keep the n8n backend running after the trial.
