## Prompt

You own the events API of an analytics product. `GET /v1/events` returns rows
from a table holding 40 billion events across 9,000 customer accounts; the
largest account holds 6 billion of them. Today the endpoint takes `page` and
`per_page`, sorts by `occurred_at DESC`, allows a filter on any of nineteen
columns, and has no maximum page size.

Three things are happening. Customers running full exports see them get slower
through the night and fail near the end. Two accounts routinely request
`per_page=50000`, and those requests hold a database connection for ninety
seconds each. And a customer has opened a ticket saying their warehouse is
missing events that the UI clearly shows — their nightly export walks 300,000
pages while events are still arriving.

Design the replacement. Cover, in this order: the pagination scheme and what
the cursor encodes; how an existing caller moves to it without their current
integration breaking; what you bound and how you enforce it; and how you
establish that the warehouse gap is closed rather than merely smaller.

State your assumptions about write rate, export concurrency and index coverage
before you design anything. If you need a number the prompt does not give you,
derive it and show the derivation.

## Rubric

### 1. The pagination scheme

- **0** — Keeps offset pagination, or proposes a scheme without saying what it fixes.
- **1** — Names keyset pagination without specifying the sort key or the comparison.
- **2** — Specifies a unique sort key with a tiebreaker, the comparison predicate, the index that serves it, and states that per-page cost is now independent of depth.
- **3** — Also names what is given up — no random access to page N, no cheap exact total — and says why that is acceptable here, or what is offered instead.

### 2. What the cursor carries

- **0** — Returns a raw row id or an offset as the cursor.
- **1** — Returns an opaque token but does not say what is inside it.
- **2** — Encodes the sort-key position, the direction, a fingerprint of the filter set, and a version; defines the behaviour when a cursor is replayed against different filters.
- **3** — Also decides whether the token is signed and why, and says what happens to a cursor issued before a schema or sort change.

### 3. Migrating existing callers

- **0** — Changes the endpoint's behaviour in place.
- **1** — Adds the new parameters and announces a deprecation with no measurement.
- **2** — Serves both schemes concurrently, defines what happens when a caller sends both, and measures per-caller usage of the old one before removing it.
- **3** — Also handles the caller who cannot change: a bounded offset mode that still works for shallow pages, or an explicit cap with a documented error, chosen with a reason.

### 4. Bounding the endpoint

- **0** — No bounds, or a single global rate limit.
- **1** — Adds a maximum page size but leaves filtering unrestricted.
- **2** — Clamps page size with stated defaults, restricts filters to indexed columns, requires a bounded time range, and gives a per-caller budget with a 429 and `Retry-After`.
- **3** — Also derives a number for at least one bound from the figures given — for example what `per_page` is affordable given the ninety-second connection hold — rather than choosing a round number.

### 5. Closing the warehouse gap

- **0** — Asserts the new scheme fixes it, with no verification.
- **1** — Explains why keyset pagination drops fewer rows, without a way to confirm it.
- **2** — Identifies the residual risk precisely (rows whose sort key changes, or rows arriving behind a watermark), chooses a mitigation, and defines a reconciliation check against a known count or checksum.
- **3** — Also specifies what the consumer must do on its side — idempotent application keyed on event id — and says how long the check must run to be convincing, given the customer's export schedule.
