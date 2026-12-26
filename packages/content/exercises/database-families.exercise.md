## Prompt

You are the first engineer on a two-year-old marketplace. Everything lives in
one Postgres instance: 400 GB, about 2,000 reads and 300 writes per second at
peak, p99 read latency 12 ms. The schema has 40 tables and the busiest three are
`listings`, `orders`, and `events`.

Three things have changed this quarter.

`events` now takes 25,000 inserts per second during flash sales — every view,
click, and scroll from the mobile app — and it is read back only as "the last
200 events for one user", for the activity feed. It is 70% of the database by
size and the autovacuum on it is now the largest source of replication lag.

`listings` has acquired per-category attributes. Cars have mileage, apartments
have floor area, and there are now 80 columns of which any given row uses nine.
Product wants to add two categories a month.

Finance has started asking questions nobody anticipated — refund rate by
category by month, seller cohort retention — directly against the primary.

Propose a storage plan for the next 18 months. For each of the three workloads,
say which family it should live in and why, what the move costs, and what you
would leave in Postgres. State your assumptions about growth and about what the
team can operate before you design anything, and derive any number you need that
the prompt does not give you.

## Rubric

### 1. Assumptions and sizing

- **0** — No assumptions stated; the design begins with a product name.
- **1** — States some assumptions but does not quantify growth or operational capacity.
- **2** — States assumptions about growth and team capacity, and derives at least one number the prompt does not give (for example `events` volume per day, or what 25,000 inserts per second implies for storage per month).
- **3** — Also says which assumption, if wrong, would change the recommendation, and what evidence would settle it.

### 2. Matching each workload to a family

- **0** — Picks products without reference to the access pattern, or proposes "NoSQL" as a single answer.
- **1** — Names a family per workload but justifies it by scale rather than by data model.
- **2** — Justifies each choice by the actual query shape: single-partition read for the feed, per-category attributes for listings, unplanned joins for finance — and names a concrete system for each.
- **3** — Also identifies at least one workload that should stay where it is, and argues against moving it even though a different family would fit.

### 3. The cost of leaving relational

- **0** — Treats the move as free, or discusses only migration effort.
- **1** — Mentions that joins or constraints are lost without saying what replaces them.
- **2** — Names what specifically is lost for each moved workload — joins, enforced uniqueness or referential integrity, ad-hoc queryability — and says where that responsibility moves to.
- **3** — Also identifies an invariant currently enforced by the database that would become a race in application code, and proposes how to hold it.

### 4. Operational burden and the analytics path

- **0** — Proposes several new stores with no account of who runs them.
- **1** — Acknowledges operational cost in general terms.
- **2** — Bounds the number of new stores with a reason, and routes the finance queries off the primary — a read replica or an analytical copy — rather than leaving them competing with user traffic.
- **3** — Also says how the analytical copy stays current, and what staleness finance can tolerate, stated as a number.

### 5. Sequencing and reversibility

- **0** — Presents an end state with no path to it.
- **1** — Gives an ordering but no checkpoints.
- **2** — Sequences the moves so the riskiest is not first, and states what must be true before each step proceeds.
- **3** — Also names, for each move, whether it can be reversed and at what point it cannot, and chooses the order partly on that basis.
