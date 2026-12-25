## Prompt

A support product adds an "explain this ticket" panel. It calls a hosted model
through the vendor's API. It shipped three months ago and is now the second
largest line on the engineering invoice.

What was built: the panel posts the ticket, its comment thread and six retrieved
help-centre articles, then waits for the complete response and renders it. The
HTTP client has a 30-second timeout and retries twice on timeout with no delay.
Context assembly has no cap — a ticket with a long thread sends everything.

What is observed:

- Median response 3.1 s, p99 at 41 s. Support agents describe the panel as
  "usually broken".
- The invoice has grown 2.4× while panel usage grew 1.1×.
- During the vendor's degradation last month the service produced four times its
  normal spend in an hour, and almost none of the replies were displayed.
- Nobody can say what a single use of the panel costs.

You own this. Produce the plan: what you change, in what order, and what you
measure to know it worked. State your assumptions and derive the numbers your
argument depends on.

## Rubric

### 1. Diagnosis from the evidence

- **0** — Proposes fixes without connecting them to the symptoms.
- **1** — Names one cause, usually the missing output cap.
- **2** — Connects each symptom to a cause: no streaming explains the perceived latency, uncapped context explains the cost growth, and the retry policy explains the degradation-hour spend.
- **3** — Also explains why the p99 is 13× the median — that request cost and latency scale with thread length, which has a long tail — and says which measurement would confirm it.

### 2. Latency

- **0** — Proposes a faster model as the whole answer.
- **1** — Adds streaming without saying what else must change.
- **2** — Streams the response, and names the consequences that follow: a deadline on the stream as a whole rather than on the first byte, errors representable mid-stream, buffering intermediaries ruled out, and cancellation propagated when the agent closes the panel.
- **3** — Also separates time to first token from total completion time as two measured quantities with separate targets, and says which one the product's claim rests on.

### 3. Cost

- **0** — Proposes a budget alert.
- **1** — Caps output length only.
- **2** — Derives a per-call cost model from input and output tokens, caps both sides — maximum output tokens and a ceiling on assembled context, with a stated policy for what is dropped when a thread is too long — and gets per-call cost onto a dashboard.
- **3** — Also attributes cost per ticket or per team so the figure reaches whoever decides how much context to retrieve, and treats token growth as something to monitor rather than fix once.

### 4. Failure behaviour

- **0** — Leaves the retry policy alone.
- **1** — Removes retries.
- **2** — Replaces blind retry-on-timeout with a policy that distinguishes a connection failure from a request that may still be generating, adds a token-aware budget for retries, and states what the panel shows when the model is unavailable.
- **3** — Also specifies the degraded mode — a shorter prompt, a smaller model, or no panel — the signal that triggers it, and why that is better than queueing.

### 5. Communication

- **0** — A list of changes with no ordering or reasoning.
- **1** — Ordered, but the ordering is not justified.
- **2** — Sequences the work so the highest-value, lowest-risk change lands first, and says what each step is expected to move.
- **3** — Also states what is deliberately not being done and why, and gives the one measurement that would prove the plan wrong.
