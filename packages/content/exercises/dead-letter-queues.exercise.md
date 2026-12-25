## Prompt

You have inherited a document-processing pipeline. Customers upload files; a
chain of four queue-backed workers extracts text, classifies, redacts and
indexes them. The chain processes about 120,000 documents a day.

What you find on arrival:

- No dead-letter queue anywhere. Every worker retries forever.
- The extract worker has an open incident: a 90 MB PDF uploaded at 23:40 has
  been retried for eleven hours and 140,000 documents are behind it.
- The classify worker calls a model-serving endpoint that returns 503 for about
  0.3% of requests, and times out entirely for roughly two minutes during each
  of its deploys, which happen four times a day.
- The redact worker writes to an external storage bucket and then records the
  result in Postgres, as two separate steps.
- The index worker is the only one with a retry limit. It is set to 1.

Design the failure handling for the chain. Specify retry limits and backoff per
worker, where dead-letter queues go, what is captured with a dead-lettered
message, the redrive procedure, and the alerting. Then say which worker you
would change first and why.

State your assumptions before you design. If you need a number the prompt does
not give you, derive it and show the derivation.

## Rubric

### 1. Separating transient from deterministic failures

- **0** — Applies one retry policy to all four workers.
- **1** — Varies the policy but without reference to the failure each worker actually sees.
- **2** — Distinguishes them from the evidence: the 90 MB PDF is deterministic and must be set aside, the classify worker's 503s and deploy windows are transient and must be ridden out, so classify needs the longer retry budget and extract the shorter one.
- **3** — Also sizes the classify budget from the prompt's numbers — retries must span the two-minute deploy outage, so the attempts and their backoff have to add to more than two minutes — and shows the arithmetic.

### 2. Limits and backoff, chosen per worker

- **0** — Gives no numbers, or numbers with no justification.
- **1** — Gives a single limit for the chain without backoff.
- **2** — Proposes a limit and a backoff schedule per worker, and identifies that index's limit of 1 will dead-letter healthy documents on any restart.
- **3** — Also notes the interaction down the chain: four workers each retrying independently multiply the end-to-end worst-case latency for one document, and states what that total is under the proposed settings.

### 3. The redact worker's two steps

- **0** — Treats redact like the others.
- **1** — Notices the two steps without connecting them to replay.
- **2** — Identifies that a failure between the bucket write and the Postgres record leaves work half-done, so a redriven message repeats an external write, and makes the operation safe to repeat — a deterministic object key, or a check before writing.
- **3** — Also chooses the ordering that fails safe (record the intent before the external write) and says what a replay sees in each of the resulting states.

### 4. Triage context and redrive procedure

- **0** — Dead-letters the raw body only, or gives no redrive procedure.
- **1** — Lists some context fields but no procedure.
- **2** — Specifies the envelope — final exception, attempt count and times, source and message id, worker version, correlation id — with the original body preserved unchanged, and a redrive that fixes first, then replays at a bounded rate.
- **3** — Also addresses what should *not* be replayed: documents whose customer has since deleted the upload, and anything older than the retention the pipeline promises, with the decision recorded rather than silently dropped.

### 5. Alerting, ownership and the first change

- **0** — No alerting, or one alert for the whole chain.
- **1** — Alerts on depth only.
- **2** — Alerts on depth and on arrival rate separately, per queue, with an owner named for each dead-letter queue, and justifies the different urgencies.
- **3** — Also picks a defensible first change with a reason an on-call engineer would accept — a dead-letter queue and a limit on extract, because that is the live incident and 140,000 documents are stranded behind one file — and says what measurement would confirm the pipeline recovered.
