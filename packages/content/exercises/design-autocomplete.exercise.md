## Prompt

A grocery retailer wants autocomplete in its app's search box. The catalogue is
180,000 products across 11 countries and 7 languages, and each country has its
own catalogue, pricing and availability. Suggestions must respect the store the
shopper has selected: suggesting an item that store does not stock is the
complaint the team hears most.

Scale and constraints:

- 9 million searches a day, with a sharp peak between 17:00 and 19:00 local
  time in each country.
- Mobile-first, and a significant share of users are on poor connections inside
  large buildings with thick walls.
- Prices and availability change through the day; a product that sells out
  should stop being suggested within about 15 minutes.
- The team runs in three regions and wants a suggestion served from the region
  nearest the shopper.

Design it. Derive the latency budget first, then let the rest follow from it.

## Rubric

### 1. The budget, derived rather than assumed

- **0** — No latency analysis.
- **1** — States a target with no breakdown.
- **2** — Derives the server's share from a stated end-to-end target minus a realistic round trip for the stated network conditions, notes that the poor-connection population has a much smaller server budget than the average user, and draws a conclusion from the number rather than just reporting it.
- **3** — Also derives request rate from searches and characters typed, states what the client must do (debounce, cache prefixes, cancel in flight) for that rate to hold, and says what the design does for users whose round trip alone exceeds the target.

### 2. Structure and what is precomputed

- **0** — A database query per keystroke.
- **1** — A trie with scoring done at request time.
- **2** — A prefix structure with ranked completions precomputed at the node, held in memory, with the index size estimated from the catalogue and the per-node storage justified against the budget.
- **3** — Also addresses the multilingual catalogue concretely — per-language or per-country indexes against one combined structure, with the memory and operational consequences of each — rather than treating 7 languages as a detail.

### 3. Store-level availability, which is the actual hard part

- **0** — Suggests from the global catalogue and ignores the store.
- **1** — Filters the result list by availability after the lookup, with no analysis.
- **2** — Recognises the tension: availability is per store and changes hourly, while the index is shared and rebuilt slowly — and resolves it explicitly, for example a shared index plus a compact per-store availability filter applied at serve time, with the filter's size and lookup cost stated.
- **3** — Also says what happens when the filter and the index disagree, which direction of error is preferable (suggesting something out of stock against hiding something in stock), and who decides that.

### 4. Updating within 15 minutes

- **0** — Rebuilds nightly.
- **1** — Rebuilds more often, with no mechanism.
- **2** — Separates a slow full rebuild from a fast path for availability and trending items, uses build-and-swap for the main index with versioned artefacts, and states the memory cost of holding two copies.
- **3** — Also gives the staleness the design actually achieves for each class of change, how it is monitored (the age of the serving index, not just error rates), and the behaviour when a build fails — which version keeps serving, and for how long that is acceptable.

### 5. Three regions, and whether to shard at all

- **0** — One global deployment.
- **1** — Shards by first character or by country with no reasoning about skew.
- **2** — Notices that the index is small enough to replicate in full to every serving node in every region, argues for replication over sharding on that basis, and explains what would have to change for that answer to flip.
- **3** — Also handles the per-region consequences: how a new index version reaches three regions, whether regions may serve different versions briefly, and what that means for a shopper whose request lands in a different region than their last one.
