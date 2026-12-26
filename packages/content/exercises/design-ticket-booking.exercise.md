## Prompt

A rail operator sells reserved seats on long-distance trains. They are
replacing a system that occasionally double-books, and the board has made
zero double-booking a release criterion.

What the domain adds:

- A seat is sold **per leg**. A passenger travelling A to D occupies the seat
  on legs A-B, B-C and C-D; another passenger may hold the same physical seat
  on leg D-E of the same train. Availability is therefore a question about a
  range, not a row.
- 140 trains a day, 480 seats each, and tickets open 90 days ahead.
- Two peaks: a daily trickle of 30 bookings a second, and a release moment for
  holiday travel at 9,000 a second for about four minutes.
- Group bookings of up to 40 seats must be all-or-nothing, and are 6% of
  revenue.
- The payment provider has a 1.8-second p95 and times out on about 0.3% of
  requests.
- Seats can be changed or cancelled up to departure, and a cancelled seat goes
  back on sale immediately.

Design the booking and inventory layer. State your assumptions, and derive any
number your argument depends on that the prompt does not give you.

## Rubric

### 1. Assumptions and derived numbers

- **0** — No assumptions; no arithmetic.
- **1** — Repeats the given rates without deriving anything.
- **2** — Derives the inventory size (trains, seats, legs, days on sale), the write rate at the release peak, and the number of serious purchase attempts the inventory can absorb, and uses the last of those to size admission.
- **3** — Also separates the two peaks explicitly and shows that a design sized for the daily trickle fails at release, or vice versa, naming which component gives way first.

### 2. Closing the check-then-act gap

- **0** — Reads availability and then writes it, with no account of concurrency.
- **1** — Mentions locking or transactions without a concrete statement.
- **2** — Gives the actual claim mechanism, shows it has no gap between checking and acting, and says what a losing request receives and when.
- **3** — Also chooses between optimistic and pessimistic deliberately for this workload rather than by habit, and says what changes at the release peak that might justify the other choice.

### 3. Per-leg inventory

- **0** — Treats a seat as a single row that is either sold or not.
- **1** — Notices legs exist but models availability as a whole-journey property.
- **2** — Models the seat-leg as the unit of inventory, shows how a multi-leg journey is claimed atomically, and explains how a search for availability over a range is answered without scanning every leg.
- **3** — Also handles the interaction between per-leg inventory and group bookings: an all-or-nothing claim over 40 seats and several legs is a multi-row constraint, and the answer names the write-skew risk and how it is prevented rather than assuming row-level atomicity covers it.

### 4. The release peak

- **0** — Assumes the database absorbs 9,000 writes a second on contended rows.
- **1** — Proposes caching or scaling without protecting the inventory.
- **2** — Gates admission by what the inventory can absorb, enforces the gate somewhere a client cannot bypass, and separates the read path (people browsing availability) from the write path, stating what staleness the read path is allowed.
- **3** — Also says what the system does when the gate is wrong — too tight and seats go unsold, too loose and contention forms — and what it measures to find out which is happening while the sale is running.

### 5. Payment, cancellation, and what you would watch

- **0** — Treats payment as a step that either works or does not.
- **1** — Mentions a saga or compensations without distinguishing failure from uncertainty.
- **2** — Separates decline, timeout and late success, gives the correct inventory action for each, and uses an idempotency key derived from the hold so a retry cannot charge twice.
- **3** — Also covers the reverse flow — a cancellation returning a seat-leg to sale, and the race between a cancellation and a concurrent purchase — and names the signals that reveal double-booking risk before a passenger does: holds released on unknown payment outcomes, conditional updates affecting zero rows at an unusual rate, and reconciliation mismatches against the provider.
