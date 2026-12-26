## Prompt

A ticketing platform runs entirely in one region, `eu-west`. Three things
arrived in the same quarter.

1. **Latency.** 22% of traffic is now from Australia and Singapore. Those users
   see a p95 page load of 2.9 s against 700 ms in Europe. The page makes five
   sequential API calls.
2. **Availability.** A large customer's contract now requires 99.99% monthly
   availability and asks, in writing, what happens if `eu-west` is lost. The
   current answer is nightly backups in object storage.
3. **Residency.** A new client is a German public body. Its ticket records and
   the identities of its buyers must be stored and processed in Germany.

The system: a stateless API tier; one Postgres primary with two read replicas;
Redis for sessions and seat holds; an inventory table where a seat is held by a
row with a 10-minute expiry, written on every seat selection, roughly 180
writes per second at peak and 4,000 during an on-sale.

Seat holds are the business: two people must never hold the same seat.

Produce the design and the sequence you would build it in. State your
assumptions and derive any number your argument depends on that the prompt does
not supply.

## Rubric

### 1. Separating the three reasons

- **0** — One multi-region plan addressing all three at once, undifferentiated.
- **1** — Names the three but designs for them together.
- **2** — Treats them as three projects with different designs, and states which part of the system each one touches: reads for latency, the write path and the data for availability, and partitioning for residency.
- **3** — Also says which can be done independently and which must be decided together, with a reason — the residency partition and any write partitioning are the same decision.

### 2. The seat-hold write path

- **0** — Proposes accepting writes in several regions without addressing seat holds.
- **1** — Notes that writes are the hard part.
- **2** — Identifies the seat hold as the constraint that rules out conflict resolution after the fact: two regions accepting a hold on one seat is the failure the business cannot have, so seat writes need a single owner, whether that is one write region or a per-event home region.
- **3** — Also proposes a specific partition — by event, since a seat belongs to exactly one event — and reasons about what that does to the on-sale load, which concentrates on one event in one region.

### 3. Latency, quantified and bounded

- **0** — Asserts that a second region will make it fast.
- **1** — Proposes nearby compute without arithmetic.
- **2** — Uses the five sequential calls and a stated round-trip time to account for the 2.9 s, and shows what moving reads close actually recovers — and that a write still crosses.
- **3** — Also notes that a seat selection is a write, so the on-sale experience for those users improves less than the browsing experience, and says what else would have to change for that to improve.

### 4. The availability target, priced

- **0** — Claims 99.99% without reference to a design.
- **1** — Proposes a standby without a recovery time.
- **2** — Converts 99.99% into a monthly budget of about 4.4 minutes, states the recovery time of the proposed design as a sum of named parts, and says honestly whether a single failover fits inside the budget.
- **3** — Also reasons about what the contract actually requires versus what the design delivers, and either proposes the design that meets it or states what the team should commit to instead.

### 5. Residency without a second system

- **0** — Proposes a separate deployment for the German client with no integration story.
- **1** — Isolates the data without saying what breaks.
- **2** — Partitions the German records into a German home, and identifies what that costs: queries that previously spanned all tenants, reporting, and any global index over the partitioned data.
- **3** — Also names a global question the design can no longer answer cheaply, and proposes how it is answered instead — aggregates computed per region and combined, with what is lost in freshness.
