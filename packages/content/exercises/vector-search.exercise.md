## Prompt

A legal research product indexes case documents for 900 law firms. The corpus is
42 million chunks, growing by 60,000 chunks a day, embedded at 1,024 dimensions.
Every query must be restricted to the documents one firm is licensed to read;
licences vary per firm and change weekly. The largest firm is licensed for 31
million of the 42 million chunks, and the median firm for 400,000.

Search traffic is 45 queries per second at peak, with a 250 ms p95 budget for
retrieval alone — the product spends the rest of its second-long budget on a
re-ranker and generation. Today the service runs one HNSW index over the whole
corpus and post-filters by licence. Users of small firms report that search
"finds nothing"; users of the largest firm are happy.

Design the retrieval layer you would actually run. State your assumptions and
derive any number your argument depends on that the prompt does not supply.

## Rubric

### 1. Assumptions and derived numbers

- **0** — No assumptions stated and no arithmetic attempted.
- **1** — States assumptions but reasons about scale qualitatively, with no figures.
- **2** — States assumptions about growth and query mix, and derives the figures the argument needs: index memory for 42 million 1,024-dimension vectors, the per-query distance budget implied by 45 queries per second at 250 ms, or the daily re-embedding volume.
- **3** — Also derives the expected survivor count of a post-filtered top-k for the median firm, and uses that number as the diagnosis rather than as an illustration.

### 2. Diagnosing the reported fault

- **0** — Treats "finds nothing" as a relevance or embedding problem.
- **1** — Identifies post-filtering as the cause but does not connect it to the licence distribution.
- **2** — Explains that the predicate is applied after the result count is fixed, so a firm licensed for 1% of the corpus keeps a small fraction of a top-10, and notes that the largest firm is happy precisely because it is licensed for three quarters of the corpus.
- **3** — Also observes that the fault is invisible in the serving metrics — an empty result set returns successfully, at normal latency — and names what would have surfaced it.

### 3. The filtering design

- **0** — Proposes raising k, or a better embedding model.
- **1** — Proposes pre-filtering with no account of what it costs the index.
- **2** — Chooses between filterable-index traversal and partitioning by licence or firm, and states the real cost of the chosen option: a graph walk that must test a predicate at every step, or an index per partition with its own memory floor and build cost.
- **3** — Also handles the two ends of the distribution differently and justifies it — a shared index with in-traversal filtering for firms licensed for most of the corpus, dedicated or partitioned indexes for the long tail — and says how a firm moves between the two.

### 4. Recall, latency and memory

- **0** — Names no target for any of the three.
- **1** — Sets a latency target only, with index parameters left at defaults.
- **2** — States a recall target, explains what it is traded against on this hardware, and describes how recall will be measured — brute-force ground truth on a sampled set of real queries, run on a schedule.
- **3** — Also says what happens when a weekly licence change invalidates partitions, and gives the signal and threshold that would trigger re-tuning or a different index family.

### 5. Communication

- **0** — Unstructured; a reader cannot follow the design.
- **1** — Follows a structure but buries the diagnosis.
- **2** — Leads with the diagnosis and the one decision that follows from it, then supports it with the arithmetic.
- **3** — Also states the strongest argument against the chosen design — most plausibly the operational cost of hundreds of partitioned indexes against one simple index — and says what evidence would change the decision.
