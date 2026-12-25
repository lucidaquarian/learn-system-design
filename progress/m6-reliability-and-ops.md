# m6 — Reliability and Operations

Nine lessons, five widgets. Worker notes: judgement calls made rather than
asked about, and things worth a second opinion in Phase 4.

## Lessons

| Slug | Title | Layer | Widget |
| --- | --- | --- | --- |
| `rate-limiting` | Rate Limiting and Throttling | core | `RateLimiterCompare` |
| `circuit-breakers` | Circuit Breakers and Bulkheads | core | `CircuitBreaker` |
| `retries-and-timeouts` | Retries, Jitter, Timeouts, and Retry Storms | core | `RetryStorm` |
| `observability` | Metrics, Logs, and Traces | core | `TraceViewer` |
| `slos-and-error-budgets` | SLIs, SLOs, and Error Budgets | core | `SloBudget` (m0's) |
| `graceful-degradation` | Graceful Degradation and Load Shedding | core | — |
| `cell-based-architecture` | Cells, Blast Radius, and Shuffle Sharding | core | — |
| `chaos-engineering` | Chaos Engineering in Practice | depth | — |
| `disaster-recovery` | Backups, RPO, and RTO | core | `MultiRegionFailover` |

## Judgement calls

**Full jitter's peak is higher than plain backoff's, and the lesson says so.**
`simulateRetries` reports peak amplification: none 0.50, immediate 2.00,
backoff 1.50, jitter 1.90, budget 0.60. Jitter scoring worse than backoff is
not a bug. Under a *continuous* stream of failures, full jitter retries sooner
on average than a fixed doubling schedule, so the steady-state load is higher;
what jitter actually fixes is the synchronised cohort, which only shows up when
you follow one cohort rather than the aggregate. Rather than tune the numbers
to tell the expected story, `cohortProfile()` was added and the composition
draws an inset of where one cohort's retries land — the only view in which the
contrast is visible. The MDX says this explicitly. The tests assert only what
is true, which is why there is no `peak(backoff) > peak(jitter)` assertion.

**`retries-and-timeouts` opens on a storm that lands *during* the outage.**
The model fails fast, so the retry spike is inside the outage window, not on
recovery. The intuitive story is the opposite — a thundering herd the moment
the service comes back — and it is what a service that *hangs until your
timeout* produces. Instead of changing the simulation, the MDX and narration
cues 1, 2 and 4 were rewritten to describe what the model shows, with a
parenthetical for the other case: the amplification is identical, only the
arrival time moves.

**`graceful-degradation`'s shedding scene is not drawn to scale.** Stage costs
run 1 ms to 1800 ms; drawn proportionally the edge stage was a one-pixel sliver
with its label on top of the next one. Equal-width stage boxes with a separate
cumulative cost bar underneath, which *is* to scale, says the same thing and is
readable.

**`cell-based-architecture`'s geography comparison needed a third row.** Warm
at two sites (35% spare) against active-active at three (50% spare) made "the
spare each site carries falls as you add sites" read as false, because the two
numbers measure different things. Adding active-active at five sites gives a
monotone trend *within one topology* (33%→20% affected, 50%→25% spare) and the
claim is demonstrated rather than asserted.

**`MultiRegionFailover` was built for m7 as well as m6**, per the assignment.
Its API is `failoverProfile(topology, sites)` → `{affectedShare, rpoSeconds,
rtoSeconds, spareShare}` plus `formatSeconds`. Nothing in it is specific to a
disaster-recovery framing, so m7 can use it unchanged; `disaster-recovery`'s
composition calls the same function the widget does, so video and widget cannot
disagree about a number.

**`snapshot` and `load shedding` are deliberately absent from this fragment.**
Both are already defined in `m4-async-systems.yaml` and `pnpm validate` fails
on conflicting definitions. `disaster-recovery` explains "snapshot" inline
instead, since the storage sense it needs there is narrower than m4's.

**Three terms were added here that are arguably not this module's.** `toil`,
`priority class` and `static fallback` are used by `slos-and-error-budgets` and
`graceful-degradation` and were defined nowhere. They are in this fragment
because a worker may only write its own; if a later module claims one, this is
the copy to delete.

**Widget numbers were verified numerically before being drawn.** Every
simulation has assertions in
`packages/diagram-kit/src/__tests__/reliability-widgets.test.ts` (17 tests).
The figures quoted in the MDX and burned into the compositions come from those
functions, not from prose.

## Flagged for review

- **`blast radius` has two definitions in the repository.** Mine (m6) is the
  share of users one failure reaches, which is the sizing parameter cells are
  built around; `m8-security-and-tenancy.yaml` defines it as what a compromised
  credential can reach. Both are standard and they are not the same concept.
  They do not currently collide because only one of us declares it, but a
  single `_core.yaml` entry covering both senses would be better than two
  module-local ones drifting apart. Phase 4 call.
- **`chaos-engineering` asserts that running in production is eventually
  necessary.** This is the mainstream position and the lesson argues it from
  staging's differences, but it is a stronger claim than most of this module
  makes, and it is stated as a conclusion rather than a trade-off. Worth a
  second read for tone.
- **The cache-removal arithmetic (95% hit rate → ×20 database load) assumes the
  database was sized for the miss rate**, which is the common case and not a
  law. The lesson states it as the general result. Conservative phrasing might
  be better.
- **`disaster-recovery` states cold standby at "a few percent of production
  spend".** This is the figure `failoverProfile` uses (5%) and it is a
  defensible order of magnitude, but it varies enormously with how much of the
  stack is managed. It is the one unsourced cost claim in the module.

## Standing forward links closed

`observability`, `slos-and-error-budgets`, `cell-based-architecture` and
`disaster-recovery` were all referenced as "covered later" by earlier modules.
All four now exist. `slos-and-error-budgets` deliberately does not redo the
availability arithmetic from m0's `availability-and-nines`, which ends on "how
many minutes a month, and what happens in the minute after"; this lesson starts
there. `cell-based-architecture` likewise continues b2's
`spotting-the-bottleneck` rather than re-deriving queueing delay.

## Coverage

Medians, with `pnpm coverage`:

| Slug | Median | Thin frames |
| --- | --- | --- |
| `rate-limiting` | 93% | 93s 96s (closing card) |
| `circuit-breakers` | 95% | 99s 102s 105s (closing card) |
| `retries-and-timeouts` | 80% | 105s 108s 111s (closing card) |
| `observability` | 100% | 105s 108s 111s (closing card) |
| `slos-and-error-budgets` | 90% | 99s 102s 105s (closing card) |
| `graceful-degradation` | 90% | 117s (closing card) |
| `cell-based-architecture` | 85% | 105s 108s 111s (closing card) |
| `chaos-engineering` | 100% | 117s (closing card) |
| `disaster-recovery` | 100% | 117s (closing card) |

Every thin frame is the closing card, which is deliberately a single line of
type. Stills were read, not just measured; the defects that found are listed in
the commit history of this directory rather than here.
