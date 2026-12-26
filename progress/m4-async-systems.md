# m4-async-systems

Eleven lessons and four widgets, all written in this wave. Every lesson is `tracks: [core,
staff]`, so all eleven carry an exercise as well as a quiz.

## Shape of the module

The module is a chain, and each lesson exists because the previous one left something open:

| Lesson                    | Starts from                                             |
| ------------------------- | ------------------------------------------------------- |
| `queues-vs-streams`       | two boxes that look identical and are not               |
| `kafka-internals`         | "a stream" is a word; partitions are the mechanism      |
| `delivery-guarantees`     | the acknowledgement that may or may not have arrived    |
| `idempotency`             | at-least-once is the only honest default, so now what   |
| `dead-letter-queues`      | one message that fails every time blocks everything     |
| `backpressure`            | a producer faster than its consumer, and three options  |
| `event-sourcing-and-cqrs` | storing decisions instead of state, and what it costs   |
| `change-data-capture`     | a row and an event, written twice, with no transaction  |
| `batch-vs-stream`         | the same function over a bounded and an unbounded input |
| `push-vs-pull`            | when the work of distribution happens                   |
| `analytical-storage`      | the query that is slow because of the byte layout       |

Each lesson closes on a question or a rule rather than a summary, and the closing scene of
every video is that line on its own. That is why every lesson here has thin final frames in
`pnpm coverage` — the same pattern as the reference lesson and the wave-1 modules.

`backpressure` closes the forward link from b0 `processes-and-threads`, and picks up its
"refusing connections at three per cent CPU" framing explicitly where blocking is discussed.

## Widgets

Four, all new, all in `packages/diagram-kit/src/widgets/`:

- **`QueueVsStream`** — eight records, two consumers, the same records under a queue and a
  stream, with a rewind that replays one consumer from offset 0. Used by `queues-vs-streams`
  (three beats in the video) and `batch-vs-stream` (the replay beat).
- **`KafkaPartitions`** — four partitions, six keys, a resizable consumer group. Idle
  consumers above the partition count are drawn dashed, which is the point of the widget.
- **`BackpressureSim`** — 100/s into 60/s over twelve simulated seconds under buffer, block
  and drop. Exports `simulateBackpressure` so the series is testable without rendering.
- **`OutboxPattern`** — dual write / outbox / log reader, with a crash toggle. Built general
  for m5 `outbox-pattern` to reuse unchanged: it takes `mode` and `crashed` and nothing
  lesson-specific. m5 should import it rather than reimplement.

`DeliveryGuarantees` is declared by `delivery-guarantees` and is **m1a's**; it is imported and
reused, not reimplemented.

## Decisions local to this module

**Export names are prefixed.** Four workers were editing `widgets/index.ts` concurrently and
`export *` collisions are silent until typecheck. Everything generic in my four widgets got a
prefix — `QueueVsStreamModel`, `kpPartitionForKey`, `BP_PRODUCE_RATE`, `simulateBackpressure`
and so on — rather than `DeliveryModel`, `partitionForKey`, `PRODUCE_RATE`, `simulateFlow`.
Slightly uglier, and it removes a whole class of cross-module breakage.

**Widgets are embedded in the MDX without props.** That matches the existing corpus: props
exist so compositions can drive a widget through beats, and the in-page version is the
interactive default. `batch-vs-stream` and `push-vs-pull` therefore embed `QueueVsStream` in
its default state and let the prose frame it, rather than pinning it to `model="stream"`.

**`push-vs-pull` does not use its widget in the video.** `QueueVsStream` is about competing
consumers against independent readers; the video is about fan-out on write against fan-out on
read. The parallel is real enough for the prose to draw it, and forcing the widget into the
video would have been a mismatched picture. The MDX embed satisfies the declaration.

**Glossary terms deliberately not claimed.** `transactional outbox` and `write-ahead log` are
left to m5 `outbox-pattern`, so `change-data-capture` names the pattern in prose and links to
that lesson instead of defining the term. `long polling` was claimed briefly and removed —
m1 already defines it, and `pnpm validate` caught the conflict.

**Glossary terms claimed that another module may want.** `dual write` and `backfill` are
defined here. The m2 notes reserve both for s1 `dual-writes-and-backfills`, but
`change-data-capture` (m4, order 8) is where they are actually taught — the whole lesson turns
on the dual write — and s1 does not exist yet. **s1 should reuse the m4 definitions rather
than redefine them**, or validate will fail on the conflict. The same applies to `event stream`
(shared across four m4 lessons) and `queue depth` (defined in `backpressure`, used by
`dead-letter-queues`).

**Line style carries no meaning, with one exception used twice.** `OutboxPattern` draws the
transaction boundary as a dashed rectangle, and `push-vs-pull` draws not-yet-written follower
timelines as dashed outlines. Both are the D-030 grouping exception, not an async-ness
signal. Async is always a queue box here — which matters more in this module than anywhere.

**Scene boundaries follow D-028 strictly.** Where the narration talks through one diagram for
twenty-plus seconds the whole stretch is one `<Scene>` and the beats are driven from the
scene-local frame: `dead-letter-queues` scene 1 (34 s, the retry limit arrives and the queue
drains), `push-vs-pull` scene 1 (43 s, both strategies on one picture), `change-data-capture`
scene 1 (24 s, four modes of the same pipeline), `analytical-storage` scenes 1 and 2 are the
one grid redrawn row-major then column-major, which is the lesson's whole argument.

## Verification

- `pnpm coverage` across all eleven: medians 75–98%, thin frames only in the closing cards.
  `queues-vs-streams` started at 65% — the cause was the widgets' 880-unit wide layout
  capping their on-screen size, so all four were widened to 960 and the composition
  containers to 1110×543. It is now 83%.
- Stills read at 3–5 points per lesson. Nine layout defects found and fixed that validation
  cannot see: text overflowing a column in `push-vs-pull`, a change-row running past the right
  margin in `change-data-capture`, an arrow label squeezed into a 72px gap, a retry loop drawn
  across a 42px gap instead of over two boxes in `backpressure`, a count label sitting on the
  chart line in `dead-letter-queues`, a window label crossing a marker in `idempotency`,
  axis labels colliding in `batch-vs-stream`, a clipped table row in `delivery-guarantees`,
  and dead lower thirds in five scenes.
- Each lesson checked individually against the Definition of Done. All eleven pass:
  word counts 933–1,179, five quiz questions each, five rubric criteria each, narration
  77–104 s.

## Blockers at hand-off

`pnpm validate` across the whole repo was failing at the time of writing on **another
module's** lesson, not on anything here: an unquoted colon in the `summary:` of
`m6-reliability-and-ops` `slos-and-error-budgets.mdx` (earlier, the same fault in m5
`leases-and-split-brain.mdx`, since fixed). Repo-wide `pnpm typecheck` was also failing on
m6's `widgets/index.ts`: `CircuitBreaker` and `RetryStorm` both export `OUTAGE`,
`RateLimiterCompare` and `RetryStorm` both export `SPAN_SECONDS`, and `RetryStorm.tsx` has a
`number[]` assigned to `(0 | 1)[]`. All of these are concurrent-worker churn and should clear
when those workers finish; none of them is in m4.

Nothing in this module is rendered — the orchestrator renders at the end, as instructed.

## Flagged for review

- **"Five is a common default" for `maxReceiveCount`** (`dead-letter-queues`). True of SQS
  tutorials and widely used; it is a convention rather than a measured optimum, and the lesson
  says so, but the number is worth a second opinion.
- **Deduplication window figures** (`idempotency`): Stripe's 24 hours, SQS FIFO's 5 minutes.
  Both were correct as published; vendor defaults move.
- **Compression ratios of 5–20x for columnar against 2–3x for rows** (`analytical-storage`).
  The right order of magnitude and heavily data-dependent; phrased as "routine" rather than
  as a guarantee.
- **Catalog names** (`analytical-storage`): Glue, Unity, Polaris, the Iceberg REST catalog.
  This is the fastest-moving part of that ecosystem and the names may date.
- **The claim that Kafka has no built-in delivery counter** (`dead-letter-queues`). Correct at
  the broker level; some client libraries and Kafka Connect add one, which the lesson does not
  mention.
- **`event-sourcing-and-cqrs` crypto-shredding** is referenced only in the exercise rubric, as
  one acceptable answer among others. It is a real technique with real caveats that the lesson
  does not have room to cover.
