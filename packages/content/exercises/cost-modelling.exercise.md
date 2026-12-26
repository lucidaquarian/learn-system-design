## Prompt

You run platform engineering at a video-first social product. The monthly cloud
bill has gone from $310,000 to $780,000 in fourteen months while monthly active
users roughly doubled. The CFO has asked for a 30 percent reduction inside two
quarters and will not accept "we will look at reserved instances".

What you know:

- 9 million monthly active users; 1.4 billion content views a month.
- Median delivered video is 2.8 MB; roughly 55 percent of views are served from
  a CDN, and the rest come from origin.
- 2.1 PB of stored media, replicated three ways, growing about 90 TB a month.
  Nothing has ever been deleted and there is no tiering.
- The main application fleet is 2,400 vCPU, provisioned for a Friday-evening
  peak that is 4.5 times the weekly average. Nothing autoscales.
- A transcoding pipeline runs 40,000 vCPU-hours a month, entirely on-demand,
  and every job is restartable from its input file.
- Logs and metrics ingest 48 TB a month, with 400-day retention. Nobody has
  queried anything older than 30 days in the past year.
- The bill arrives as one account with no tags. Eleven teams deploy into it.

Build the model, name the three changes that get to 30 percent, and say what
each one costs in engineering time and in flexibility given up. State your
assumptions and derive any number your argument depends on that is not given
above.

## Rubric

### 1. A model built from unit economics

- **0** — Works from last month's invoice totals, with no rates or unit prices.
- **1** — Lists the cost categories but does not derive any of them from a rate times a price.
- **2** — Builds each major line from a stated rate and a stated unit price — egress from views, bytes and CDN offload; storage from the stored volume and replication; compute from provisioned vCPU-hours; telemetry from ingest and retention — and reconciles the total against the $780,000 actual, explaining any gap rather than hiding it.
- **3** — Also derives a cost per thousand views and per monthly active user, and uses it to say whether the problem is a unit-cost problem or a growth problem.

### 2. Finding where the money actually is

- **0** — Attacks the line that is easiest to change rather than the largest.
- **1** — Identifies one dominant line, with no ranking of the rest.
- **2** — Ranks the lines by size and identifies the three structural causes present here: origin egress at 45 percent of views, storage that is never tiered or expired, and a fixed fleet sized for a 4.5x peak that therefore runs at roughly 22 percent average utilisation.
- **3** — Also separates what is growing from what is merely large, and says which lines will have moved again by the time the two quarters are over.

### 3. Three changes that reach the target

- **0** — Proposes a discount commitment as the primary lever.
- **1** — Proposes changes without sizing any of them against the 30 percent target.
- **2** — Proposes three changes with a number attached to each — for example raising CDN offload, tiering or expiring cold media, and moving the restartable transcoding pipeline to spot — and shows the arithmetic by which they sum to roughly 30 percent.
- **3** — Also names what is deliberately not being done and why, and identifies the one change whose saving is most uncertain, with what would have to be measured to firm it up.

### 4. Commitments, and the flexibility they cost

- **0** — Buys a committed use discount across the whole current fleet.
- **1** — Mentions committed use and spot without connecting either to a specific workload.
- **2** — Applies each purchasing mode to the workload that fits it: spot for the restartable transcoding, a commitment only on the baseline that survives the utilisation work, on-demand for the peak — and states what each commitment gives up, including the architectural choices it freezes for its term.
- **3** — Also sequences the work so that no commitment is bought before the capacity it covers has been right-sized, and says what the organisation does if the forecast the commitment rests on turns out to be wrong.

### 5. Presenting it so the CFO and eleven teams can both act

- **0** — Delivers a single total with no assumptions shown.
- **1** — Shows the assumptions but gives one point estimate and no sensitivity.
- **2** — Presents assumptions beside the figures they produce, gives a conservative, expected and better-than-plan scenario, states the two assumptions the answer is most sensitive to, and proposes cost allocation tags plus a showback report so each of the eleven teams can see its own share.
- **3** — Also states the engineering cost of each change honestly, including what it will cost to keep operating, and names the product consequences — slower cold-media access, longer transcode tail latency — that someone outside engineering should be allowed to veto.
