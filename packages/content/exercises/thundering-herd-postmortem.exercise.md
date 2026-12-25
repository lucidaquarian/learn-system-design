## Prompt

You own the live-scores service at a sports streaming company. It serves a
match page: 40,000 requests a second during a big fixture, 97% from a cache
with a 30-second lifetime, backed by a scores store that comfortably handles
3,000 reads a second. There are 60 API instances, each with its own in-process
cache in front of a shared one.

Three things happen on the same evening. A push notification goes to 9 million
subscribers at kick-off, in a single send. The in-process caches were changed
last month from a randomised 20-to-40-second lifetime to a flat 30 seconds,
because the old setting was confusing. And a nightly reindex job, which
restarts all 60 instances, was moved from a rolling restart to a parallel one
to get the deploy under five minutes.

That evening the match page was unavailable for nine minutes starting 40
seconds after kick-off, and the scores store was the component that saturated.

Write the response. Cover: which of the three changes mattered and why, and how
you would tell from the data rather than by guessing; what you would do in the
first two minutes if it happened again tonight, in order; what you would change
permanently, with the cost of each change stated; how the push send gets an
owner; and how you would verify the fix without waiting for the next big
fixture.

## Rubric

### 1. Separating the causes

- **0** — Blames the push send alone, or the scores store for being too small.
- **1** — Names more than one contributing change but does not distinguish the trigger from the conditions that made it expensive.
- **2** — Identifies the flat cache lifetime as the change that synchronised expiries across 60 instances, the push as the trigger that made a simultaneous miss expensive, and shows the arithmetic: a 3% miss rate on 40,000 is 1,200 reads a second, but a synchronised expiry under a herd sends a large multiple of that at the store's 3,000-a-second ceiling.
- **3** — Also tests the hypotheses against evidence rather than asserting them: the shape of the hit-rate graph (a cliff at 30-second intervals rather than a sag), the distribution of store reads across keys, and whether the reindex restart was anywhere near kick-off — and says what would have falsified each.

### 2. The first two minutes

- **0** — No ordered response, or begins by scaling the API fleet.
- **1** — Lists mitigations without an order, or without saying what each one is attacking.
- **2** — Stops the multiplication first (coalesce per key, serve stale while revalidating, warm the known hot keys by hand), then takes load off the store (shed a share at the edge, refuse cheaply and fast), and explicitly avoids adding API instances, with the reason that more instances means more independent misses against the saturated store.
- **3** — Also names stopping the source as a first-class action — the send can be paused mid-flight — and says who is called to do it, acknowledging that it sits in another team's tool. States what signal would tell the responder which of these worked within thirty seconds.

### 3. Permanent changes, with costs

- **0** — Lists fixes with no costs, or proposes only a bigger scores store.
- **1** — Restores randomised lifetimes and stops there.
- **2** — Restores jittered cache lifetimes, adds request coalescing per key, and returns the reindex to a rolling restart — and states what each costs: a slightly lower hit rate, added latency for waiters plus a lock per key, and a slower deploy.
- **3** — Also distinguishes defences that bound the worst case from defences that make it less likely, keeps at least one server-side protection that does not depend on client behaviour (admission control at the edge, or a read limit in front of the store), and is explicit that each of the three original changes was reasonable on its own terms, so the review question is "what was the old irregularity doing?" rather than "who was careless?".

### 4. Giving the send an owner

- **0** — Does not address the push send, or proposes only to ask the growth team to be careful.
- **1** — Proposes an agreement or a notification process between teams.
- **2** — Makes the maximum send rate a limit enforced inside the sending platform rather than a convention, so the constraint holds without anyone remembering it, and states a figure derived from what the match page can absorb.
- **3** — Also recognises the incentive conflict — a sharper send converts better, so the team sending it is measured against the constraint — and proposes something that survives it: a default the sender must deliberately override, a joint owner for the limit, or a pre-match capacity check with a named approver.

### 5. Verifying before the next fixture

- **0** — Proposes to wait and see, or to watch the next match.
- **1** — Adds monitoring or dashboards and treats that as verification.
- **2** — Designs a test that reproduces the mechanism rather than the volume: a load test with synchronised expiries, or a deliberate invalidation of a hot key under moderate load, measuring store reads per second rather than page latency.
- **3** — Also states the acceptance criterion as a number — store reads per second during a forced hot-key expiry, compared against the store's ceiling — adds the three detection signals (rate slope, caller mix, distinct keys) to the dashboard so the next herd is recognisable in ninety seconds, and schedules the test to repeat, since the fix is a property somebody can quietly remove again.
