# m9-capstones — worker notes

Eleven lessons, in appendix order. No widgets owned: all three declared widgets
(`EstimationCalculator`, `RateLimiterCompare`, `SagaOrchestrator`) are
implemented by m0, m6 and m5 respectively and are imported and embedded here.

## Shape of the module

`answering-a-design-question` is the method; the other ten apply it. Every
design lesson therefore has the same spine — requirements (functional and
non-functional, with scope cuts named), estimation with figures labelled
illustrative, the design itself, one or two deep dives, "where it breaks
first", and a closing question that generalises past the example.

Each lesson closes with a question rather than a summary, and the question is
the transferable part: cost per unit served (video), what a lost write breaks
(ride matching), what an acknowledgement means (notifications), the budget
inside the server (autocomplete), what happens when an outcome is unknown
(payments), bytes against operations (file store).

The module links back rather than re-teaching. Prerequisites point at the
machinery lesson (`sharding`, `rate-limiting`, `idempotency`, `cdns`,
`replication`, `push-vs-pull`, `websockets-and-streaming`, `queues-vs-streams`,
`why-cache`, `cache-strategies`) and the body links to it inline.
`answering-a-design-question` closes the standing forward link from m0's
`back-of-envelope`.

## Judgement calls

- **Lesson links use `/learn/<slug>`.** That is the app's real route
  (`apps/web/app/learn/[slug]`), not `/lessons/<slug>`.
- **Figures are illustrative and said to be.** Every estimation section states
  its assumptions in one line and labels the result illustrative, in the style
  `back-of-envelope` and `watch-it-fall-over` establish. The arithmetic is
  self-consistent; the inputs are plausible rather than sourced.
- **Glossary terms are owned narrowly.** This fragment defines only terms the
  capstones introduce. Terms that already exist elsewhere (`chunk`, `egress`,
  `saga`, `compensating action`, `reconciliation`, `hotspot`, `durability`,
  `data plane`, `idempotency key`, `compare-and-set`, `negative caching`,
  `fan-out on write`, `fan-out on read`, `celebrity problem`, `token bucket`,
  `bottleneck`) are referenced, never redefined — `validate` fails on two
  fragments defining the same term.
- **Geospatial indexing is described, not defined.** `design-ride-matching`
  explains cells and density but leaves `geohash` and the index internals to
  m10's `design-proximity-service`, which owns them; the lesson links there.
- **`design-video-streaming` and `design-file-store` were renamed** to the
  Appendix titles (`Design Video Streaming`, `Design a Distributed File Store`)
  after `validate` caught title drift (D-031). The MDX frontmatter and the
  composition's exported `title` now agree with the Appendix.
- **Quiz near-misses are argued, not asserted.** Every explanation says why the
  most plausible wrong answer is wrong, and in several cases concedes that it is
  right in a neighbouring situation — which is the distinction being taught.
- **Exercises use a scenario that is not the lesson's.** Each staff exercise
  moves the problem to a different domain with different numbers, so that
  reciting the lesson does not score.

## Compositions

Every scene composes at frame 0: complete sets are drawn immediately and
`heldEmphasis` moves the emphasis, with no entrance fades (D-029). Scene
boundaries fall where the subject changes, not where a beat does (D-028) —
`design-payments` keeps the saga and reconciliation as two scenes because they
are two objects, while `design-ride-matching` keeps the whole trip state machine
and its failures in one.

Coverage medians: 90–100%, thin only on the closing card in every lesson, which
is a single centred question by design.

Text fit was checked by rendering stills and looking at them, not by reading
coordinates. Fixes made that way: caption/sublabel collisions in
`design-url-shortener`, `design-rate-limiter`, `design-chat`, `design-news-feed`
and `design-file-store`; arrow labels overlapping nodes in `design-payments`
and `design-ride-matching`; an over-long region label in `design-notifications`.

`design-notifications` uses a solid `Region` for the provider boundary, which is
the D-030 reading: solid means a boundary you cannot redraw.

## Flagged for review

- **All estimation inputs are illustrative.** DAU counts, ping intervals,
  bitrate ladders, provider throughput ceilings, channel mixes and per-message
  costs are plausible orders of magnitude chosen to make the arithmetic
  instructive. None is sourced from a published figure, and each is labelled in
  the lesson. Worth a pass by someone who wants the numbers defensible as well
  as plausible.
- **"95% to 98% hit ratio is a 60% cut in origin bandwidth"**
  (`design-video-streaming`) is exact arithmetic on the miss rate (5% → 2%) and
  assumes origin traffic is proportional to misses, which ignores partial-object
  and range-request behaviour. True enough for the point, slightly optimistic in
  practice.
- **Transcode sizing** assumes roughly real-time encoding per core per
  rendition. Real encoders vary by more than an order of magnitude with codec
  and preset; the figure is there to be compared against the delivery bill, not
  to be used for capacity planning.
- **Erasure coding at 10+4 giving "durability comparable to or better than
  three-way replication"** is the usual claim and is correct for the common
  parameter choices, but it depends on failure-domain placement and repair
  speed. The lesson states the dependence; a reviewer may want it stated more
  tightly.
- **Rendition ladder bitrates** (0.3 / 0.7 / 1.2 / 2.5 / 5 / 16 Mbps) are
  representative rather than any particular service's ladder.
- **The first-character frequency histogram** in `design-autocomplete` uses
  plausible relative frequencies for English query initials, not measured data.
  It is used to show skew, and the shape is right; the individual bars are not.
