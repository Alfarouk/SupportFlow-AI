# Chat API

Send `POST /webhook/supportflow-chat` with `Content-Type: application/json`. Send a UUID for `session_id`, an optional UUID `request_id`, and a trimmed `message` of 1–1,000 characters. Reuse the request ID for retries. The browser generates IDs locally.

```json
{"session_id":"9a278660-b386-4bfe-a887-5106fdd324a1","request_id":"a851ba87-248a-4a98-a279-cbc19713efd4","message":"What is your return policy?"}
```

A response includes `request_id`, `status`, `answer`, `category`, `sources` (objects with `id` and `title`), `ticket_id` (string or null) and `response_time_ms`. An answered response includes validated citations. Eligible fallback and escalation responses can include saved simulated ticket IDs.

| HTTP | Status | Meaning |
|---|---|---|
| 200 | answered, fallback or escalated | A normal business outcome |
| 400 | error | Invalid input |
| 503 | error | Provider or required ticket storage failed |

The draft accepts the local origins `http://127.0.0.1:4173` and `http://localhost:4173`. Add the approved hosted origin before deployment. Protect public access independently of CORS. The session ID identifies a browser chat instance and is not a login.
