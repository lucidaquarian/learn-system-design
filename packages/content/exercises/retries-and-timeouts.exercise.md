## Prompt

A photo-sharing service has a four-hop synchronous path for the feed endpoint:

```
mobile client -> edge -> feed -> ranking -> feature-store
```

Current configuration, which nobody has changed in two years:

- The mobile client times out at 30 seconds and retries twice, immediately.
- Every server hop uses a 10-second timeout and retries 3 times with no backoff.
- Measured latencies: edge p50 40 ms / p99 180 ms; feed p50 90 ms / p99 600 ms;
  ranking p50 120 ms / p99 2,400 ms; feature-store p50 15 ms / p99 70 ms.
- Steady traffic is 12,000 feed requests a second. Ranking is capacity-planned
  for 20,000 requests a second and feature-store for 60,000.
- The feature-store is a cache in front of a database; a miss costs 40 ms.

Last Tuesday the feature-store had a 6-second GC pause on 20% of its nodes.
The feed endpoint was unavailable for 25 minutes. The feature-store itself was
healthy again 8 seconds in.

Redesign the timeout, retry and deadline configuration for this path. State
your assumptions before designing, and derive any number your argument depends
on.

## Rubric

### 1. Reconstructing the amplification

- **0** — Blames the feature-store; proposes making it faster.
- **1** — Identifies retries as the cause without quantifying them.
- **2** — Computes the amplification: 4 attempts per hop over 3 server hops is up to 64 attempts per client request before the client's own 3 attempts, and shows what 12,000 requests a second becomes under it against the stated capacities.
- **3** — Also explains the 25 minutes against the feature-store's 8-second recovery: the amplified load is self-sustaining, every timeout is 10 seconds so each wave is slow to clear, and nothing in the configuration reduces load as failures rise.

### 2. Timeouts from the distribution

- **0** — Picks round numbers, or keeps 10 seconds.
- **1** — Lowers the timeouts but does not tie each to its dependency's measured latency.
- **2** — Sets each hop's timeout from that hop's own tail — a little above p99, or p99.9 where justified — and says explicitly what ranking's 2,400 ms p99 implies for the hop above it.
- **3** — Also notices that the hops' timeouts must fit inside one another with room for retries, derives the resulting budget for each hop from the client's end-to-end target, and names which hop has no room left and what must change there.

### 3. Retry policy

- **0** — Keeps immediate retries, or removes retries entirely without argument.
- **1** — Adds exponential backoff with a reasonable base.
- **2** — Specifies backoff with jitter and says what the jitter is for — breaking the synchronisation of a cohort that failed together, not reducing total volume — and limits the number of attempts per hop with a reason.
- **3** — Also adds a retry budget as a fraction of successes, states the fraction and the window it is measured over, and acknowledges what it costs: requests that a retry would have recovered are abandoned, in exchange for a hard ceiling on amplification.

### 4. Deadlines down the chain

- **0** — Does not address the chain; each hop is configured independently.
- **1** — Makes the timeouts decrease down the chain without a mechanism to enforce it.
- **2** — Propagates a deadline from the edge, specifies how it is carried and decremented at each hop, and shows the arithmetic for one request through all four hops.
- **3** — Also specifies what a hop does when the remaining budget is too small to be worth spending — declining rather than starting — and says how the deadline interacts with the retry policy, since a retry must fit inside what is left.

### 5. Idempotency and what the client does

- **0** — Does not distinguish safe from unsafe retries; the client is unchanged.
- **1** — Notes that reads are safe to retry and that writes need care.
- **2** — Specifies the client's behaviour concretely: a sane end-to-end timeout, retries with jitter, honouring a server-sent back-off signal, and what the app shows the user instead of retrying silently.
- **3** — Also addresses the mobile fleet as a coordination problem — clients that all retry on a shared schedule, or all reconnect after a network event, are a cohort like any other — and names the mechanism that prevents a client-side retry storm, which the server cannot fix from its side.
