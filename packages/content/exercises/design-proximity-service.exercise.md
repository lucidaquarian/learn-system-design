## Prompt

A food-delivery company operates in 180 cities. Couriers are on bicycles and
mopeds, and the app has to answer two questions:

1. **For a restaurant that has just finished an order:** which couriers are
   within 1.5 km, free, and on the right vehicle type for the order?
2. **For a courier opening the app:** which open orders are within 3 km?

Operating facts:

- 220,000 couriers online at the dinner peak, reporting position every 5
  seconds.
- 46% of all orders come from 11 city centres that together are 0.3% of the
  covered area.
- The dispatcher has 400 ms end to end to offer an order, of which the
  proximity lookup may take 80 ms at p99.
- A courier who is offered an order and has already left the area is the
  single most common complaint from couriers.
- The company runs in one cloud region per continent, and a city never spans
  two regions.

Design the proximity layer. State your assumptions, and derive any number
your argument depends on that the prompt does not give you.

## Rubric

### 1. Assumptions and derived numbers

- **0** — No assumptions; no arithmetic.
- **1** — Repeats the given numbers without deriving anything from them.
- **2** — Derives the position-update rate from couriers and reporting interval, states the resulting write rate against the query rate, and uses the comparison to decide where the serving structure lives.
- **3** — Also sizes the per-city working set — couriers per dense cell, bytes per entry, memory per city — and shows that the chosen structure fits, or says what it shards by when it does not.

### 2. The spatial index

- **0** — Proposes a latitude-longitude index, or a distance computation over all rows.
- **1** — Names a scheme (geohash, quadtree, S2, PostGIS) without saying what the query does with it.
- **2** — Chooses a scheme, justifies it against at least one alternative on a property that matters here, gives the cell size and ties it explicitly to the 1.5 km and 3 km radii, and describes the query as cell lookup followed by exact distance.
- **3** — Also handles the two radii properly rather than assuming one cell size serves both — either different precisions per query type, or one precision with a stated candidate-count cost for the larger radius — and says what bounds the result set.

### 3. Boundaries and correctness

- **0** — Treats the cell as the answer.
- **1** — Mentions neighbouring cells without saying how many or why.
- **2** — Scans the cell and its neighbours, states the relationship between cell width and search radius that makes the scan complete, and filters candidates by true distance before returning them.
- **3** — Also states what the design does *not* guarantee: that the set returned is a snapshot, that a courier may have moved since reporting, and how the dispatcher is expected to handle an offer to someone who has left — which is the complaint named in the prompt.

### 4. Density skew

- **0** — Treats the map as uniform.
- **1** — Notes that city centres are dense without a mechanism.
- **2** — Gives a concrete response: varying precision by density, or an adaptive structure, plus a partitioning scheme that does not put 46% of load on one shard — and says how a hot range is split.
- **3** — Also reasons about the sparse end, where a 3 km radius in a low-density area returns nothing and the query has to widen or fail, and about the stadium case, where a cap on returned results is what keeps the worst query bounded.

### 5. Freshness, failure and what you would watch

- **0** — No account of staleness or failure.
- **1** — Mentions caching positions without saying what is lost when the cache is lost.
- **2** — States the durability requirement honestly (a position is worth little after thirty seconds), describes recovery after losing an in-memory shard, and separates the serving structure from the durable record kept for history.
- **3** — Also names the signals that reveal the design failing before couriers do: the age of positions in answered queries rather than query latency alone, candidate counts per query at the 99th percentile, offers declined because the courier had moved, and the region or city whose cell precision no longer fits its density.
