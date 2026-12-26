## Prompt

A ticketing platform sells seats for live events. Three regions — North
America, Europe and Asia-Pacific — each with a full application stack, reading
from regional replicas of a globally replicated store. Replication lag between
regions sits at 300 ms at the median and 4 seconds at the 99th percentile, and
has twice exceeded 90 seconds during network incidents.

Current state: every read in the product goes to the regional replica. Nobody
ever made that decision; it is what the client library does by default.

The product, in the order a user meets it:

- A browse page showing which events still have tickets. 40 million views a
  month.
- A seat map for one event, updated as other people hold seats. Popular events
  draw 30,000 concurrent viewers in the first minute of a sale.
- A hold placed on a seat for 8 minutes while the buyer pays.
- The purchase itself, which charges a card.
- The buyer's order history, which they refresh immediately after buying.
- A promoter dashboard showing tickets sold and revenue, refreshed every few
  minutes.
- Access control: a promoter's staff can be granted and revoked access to an
  event's door-scanning app.

Last quarter 180 double-sold seats were refunded, at an average cost of $64
each including the support time and a goodwill credit. The support team has a
macro for it. Engineering has proposed making every read strongly consistent,
which measurements put at an extra 85 ms on the median read and would make each
region unable to serve reads while it cannot reach a quorum.

Decide the guarantee for each of the seven items, derive the numbers your
argument needs, and produce the record.

## Rubric

### 1. Models restated as what a user sees

- **0** — Names consistency models without saying what any of them means for a user.
- **1** — Describes the anomalies loosely, with no window named for any item.
- **2** — For each of the seven items, gives the specific observable anomaly and the staleness budget in a unit of time, such as "a browse page may show availability up to 30 seconds old" — in sentences someone outside engineering could agree or disagree with.
- **3** — Also distinguishes the median case from the 99th-percentile and incident cases, and says what the user sees in each, rather than quoting one number as though lag were constant.

### 2. Sorting by the cost of being wrong

- **0** — Applies one guarantee to everything, in either direction.
- **1** — Separates "important" from "unimportant" data without reference to cost.
- **2** — Ranks the seven items by what staleness costs, and identifies the point that actually matters: the irreversible commitments — the hold, the purchase and the revocation — rather than the high-volume reads, with the browse page and the dashboard explicitly placed in the cheap band despite their traffic.
- **3** — Also explains why the seat map is a harder case than it looks, since it is a high-volume read whose staleness directly drives the rate of doomed holds.

### 3. The arithmetic, on both sides

- **0** — Argues from intuition with no figures.
- **1** — Quotes the $64 and the 85 ms without combining either into a comparison.
- **2** — Derives an expected cost of staleness from the 180 refunds and $64, and an expected cost of strictness from the 85 ms applied to the read volume of each path it would actually cover — showing that the two sides are not being compared across the same set of reads.
- **3** — Also prices the third option: a weaker guarantee on the seat map with a strong check at the point of hold, plus the existing refund path as the detect-and-correct mechanism, and compares all three.

### 4. Tiers that survive contact with the codebase

- **0** — Produces a table of guarantees with no mechanism.
- **1** — Assigns tiers but leaves enforcement to developer discipline.
- **2** — Makes the tier a property the caller must choose — a repository method, a client, a routing rule — so that choosing is unavoidable and reading the code shows what was chosen, and addresses what happens when a page joins data from two tiers.
- **3** — Also says what the system does when a region cannot reach a quorum for the strong tier: which operations refuse, which degrade, and what the user is told.

### 5. A record that ends the argument

- **0** — Documents the chosen models.
- **1** — Documents models and windows, with no cost or owner.
- **2** — Produces a register with, per data class, the tier, the staleness budget, the cost of being wrong, who accepted it and when — and names the tripwires that would reopen it, such as a market with different rules or a tenfold rise in sale-minute write volume.
- **3** — Also attaches each tripwire to a process that already runs, and states which entry the author is least confident in and what measurement would settle it.
