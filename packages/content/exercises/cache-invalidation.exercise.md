## Prompt

A news publisher serves 60,000 page views a second across 400,000 articles.
Three caches sit between a reader and the database, and nobody designed them as
a set:

- A CDN caching whole article pages for 10 minutes, keyed by URL.
- An application cache holding rendered HTML fragments — the article body, the
  "related stories" block, the section front — for 5 minutes.
- A query cache holding article rows and section listings for 60 seconds.

Yesterday an article was published with a factual error about a named
individual. The legal team asked for it to be corrected "immediately". The
correction was made in the database within two minutes. Readers were still
served the uncorrected text 14 minutes later, and one screenshot of it is now
circulating.

Design the invalidation path for a correction. Cover: which keys in which tiers
a single article edit invalidates and how the system knows the list; what
happens when an invalidation fails to reach one tier; what the publisher can
honestly promise about how fast a correction takes effect; and what you would
change about the three caches so that this promise does not depend on everything
working.

State your assumptions before you design. If you need a number the prompt does
not give you, derive it and show the derivation.

## Rubric

### 1. Mapping the fan-out

- **0** — Treats the problem as one cache and one key.
- **1** — Lists the three tiers but not the keys an edit touches in each.
- **2** — Enumerates the affected entries per tier — the article URL at the CDN, several fragments in the application cache, the row and any listing that quotes the article in the query cache — and states explicitly that nothing in the system currently holds that mapping.
- **3** — Also proposes where the mapping should live so it stays correct as features are added, such as surrogate keys or cache tags recorded at render time rather than a list maintained by hand.

### 2. Reliability of the invalidation itself

- **0** — Assumes the deletes succeed.
- **1** — Notes that an invalidation might fail but does not design for it.
- **2** — Treats invalidation as an at-least-once delivery problem — retries, a durable queue or a change feed rather than a call made inline in the request — and keeps a bounded expiry behind it as the backstop.
- **3** — Also says how a failed invalidation is detected and surfaced, rather than being discovered by a reader, and what the system does when one tier is unreachable for minutes.

### 3. Accounting for the 14 minutes

- **0** — Does not explain the observed delay.
- **1** — Blames one tier without arithmetic.
- **2** — Shows that the tiers compose rather than overlap: an entry can be re-cached downstream from a stale upstream copy, so the worst case is closer to the sum of the expiries than to the longest one, which accounts for the observed time.
- **3** — Also identifies which tier is unreachable by invalidation at all in the general case — anything already delivered to a reader's browser — and bounds what can be promised because of it.

### 4. What is actually promised

- **0** — Promises "immediate", or makes no commitment.
- **1** — Gives a number with no reasoning behind it.
- **2** — States a defensible worst case and a typical case, derives both from the design, and separates "the correction is live for new readers" from "no reader can still be looking at the old text".
- **3** — Also names the lever that would shorten it further and its price in origin load, so the publisher is choosing a point on a curve rather than being given a constant.

### 5. Changing the design, not just the operation

- **0** — Proposes only a manual runbook for the next incident.
- **1** — Suggests shorter expiries everywhere without costing them.
- **2** — Proposes at least one structural change — versioned or content-addressed article URLs, a purge-by-tag path at the CDN, or collapsing two tiers into one — and states what it costs and what it makes impossible.
- **3** — Also distinguishes the routine case from the legal one, allowing an expensive path to be used rarely rather than making every publish pay for the worst case.
