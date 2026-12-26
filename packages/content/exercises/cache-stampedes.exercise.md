## Prompt

You own the homepage feed service for a video platform. Facts:

- 180,000 feed requests a second at peak, served from a Redis cluster.
- The feed for a given cohort is expensive: 900 ms of fan-out across four
  services to rebuild. There are about 50,000 cohorts, and the top 200 cohorts
  take roughly 40% of all requests.
- Feeds are cached with a flat 5-minute expiry, written by whichever request
  misses.
- The four backing services together can sustain about 3,000 rebuilds a second.

Two incidents in the last month:

1. At 19:04 on a Tuesday, p99 went from 80 ms to 4 seconds for about 90 seconds,
   with no deploy and no traffic change. It recurred at 19:09 and 19:14, each
   time smaller.
2. A Redis rolling restart took 6 minutes. During it, the backing services
   saturated, the feed service's thread pool filled, and the whole site returned
   errors for 11 minutes — five minutes longer than the restart.

Explain both incidents, then design the fix. Say which mitigation addresses
which incident, which addresses neither, and what you would measure to know it
worked.

State your assumptions before you design. If you need a number the prompt does
not give you, derive it and show the derivation.

## Rubric

### 1. Diagnosing the 19:04 pattern

- **0** — Attributes it to a traffic spike or an unrelated deploy.
- **1** — Says "a cache expired" without connecting the 5-minute interval to the recurrence.
- **2** — Identifies a synchronised expiry of hot cohorts: the flat 5-minute expiry, written together, comes due together, which is why the event repeats at exactly 5-minute intervals and decays as the population spreads out.
- **3** — Also derives the rebuild demand during the spike — the arrival rate for the top cohorts across a 900 ms rebuild window — and compares it with the 3,000 per second the backing services can take.

### 2. Diagnosing the restart

- **0** — Treats it as the same incident as the first.
- **1** — Says the cache was empty without quantifying the consequence.
- **2** — Shows that an empty cache offers the backing services the full 180,000 requests a second against a 3,000 ceiling — a factor of sixty — and explains the 11 minutes as a queue that kept growing after the trigger had passed.
- **3** — Also explains why it outlasted the restart: filled thread pools and queued work mean the system keeps failing after the cause is removed, so recovery needs load shedding rather than patience.

### 3. Matching mitigations to incidents

- **0** — Proposes one mitigation for both, or lists mitigations without matching them.
- **1** — Proposes relevant mitigations but does not say which incident each addresses.
- **2** — Matches explicitly: jitter and coalescing for the synchronised expiry, refresh-ahead or stale-while-revalidate for the reader latency during a rebuild, and states clearly that none of those addresses the cold restart.
- **3** — Also gives numbers for the expected effect of each — rebuilds per second before and after — rather than asserting improvement.

### 4. Surviving an empty cache

- **0** — Does not address the restart case, or proposes only "do not restart Redis".
- **1** — Suggests warming without saying what is warmed or in what order.
- **2** — Proposes a concrete combination: warming the top cohorts before the node takes traffic, ramping traffic in, and bounding concurrent rebuilds so the backing services queue rather than saturate, with a stated bound.
- **3** — Also says what users see while the bound is in force — a stale or degraded feed rather than an error — and argues why that degradation is the right one for this product.

### 5. Measurement and proof

- **0** — No measurement.
- **1** — Names metrics without thresholds.
- **2** — Specifies what to watch with targets: rebuilds per second at the peak, expiry distribution over time, p99 during a scheduled restart, and a cold-start drill that proves the warm-up path works before it is needed.
- **3** — Also proposes rehearsing the failure deliberately — a restart during low traffic with the new path in place — and states what result would make the team roll back.
