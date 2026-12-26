# m11 — AI Infrastructure

Worker notes. Ten lessons, all built end to end: MDX, narration, composition,
quiz, exercise. No widgets implemented — all five declared widgets are owned by
earlier modules and are imported and embedded only.

## Status

| # | Slug | Words | Coverage | Widget embedded |
|---|------|-------|----------|-----------------|
| 1 | `vector-search` | 1,197 | median 85% | — |
| 2 | `embeddings-and-reindexing` | 1,108 | median 90% | — |
| 3 | `rag-pipelines` | 1,029 | median 83% | — |
| 4 | `llm-serving` | 973 | median 85% | `BackpressureSim` (m4) |
| 5 | `inference-latency-and-cost` | 925 | median 80% | `LatencyLadder` (m0) |
| 6 | `semantic-caching-and-quotas` | 922 | median 85% | `CacheStrategyCompare` (m3) |
| 7 | `evals-and-guardrails` | 924 | median 90% | — |
| 8 | `agentic-systems` | 889 | median 85% | `SagaOrchestrator` (m5) |
| 9 | `design-rag-service` | 877 | median 85% | — |
| 10 | `design-llm-gateway` | 877 | median 90% | `RateLimiterCompare` (m6) |

`pnpm validate --slug <slug>` passes for all ten (one "not rendered" warning
each, which is expected — the orchestrator renders). Coverage runs thin only in
the closing card of each video, which is a deliberate single-line sign-off.
Animations typecheck and `eslint` are clean for every file in this module.

Every frame listed in the stills runs was read and inspected; roughly thirty
layout defects were found that way and fixed (label-on-label collisions, text
wider than its box, a marker drawn over the heading, two cases of a figure
running off the right edge, and two cases of a string being split mid-word by
`slice`). None of them were visible to `pnpm validate`.

## Judgement calls

**Word bounds.** The spawn brief said `design-rag-service` and
`design-llm-gateway` were capstones with a 3,200-word ceiling.
`wordBoundsFor` in `packages/content-schema/src/lesson.ts` resolves capstone
status through `isCapstoneModule`, which matches only `m9-capstones` and
`s7-senior-capstones`. m11 is layer `core`, so all ten lessons are enforced at
700–1,200 words. I wrote to the enforced bound rather than change the schema,
which this module does not own. Both design lessons are built as worked designs
within that budget: requirements, arithmetic, architecture, the measurement,
and the failure behaviour.

**Vendor and model specifics.** Deliberately almost none. Figures are stated as
orders of magnitude or as arithmetic the reader can redo (GPU memory divided by
per-request key-value cache; tokens a second rather than requests a second;
chunk counts derived from corpus size). Where a number would date quickly —
per-token prices, tokens-per-second for a named model, context-window sizes —
the lesson states the relationship instead and leaves the number to the reader.

**Reuse over re-teaching.** `semantic-caching-and-quotas` is built directly on
`cache-strategies` and `rate-limiting`: the cache-aside shape and the token
bucket are referenced, not re-explained, and the lesson is about what changes
when a miss costs money and a request is not a unit.
`inference-latency-and-cost` uses the `latency-numbers` ladder as its opening
frame and the `back-of-envelope` estimation habit with the unit swapped from
requests to tokens. `agentic-systems` leans on `idempotency` and `sagas` rather
than restating them.

**One composition drawing per idea, not per cue.** Several scenes run 20–26
seconds across three or four narration beats on a single object (the embedding
space in `semantic-caching-and-quotas`, the bounds in `agentic-systems`, the
routing table and health in `design-llm-gateway`), following D-028. The beats
move emphasis over a diagram that is complete from the first frame rather than
cutting to a rebuilt one.

**`llm-serving` batching figures are computed, not asserted.** The static and
continuous schedules in that composition are simulated in the file from one
array of request lengths, and the "80 steps" and "48 steps" readouts are the
makespans of those schedules. If the lengths change, the numbers follow. The
lesson says "in this schedule" rather than claiming a general speed-up.

## Glossary

`packages/content/glossary/m11-ai-infrastructure.yaml` — about 45 terms. The
header lists the terms deliberately *not* claimed because an earlier module
owns them (cache-aside, hit rate, stampede, eviction, time to live, token
bucket, sliding window, retry-after, per-tenant quota, tenant, noisy neighbour,
saga, compensating action, backpressure, bounded queue, load shedding,
idempotency key, admission control, tail latency, percentile, sharding,
partition key, hotspot, and others). It also notes that `token` in this module
means a unit of text, which is unrelated to `bearer token` (m8) and `fencing
token` (m5) — same word, three different meanings across the course.

## Flagged for review

- **`inference-latency-and-cost` embeds `LatencyLadder` but the widget's
  slowest rung is a 150 ms cross-continent round trip.** The lesson's argument
  is that a model call sits two rungs below the bottom of that ladder, and the
  video draws an extended eight-rung ladder of its own to show it. The widget
  itself is m0's and was not modified. If a future pass wants the extra rungs in
  the interactive widget, that is an m0 change and a re-render of everything
  that embeds it.
- **Per-token price ratios.** `inference-latency-and-cost` says an output token
  costs "several times" an input token and gives no figure. That was correct
  across providers at the time of writing and is phrased to survive changes,
  but it is the claim most likely to need a look in content review.
- **`llm-serving` capacity example** uses 80 GB of GPU memory, 46 GB of weights
  and roughly 3.4 GB of key-value cache for a long request. The arithmetic is
  internally consistent and the shape is right; the specific device size will
  date. The lesson leads with the formula rather than the numbers for that
  reason.
- **`design-rag-service` embedding-pass duration** is given as a range ("about
  an hour to most of a day") because it depends entirely on obtainable
  embedding throughput, which varies by two orders of magnitude between a
  rate-limited hosted API and a local batch job. Deliberately vague; worth a
  second opinion on whether the range is useful or just hedged.
- **No lesson in this module covers fine-tuning or training**, which is correct
  for the module's scope as the Appendix defines it, but a reader arriving from
  outside may expect it. If the course wants a pointer, `embeddings-and-reindexing`
  is the natural place to add one line.
