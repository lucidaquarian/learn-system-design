## Prompt

You run the cache in front of a document store for a legal research product.
Facts:

- 40 GB of cache memory, holding about 8 million documents at roughly 5 KB each.
- Interactive traffic is 30,000 reads a second during business hours, heavily
  concentrated: about 2% of documents take two thirds of the reads.
- Hit rate during business hours is 94%. On a miss the document store takes
  60 ms and can sustain about 5,000 reads a second before queueing.
- The cache is configured `allkeys-lru` with a 6-hour time to live.

Every night at 02:00 an indexing job reads every document that changed in the
last 24 hours — about 1.5 million documents, each exactly once, at whatever rate
the store will give it. Since the job was introduced, the 09:00 hit rate starts
at 31% and takes about 40 minutes to climb back to 94%, and the on-call engineer
has been paged twice for document store latency during that window.

Diagnose what is happening and propose a fix. Give at least two options with
different costs, say which you would ship and why, and state how you would
confirm it worked. Do not assume you can stop running the indexing job.

State your assumptions before you design. If you need a number the prompt does
not give you, derive it and show the derivation.

## Rubric

### 1. Naming the mechanism

- **0** — Blames the time to live, memory size, or the database, with no mechanism.
- **1** — Identifies that the job pollutes the cache but not why LRU specifically allows it.
- **2** — States that every key the job touches is maximally recent, so LRU evicts the hot set in favour of 1.5 million documents nobody will request again, and notes that 1.5 million entries is a substantial fraction of the 8 million the cache holds.
- **3** — Also separates the two costs cleanly: the job's own misses are unavoidable, while the eviction of the working set is the avoidable part, and the morning symptom is the second one.

### 2. Quantifying the morning

- **0** — No numbers.
- **1** — Repeats the given hit rates without deriving load.
- **2** — Derives the miss load at 09:00 from 30,000 reads a second at a 31% hit rate — roughly 20,000 reads a second against a store that queues above 5,000 — and connects that directly to the pages.
- **3** — Also reasons about the 40-minute recovery as the time to refill the working set at the current request rate, and identifies what sets that duration.

### 3. At least two real options, with costs

- **0** — One option, or options that amount to "add more memory".
- **1** — Two options but without their costs or their drawbacks.
- **2** — Gives two or more of: a scan-resistant or admission-based policy, a separate cache or namespace for the job, having the job bypass the cache entirely, pre-warming before the business day, or rate-limiting the job — each with its implementation cost and its drawback.
- **3** — Also says which options do not require the job's cooperation, which matters because the team that owns the job may not be the team taking the pages.

### 4. The recommendation

- **0** — No clear choice.
- **1** — Chooses without comparing against the alternatives.
- **2** — Picks one, justifies it against the others on effort, blast radius and how much of the problem it removes, and names what it does *not* fix.
- **3** — Also states what would have to be true for the second-choice option to become the right one.

### 5. Confirming it worked

- **0** — No verification.
- **1** — Says the hit rate should improve, with no target or measurement.
- **2** — Names the measurement and its target — 09:00 hit rate at or near 94%, store reads staying under 5,000 a second, no recovery ramp — and says over how many nights it would be observed.
- **3** — Also names a leading indicator visible during the job rather than the next morning (eviction rate, or the hit rate of the hot key set measured during the run), so a regression is caught at 02:30 rather than at 09:00.
