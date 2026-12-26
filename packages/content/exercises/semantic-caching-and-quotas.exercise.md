## Prompt

You run the shared model-backed API for a company selling a customer-support
product. Roughly 400 customer organisations use it, each with their own
help-centre corpus. Three internal product teams call it.

Where things stand:

- No caching of any kind. Every question goes to the provider.
- One rate limit: 100 requests per minute per API key.
- Last month, one customer's nightly job — re-summarising its entire ticket
  archive — spent 40% of the company's model budget in six hours. Nobody noticed
  until the invoice.
- A product manager has read about semantic caching and wants it enabled
  globally "to cut the bill in half".
- Support leadership has asked whether answers can be shared between customers
  "since most questions are the same anyway".

Design the caching and limiting layer. Say what you would build first, what you
would refuse to build, and what you would need to measure before enabling
anything that could return a wrong answer.

## Rubric

### 1. Caching strategy and sequencing

- **0** — Enables semantic caching as asked, or declines to cache at all.
- **1** — Adds exact-key caching without specifying the key.
- **2** — Starts with exact-key caching, specifies the key in full (assembled prompt, model, version, parameters), and adds prefix reuse as the second, lower-risk win — with semantic caching deferred behind evidence.
- **3** — Also estimates the hit rate each layer plausibly delivers and says how it would be measured before building, so the sequencing is justified by expected value rather than by caution alone.

### 2. The false-hit risk, and the cross-customer question

- **0** — Treats semantic caching as a tuning problem.
- **1** — Mentions false hits without a way of bounding them.
- **2** — Explains the false-hit failure mode concretely, requires a labelled set and a measured false-hit rate before enabling it, and refuses to share answers across customer organisations — their corpora differ, so a question with the same wording has different correct answers.
- **3** — Also names which traffic is a defensible candidate (published, non-personalised content within one tenant) and which is never, and states what re-measurement is triggered by a threshold or embedding-model change.

### 3. Limits

- **0** — Raises or lowers the request limit.
- **1** — Adds a token limit without saying how it is enforced before the cost is known.
- **2** — Replaces request counting with per-tenant token buckets plus a spend cap over a longer window, requires an output ceiling, and admits on an estimate reconciled after completion.
- **3** — Also separates the two limits by purpose — the rate limit protects latency and should shed load, the spend cap protects the budget and should degrade first — and says who agreed which feature degrades.

### 4. The incident that already happened

- **0** — Does not address the nightly job.
- **1** — Blocks the job or caps that customer.
- **2** — Shows how the design prevents a repeat without blocking legitimate batch work: a separate quota or priority for background traffic, spend visible per tenant in near real time, and an alert on burn rate rather than on the invoice.
- **3** — Also distinguishes the two failures — the spend, and the six hours of not knowing — and treats the detection gap as the more serious of the two.

### 5. Communication

- **0** — A list of features.
- **1** — Structured, but does not engage with the two requests from stakeholders.
- **2** — Answers both stakeholder questions directly, including the refusal, and gives the reason in terms a non-engineer can act on.
- **3** — Also offers the product manager a concrete path to the outcome they wanted — what would have to be true, and how it would be shown — rather than only a no.
