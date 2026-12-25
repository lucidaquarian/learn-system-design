## Prompt

A content platform runs a deduplication service. Every incoming item carries a
`content_hash`, and the service must answer "have we ingested this hash
before?" so that duplicates are not reprocessed. Reprocessing an item costs
about four seconds of compute; discarding a genuinely new item means the
content never appears on the platform.

There are 9 billion hashes recorded, growing by 400 million a month. The
service answers 60,000 queries per second with a p99 target of 5 ms. The
authoritative set lives in a key-value store whose p99 lookup is 9 ms.

A engineer proposes putting a Bloom filter in front of the key-value store.

Evaluate the proposal: say whether the asymmetry points the right way, size
the filter, and give the design. If it does not work as proposed, say what you
would do instead.

## Rubric

### 1. Direction of the error

- **0** — Does not consider what a false positive does here.
- **1** — Mentions false positives without tracing the consequence.
- **2** — Works out that a false positive means "maybe seen", which must then be resolved by the authoritative lookup, so the filter is safe — and that the dangerous direction, discarding a new item, would require a false negative, which cannot occur.
- **3** — Also states what would change if the service treated "maybe" as "seen" to save the lookup, and rejects that shortcut explicitly with the cost of the resulting content loss.

### 2. Sizing

- **0** — No arithmetic.
- **1** — Picks a false-positive rate without connecting it to memory or to the resulting lookup rate.
- **2** — Computes the filter's size at a chosen rate — around 11 GB at ten bits per key for 9 billion keys — and derives the share of queries that still reach the key-value store, including the duplicates that legitimately hit it.
- **3** — Also chooses the rate deliberately by comparing the memory cost of each extra five bits per key against the lookups it removes, and sanity-checks the result against the latency budget.

### 3. Growth

- **0** — Treats the filter as a fixed structure that will keep working.
- **1** — Notes that it will fill up.
- **2** — Addresses the 400 million a month directly: a filter cannot be resized, so proposes segmenting by time or by hash range, with a sized filter per immutable segment, and says how a query consults the set of them.
- **3** — Also says what happens to old segments — retained, rolled up, or expired — and what the query cost becomes as the number of segments grows.

### 4. Latency and placement

- **0** — Does not address the p99 target.
- **1** — Asserts the filter is fast without showing the effect on p99.
- **2** — Shows that filter hits are served from memory in microseconds while the surviving fraction pays the 9 ms lookup, and computes whether the blended p99 meets 5 ms — noting that p99 is governed by the share of queries that reach the store.
- **3** — Also places the filter concretely (in-process per replica, or a shared service) and states the consequence of that choice for memory footprint, warm-up after a restart, and consistency between replicas.

### 5. Alternatives and honesty about limits

- **0** — Recommends the filter with no alternatives considered.
- **1** — Mentions another structure by name only.
- **2** — Compares at least one alternative — a cuckoo filter for deletion, or sharding the authoritative store so lookups are cheap enough not to need a filter — and gives the condition under which it would win.
- **3** — Also names what the team should measure after shipping to know the filter is still earning its memory, and the threshold at which it would be resized or removed.
