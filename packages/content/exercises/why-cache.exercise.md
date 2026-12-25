## Prompt

You own the product page service for a retailer. It serves 12,000 page renders a
second at peak. Each render needs three reads:

- **Product detail** — one row from Postgres, 4 ms, for one of 2 million products.
  Products are edited by merchandisers a few dozen times an hour.
- **Price** — a call to a pricing service, 35 ms, which applies promotions and
  regional rules. Prices change on a schedule, and occasionally within the
  minute when a promotion is pulled.
- **Stock level** — a call to the warehouse service, 25 ms, which is the number
  shown as "3 left in stock" and which is also checked again at checkout.

Traffic follows the usual shape: roughly 1% of products take about two thirds of
the page views, and the long tail is genuinely long. The team has been told to
"add Redis" and has 64 GB of cache memory budgeted. A product detail row is about
2 KB; a price is about 200 bytes.

Decide what to cache, what not to cache, and what hit rate each cached thing has
to reach to be worth it. Show the arithmetic. State what the page looks like to a
customer when each cached value is stale, and what happens to each origin on the
morning the cache is empty.

State your assumptions before you design. If you need a number the prompt does
not give you, derive it and show the derivation.

## Rubric

### 1. Choosing what to cache, with arithmetic

- **0** — Caches everything, or picks by intuition with no numbers.
- **1** — Picks plausibly but does not quantify the benefit of any choice.
- **2** — Applies the break-even test per read (lookup cost against origin cost) and ranks the three reads by what caching each one saves, noting that the 35 ms pricing call is the most valuable and the 4 ms row lookup the least.
- **3** — Also separates the two benefits — latency per request against load removed from each origin — and says which one is the binding constraint for each of the three reads.

### 2. Sizing against the working set

- **0** — No sizing; treats 64 GB as either obviously enough or obviously not.
- **1** — Multiplies total products by entry size and stops at "it does not fit" or "it fits".
- **2** — Derives that 2 million products at about 2 KB is roughly 4 GB, concludes the full catalogue fits comfortably, and notes that the sizing question is therefore about the working set and expiry rather than about capacity.
- **3** — Also reasons about what *else* will want that memory as the design grows (rendered fragments, search results, session data) and what happens to the hit rate as the hot share of the catalogue shifts over a day or a season.

### 3. Staleness, per field

- **0** — Applies one expiry to everything, or does not mention staleness.
- **1** — Notes that cached data can be stale without distinguishing between the three fields.
- **2** — Gives each field its own tolerance with a justification: a stale product description is cosmetic, a stale price is a commercial and possibly legal problem, and a stale stock level is a promise the system may not keep.
- **3** — Also names where the correctness actually has to be enforced — the price and stock check at checkout — and uses that to argue that the page may show a cached value that the order path re-reads fresh.

### 4. The empty-cache morning

- **0** — Does not consider a cold cache.
- **1** — Mentions that a cold cache causes misses without quantifying the load.
- **2** — Computes the load each origin would see at 12,000 renders a second with no cache (12,000 reads a second against each of three origins), compares that with what each can take, and names a mechanism that bounds it.
- **3** — Also distinguishes the slow fill after a deploy from the instantaneous one after a cache failure, and states which origin breaks first and what the customer sees while it does.

### 5. Deciding not to cache something

- **0** — Caches all three reads with no argument against any of them.
- **1** — Excludes something but on vague grounds ("it changes too often").
- **2** — Argues a specific exclusion or a specific bound — for example reading stock fresh, or caching it for only a few seconds — from the cost of being wrong rather than from the cost of the query.
- **3** — Also states the condition under which that decision should be revisited (a load figure, a latency budget, or a change in how stock is used on the page), so the choice is reversible rather than permanent.
