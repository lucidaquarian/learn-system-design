## Prompt

An internal knowledge search covers 6 million chunks drawn from 400,000 wiki
pages, tickets and design documents. It has run for two years on one embedding
model at 768 dimensions, with 350-token chunks and 40 tokens of overlap, in a
single HNSW index. It serves 12 queries per second during the working day and
roughly none overnight. About 9,000 source documents change each day, and the
ingestion pipeline embeds those changes within ten minutes.

Two proposals are on the table for next quarter. The first swaps in a newer
model at 1,536 dimensions that scores better on a public retrieval benchmark.
The second keeps the model and moves to 700-token chunks with 100 of overlap,
on the theory that answers are being cut in half. Nobody has measured either.

There is no eval set. Search quality is currently judged by a shared channel
where people paste bad results.

Produce the plan. State your assumptions and derive any number your argument
depends on that the prompt does not supply.

## Rubric

### 1. Assumptions and derived numbers

- **0** — No assumptions and no arithmetic.
- **1** — States assumptions but argues entirely qualitatively.
- **2** — Derives the figures that decide the plan: total tokens to re-embed, elapsed time at a stated sustained rate, index memory before and after the dimension change, and the storage the two indexes need side by side.
- **3** — Also notes that 9,000 documents a day keep changing during the migration, and derives what that implies for the new index catching up to the old one before any comparison is meaningful.

### 2. Sequencing the two proposals

- **0** — Runs both changes together, or picks one by preference.
- **1** — Separates them but gives no reason beyond caution.
- **2** — Argues that the two must be measured separately because each is a full re-index and running both at once leaves no way to attribute the result, and names which to try first and why.
- **3** — Also observes that the dimension change doubles index memory while the chunking change roughly halves the vector count, so the two move the capacity envelope in opposite directions, and accounts for that in the order.

### 3. The missing eval

- **0** — Proposes to judge the result by the complaints channel, or by the public benchmark.
- **1** — Says an eval set is needed without describing how to get one.
- **2** — Describes building an eval set from real queries — mined from logs and the complaints channel, with known good answers recorded — and sets the decision rule in advance: what number must move, by how much, for the change to ship.
- **3** — Also says what the eval set does not cover and how that gap will be watched, and treats the set as a durable asset the migration leaves behind rather than a one-off.

### 4. Running the migration

- **0** — Describes an in-place update, or omits what serves queries during it.
- **1** — Mentions building a second index but leaves cutover and rollback implicit.
- **2** — Gives the dual-index sequence concretely: schema-tagged indexes, the old one serving throughout, the delta of changed documents handled, an offline comparison, a flag cutover, and the old index retained for a stated period.
- **3** — Also says what makes the migration fail safely — what happens if the new index is behind, or the comparison is inconclusive — and names the signal that would stop it mid-flight.

### 5. Communication

- **0** — Unstructured; a reader cannot follow the plan.
- **1** — Follows a structure but buries the decision.
- **2** — Leads with the recommendation — most plausibly that neither change ships before an eval set exists — and supports it with the arithmetic.
- **3** — Also states the strongest argument against that recommendation, that building an eval set delays a change which may well be an improvement, and says what evidence would justify moving sooner.
