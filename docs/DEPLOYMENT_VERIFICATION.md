# Controlled demo verification

| Item | Result |
|---|---|
| Local preview | http://127.0.0.1:4173/ returned HTTP 200 |
| Vercel production | https://supportflow-ai-coral.vercel.app/ deployed from private GitHub `main` |
| Production webhook | `https://depi-2026.app.n8n.cloud/webhook/supportflow-chat` |
| Browser preflight | HTTP 204 for the local and Vercel origins |
| Missing demo access code | HTTP 403 from n8n |
| Real Chromium checks | Both origins returned a grounded shipping answer with `SHP-003`, a knowledge fallback and a simulated escalation ticket |
| Ticket storage | Both browser test tickets were found in the n8n Data Table |
| Isolated Chromium tests | 3 passed |

The static page asks for a shared code. Header Auth runs before the workflow, and the browser keeps the code in memory. Distribute it privately and unpublish workflow 04 after the demonstration. The cloud workflow snapshots intentionally omit credential references.

The main canvas was inspected in the authenticated editor. The full workflow screenshot set was not saved.
