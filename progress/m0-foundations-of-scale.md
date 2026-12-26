# m0-foundations-of-scale — worker notes

Seven lessons, four widgets. Scripts, narration, compositions, quizzes and
exercises are written and `pnpm validate --slug <slug>` passes for all seven.
Videos are not rendered here; the orchestrator renders at the end.

## Lessons

| Slug                       | Words | Scenes | Widget                    |
| -------------------------- | ----- | ------ | ------------------------- |
| `thinking-in-scale`        | 981   | 5      | none                      |
| `latency-numbers`          | 908   | 5      | `LatencyLadder`           |
| `back-of-envelope`         | 925   | 5      | `EstimationCalculator`    |
| `request-lifecycle`        | 940   | 5      | `RequestLifecycle` (b0's) |
| `availability-and-nines`   | 805   | 5      | `SloBudget`               |
| `single-points-of-failure` | 809   | 6      | `RequestLifecycle` (b0's) |
| `vertical-vs-horizontal`   | 833   | 6      | `AutoscalerSim`           |

Every lesson is on `core` + `staff`, so all seven have an exercise with five
rubric criteria. Every quiz has six questions.

## Widgets implemented here

`LatencyLadder`, `EstimationCalculator`, `SloBudget`, `AutoscalerSim`. All four
read their props directly in `presentation` and seed interactive state from the
same props, so a composition can drive beats per frame without depending on how
Remotion treats `useState` across a seek. `latency-numbers`,
`back-of-envelope`, `availability-and-nines` and `vertical-vs-horizontal` each
embed their own widget in the video as well as in the MDX.

`RequestLifecycle` belongs to b0 and was not touched. The two lessons that
declare it embed it in the MDX only; their video scenes are built from
primitives, because the widget has no presentation prop for its cache-hit state
and so cannot be beat-driven from a composition.

## Judgement calls

- **Peak-to-average ratio.** The lesson gives "around three times the average"
  as a starting point for a consumer product with one daily peak, and tells the
  reader to derive it from the busiest hour's share when real traffic exists.
  It is a rule of thumb presented as one.
- **Index overhead.** Stated as "tens of per cent of the table per secondary
  index" rather than a single figure, which varies far too much to quote.
- **SSD random read at 100 µs** and **cross-continent round trip at 150 ms**
  are the conventional ladder figures. The lesson says explicitly that the
  ratios are the content and the absolute values move.
- **New York to London at about 56 ms** is computed from 5,600 km each way at
  200,000 km/s. The lesson states the measured figure is 70-80 ms and that the
  computed number is a floor, not a prediction.
- **Four nines at 52 minutes.** 525,600 × 0.0001 = 52.56. The lesson, the
  narration and the composition all say 52; `SloBudget` shows 52.6 rounded by
  its own formatter.
- **`AutoscalerSim` figures** (150 req/s an instance, a 900 req/s ceiling, a
  3- or 8-minute warm-up) are illustrative and chosen so the spike case lands
  on the right side of the warm-up. The lesson's prose uses the same numbers.
- **Glossary terms deliberately not claimed**, because later modules own the
  lessons that teach them: `error budget` and `service level objective` (m6
  `slos-and-error-budgets`), `blast radius` (m6 `cell-based-architecture`),
  `autoscaling` (m7 `autoscaling`), `RPO`/`RTO` (m6 `disaster-recovery`),
  `stateless` (b2 `add-a-database`). `availability` and `durability` were
  already defined in `_core` and `b0` and are reused, not redefined.

## Coverage

Measured with `pnpm coverage` over all seven before the last round of layout
fixes: medians 70-88 per cent of the content area, against 68 per cent for the
approved reference lesson `consistent-hashing`. The only thin frames are the
closing card of each lesson (84-93 s), which is a deliberately sparse
full-frame question and matches the reference lesson's own shape.

## Flagged for review

- **`RequestLifecycle` (b0's widget) states that "the database is the largest
  single hop" on a cache miss.** With its own figures — DNS 20 ms, TCP+TLS
  60 ms, balancer 2 ms, app 8 ms, cache 1 ms, database 30 ms — TCP+TLS is the
  largest. The claim is true only of a warm connection, which the widget does
  not say. It is in
  `packages/diagram-kit/src/widgets/RequestLifecycle.tsx`, owned by
  b0-how-software-runs, so it was left alone; `request-lifecycle` was written
  so its prose does not repeat the error, and makes the warm-versus-cold
  distinction explicitly.
- **`Region` renders its label through `.toUpperCase()`.** The course type
  rules say sentence case and no tracked-out capitals; the primitive is frozen
  and course-wide, so this is an observation rather than a defect of this
  module. `single-points-of-failure` uses three nested `Region`s and so shows
  `REGION`, `ZONE`, `RACK`.
- **Nine `go_deeper` targets are still unwritten** and surface as validation
  warnings: `when-not-to-scale`, `data-locality`, `observability`,
  `cost-modelling`, `answering-a-design-question`, `slos-and-error-budgets`,
  `multi-region`, `disaster-recovery`, `cell-based-architecture`,
  `failure-detection`, `stateless-services`, `autoscaling`. They belong to
  other modules and should resolve once those land.
