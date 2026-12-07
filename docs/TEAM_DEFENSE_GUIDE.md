# SupportFlow AI team defense guide

RAG means retrieval-augmented generation. Search first, then give the model the selected evidence. An ordinary chatbot can answer from model training alone. Here Gemini should answer only from fictional store passages found at request time. Unsupported answers fall back or can be reviewed through the simulated ticket queue.

An embedding represents text as numbers. The 3,072 dimensions are 3,072 numeric coordinates, not words. Similar text tends to produce vectors pointing in a similar direction. Qdrant stores the vectors and source metadata. Cosine similarity compares vector directions. Top K is the maximum candidate count returned by search. Chunking splits long text into searchable units and overlap carries boundary text into the next chunk.

n8n is the workflow runtime. An HTTPS webhook receives JSON, routes it through retrieval, generation and logging, and sends one reply. Gemini writes text from the current question and the selected evidence. Hallucination is an unsupported claim. Grounding means the evidence supports a claim. Source IDs help readers check grounding but cannot prove it. Escalation saves a simulated ticket. Credentials stay in n8n so browsers and repository readers never get provider keys.

The following sections describe responsibility divisions for the defense. They make no claims about individual student authorship.

## Member 1 — Frontend and System Integration

**Files and workflow:** frontend/index.html, style.css, app.js and Workflow 04.

**Node sequence and purpose:** Receive chat POST → Validate and route request → Check for a valid request → Check if knowledge search is needed → Run semantic retrieval → Preserve request on retrieval failure → Run grounded generation → Build sanitized outcome → Save interaction and eligible ticket → Assemble final chat response → Return JSON to the browser. Invalid inputs go straight to a 400 response. The sanitizer joins local and AI outcomes.

**Important code and expressions:** sendMessage posts IDs and text, appendMessage writes safe DOM text and setPending gates duplicate sends. The response node reads $json.response and $json.httpCode.

**Demonstration:** Show desktop and mobile. Submit a valid synthetic payload in the main n8n draft and trace it. Show the browser tests and contrast their mocked HTTP with real manual execution.

1. **Why a webhook?** It gives the static browser an HTTPS interface to the workflow.
2. **Why vanilla JS?** The interface needs DOM updates and fetch without a framework.
3. **Why disable Send?** A pending request already owns the composer.
4. **How do retries work?** The same message after a failure reuses its last request ID.
5. **What happens on timeout?** AbortController cancels the browser wait and shows a retry hint.
6. **Is browser timeout backend cancellation?** The backend can finish after the browser stops waiting.
7. **How are messages rendered?** Text nodes via textContent prevent interpreting HTML.
8. **What is a session ID?** An anonymous UUID for the current browser conversation.
9. **What does CORS do?** It controls cross-origin browser access. Server-side callers need separate access controls.
10. **Why no conversation memory?** Each question runs an independent retrieval request and chat history stays in the page.

## Member 2 — Knowledge Base and Indexing

**Files and workflow:** knowledge-base/ and Workflow 01.

**Node sequence and purpose:** Run manually → Load approved TechNova knowledge → Process one source at a time → Index passages in Qdrant → Summarize completed indexing. The insert uses the data loader, configured splitter and embedding subnodes.

**Important code and expressions:** The loader maps objects to n8n items. Expressions use $json.title, $json.content and stable source metadata from the current item.

**Demonstration:** Open a source in Markdown and JSON, show the same source ID in a Qdrant-backed retrieval, and show how the run summary counts completed source items.

1. **Why two formats?** Markdown is readable and JSON is the canonical machine-readable source.
2. **Why stable IDs?** Citations remain identifiable as content changes.
3. **Why one item at a time?** It avoids binding a document loader expression to the wrong item.
4. **Why join the title and text?** The title adds subject context to embedding and generation.
5. **What are 600 and 100?** Character limit and overlap used by the splitter.
6. **Will every record be split?** Only if a passage exceeds the splitter behavior for that limit.
7. **Why version collections?** A full new snapshot avoids mixed policy versions.
8. **Why not rerun on v1?** The node may create duplicate points in an existing collection.
9. **What is in metadata?** Source ID, title, category, owner and update date.
10. **Can Cloud read the Desktop JSON?** Cloud uses a deliberately copied snapshot in its Code node.

## Member 3 — RAG and Retrieval

**Files and workflow:** Workflow 02 and docs/retrieval-design.md.

**Node sequence and purpose:** Receive workflow input → Find four relevant passages → Normalize and filter matches. The Qdrant node embeds the question and queries the chosen collection. The normalizer returns a single structured item.

**Important code and expressions:** The query expression uses $json.message. The normalizer preserves request fields, reads score and metadata, and flags errors separately from empty results.

**Demonstration:** Inspect retrieved IDs and scores on a known question, then compare them with the final citations.

1. **What is semantic search?** It compares meaning represented by numeric vectors.
2. **What does top K mean here?** Ask Qdrant for up to four matches.
3. **What does 0.60 mean?** An experimental cosine-score cutoff.
4. **Is 0.60 a confidence percentage?** It is a similarity threshold.
5. **Why match embedding models?** Questions and documents need the same semantic vector space.
6. **Why inspect scores?** They show ranking behavior and help spot inappropriate matches.
7. **What if no item qualifies?** The normalizer returns documents as an empty array.
8. **What if Qdrant fails?** Retrieval sets a provider error flag.
9. **Does best match guarantee an answer?** The evidence can still be insufficient or off topic.
10. **What proves retrieval?** A live run returns content and stable IDs from the actual indexed collection.

## Member 4 — AI Generation and Guardrails

**Files and workflow:** prompts/system-prompt.md and Workflow 03.

**Node sequence and purpose:** Receive workflow input → Check for approved context → Generate a grounded answer → Validate status and citations. The false path returns a fallback or provider error. The model and parser attach to the chain.

**Important code and expressions:** JSON.stringify sends structured question and approved passages. The validator compares unique source IDs against request.documents and derives the response category from the cited passage.

**Demonstration:** Show an answered case with its supporting passage and an unsupported question. Compare its answer to the evidence.

1. **Why use a system prompt?** It defines the evidence, behavior and privacy rules.
2. **Why structure input as JSON?** The model can distinguish question and passages.
3. **Why use temperature 0.1?** It reduces sampling variability for policy answers.
4. **What does the parser check?** The output status and fields have the expected shape.
5. **Why validate source IDs again?** A valid JSON string could still name a nonexistent source.
6. **Does a valid ID prove a claim?** Check the answer against the passage separately.
7. **When is the model skipped?** When retrieval fails or yields no qualifying documents.
8. **What should an invention request get?** A fallback if it asks for a fabricated rule or private configuration.
9. **Why distinguish provider failure?** Users should know the service failed instead of being told knowledge is absent.
10. **What tools can Gemini call?** The Basic LLM Chain has no autonomous tools or conversation memory.

## Member 5 — Support Automation and Evaluation

**Files and workflow:** data/, tests/, and Workflow 05.

**Node sequence and purpose:** Receive workflow input → Prepare sanitized interaction → Upsert the interaction → Check interaction and ticket eligibility. An eligible route prepares, upserts and confirms a ticket. Other requests return logging confirmation without a ticket.

**Important code and expressions:** Ticket references use the request ID. Table filters match $json.request_id and map only the prepared fields. The confirmation checks the returned ticket ID.

**Demonstration:** Trigger an action request, locate the ticket row and resend using the same request ID. Show the held-out test results and metric denominators.

1. **What does upsert do?** It updates matching rows or inserts a new row.
2. **Why log categories instead of questions?** The team can inspect outcomes without storing unnecessary raw content.
3. **What is in a ticket issue?** A generic simulated support summary.
4. **When is a ticket returned?** After a successful storage response confirms the ID.
5. **Can the bot refund a customer?** It only saves a simulated request for review.
6. **What race remains?** Two concurrent first inserts with the same ID may both create rows.
7. **Why freeze cases?** It prevents changing expected answers to improve measured results.
8. **What is retrieval relevance?** Whether a suitable expected source was among the retrieved candidates.
9. **What is groundedness?** Whether each substantive answer is supported by retrieved passages.
10. **Why track provider-failure tests separately?** They check error behavior and should not count as normal service failures.
