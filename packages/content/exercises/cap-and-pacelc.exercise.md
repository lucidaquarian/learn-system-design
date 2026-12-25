## Prompt

A ticketing platform sells timed-entry slots for venues. It runs active-active
in two regions, `eu-west` and `us-east`, each with a full copy of the
inventory in a store that supports per-request consistency levels.

- 40,000 venues, each selling 50–4,000 slots per day.
- Peak: 9,000 reads per second and 900 writes per second, with 80% of a
  popular venue's inventory selling in the first 90 seconds of an on-sale.
- Cross-region round trip is 78 ms at p50 and 140 ms at p99. Intra-region is
  1.4 ms.
- The product requirement is a p95 of 250 ms for the page that shows remaining
  availability, measured in the user's own region.
- Overselling a slot costs a refund plus a support contact, averaging £18.
- The cross-region link has had three partitions in the past two years, of 4,
  9 and 31 minutes.

Decide what this system does during a partition, and what it does the rest of
the time, for each of the three operations: browsing availability, holding a
slot for 10 minutes, and confirming a purchase. State your assumptions, derive
any number your argument needs, and say what a user in the cut-off region sees
on their screen.

## Rubric

### 1. Assumptions and derived numbers

- **0** — No assumptions; no arithmetic.
- **1** — States assumptions but reasons entirely qualitatively about "stale data".
- **2** — States assumptions about read/write mix and on-sale burst shape, and derives at least one decisive figure — for example the share of the 250 ms budget a cross-region confirm would consume at p99, or expected oversells per minute of partition from the write rate.
- **3** — Also prices the partition: expected oversells across a 31-minute partition times £18, set against the revenue refused if the cut-off region stops selling for the same period, and uses that comparison rather than intuition to pick a side.

### 2. Separating the partition case from the healthy case

- **0** — Gives one consistency answer for the whole system.
- **1** — Discusses partitions only, or healthy-path latency only.
- **2** — Answers both PACELC clauses explicitly and separately: what happens during a partition, and what the healthy-path choice is, noting that these are independent decisions.
- **3** — Also shows the healthy-path choice is the one that dominates user-visible behaviour, because it applies to every request while partitions totalled 44 minutes in two years, and sizes that asymmetry.

### 3. Differentiating the three operations

- **0** — Applies one consistency level to all three operations.
- **1** — Notes the operations differ but assigns levels without justification.
- **2** — Assigns a defensible level per operation and justifies each from its cost of being wrong: a stale browse is cheap, a confirmed purchase that oversells is not.
- **3** — Also treats the hold as the interesting case, recognising that a hold is a short-lived exclusive claim and therefore the operation where the partition behaviour actually decides whether an oversell is possible at all.

### 4. What the user sees, and what the business owes them

- **0** — Describes database behaviour only.
- **1** — Says requests "fail" or "degrade" without saying what is rendered.
- **2** — States concretely what the cut-off region's users see for each operation — a stale count, a queue, a specific error — and what the business commits to afterwards, such as honouring or refunding a double-sold slot.
- **3** — Also names who owns that commitment outside engineering, and gives the one line that would go in a status page or a support script during a partition.

### 5. Operating and revisiting the choice

- **0** — Presents an end state with no detection, no recovery, no signals.
- **1** — Mentions reconciliation after the partition heals but gives no mechanism.
- **2** — Describes how divergence is detected and resolved when the link returns, which writes win, and what is monitored to know the design is behaving — for example oversells per day and the p95 of the availability page per region.
- **3** — Also names the thresholds that would reverse the decision, and a concrete way to rehearse it, such as a scheduled partition drill with the expected user-visible outcome written down in advance.
