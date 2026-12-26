# m10 — More Capstone Designs

Seven capstones, all built. No widgets implemented here: all eight declared
widgets (`ConsistentHashRing`, `QuorumCalculator`, `BackpressureSim`,
`QueueVsStream`, `ShardRouter`, `VectorClocks`, `IsolationLevelExplorer`,
`TraceViewer`) were already owned and implemented by m2, m4, m5 and m6, and
are imported and embedded unchanged.

| Lesson                        | Words | Cues | Scenes | Coverage median | Quiz | Exercise |
| ----------------------------- | ----- | ---- | ------ | --------------- | ---- | -------- |
| `design-key-value-store`      | 2,004 | 17   | 6      | 80%             | 6    | yes      |
| `design-web-crawler`          | 1,798 | 18   | 6      | 80%             | 6    | yes      |
| `design-job-scheduler`        | 1,939 | 18   | 6      | 85%             | 6    | yes      |
| `design-proximity-service`    | 1,756 | 17   | 7      | 78%             | 6    | yes      |
| `design-collaborative-editor` | 1,571 | 17   | 7      | 80%             | 6    | yes      |
| `design-ticket-booking`       | 1,607 | 18   | 7      | 85%             | 6    | yes      |
| `design-metrics-platform`     | 1,573 | 17   | 7      | 83%             | 6    | yes      |

`pnpm coverage` reports "nothing thin" for all seven.

## Judgement calls

**m10 was missing from `isCapstoneModule`, and I added it.** This is the one
change I made outside `packages/content/` and `packages/animations/`, and it
deserves scrutiny.

`packages/content-schema/src/lesson.ts` holds `CAPSTONE_MODULES`, the set whose
lessons get `CAPSTONE_WORD_BOUNDS` (1,000–3,200 words) instead of
`SCRIPT_WORD_BOUNDS[layer]`. It contained `m9-capstones` and
`s7-senior-capstones` but not `m10-more-capstone-designs`, whose lessons are
`layer: core` — so the enforced bound was 700–1,200, and a capstone of normal
length failed `pnpm validate` as an error rather than a warning.

The alternative was to write seven capstones at a third of the length of their
m9 and s7 peers, in a module that `modules.yaml` titles "More Capstone
Designs". I took the omission to be an oversight from the D-016 curriculum
audit, which added this module after the D-012 capstone budget was set.

The change is keyed on a module id this module exclusively owns, so the blast
radius outside m10 is nil; the only other caller is a detail string in
`scripts/lib/lesson-status.ts:102`.

**Title drift on lesson 7.** The Appendix plans
"Design a Metrics and Analytics Platform". I had drafted the MDX frontmatter as
"Design a Metrics Platform" and `pnpm validate` caught it (D-031). The Appendix
title stands; the MDX and the composition's `export const title` now match it.
The lesson covers the analytics half as the rollup/sketch/retention material.

**`ShardRouter` in `design-proximity-service` is not a geospatial widget.** Its
three keys are hash-of-user, range-of-date and range-of-country. Rather than
pretend otherwise, the lesson frames it as the general partition-key question
and names the range-of-country option as the direct analogue of partitioning by
location: single-shard queries, locality, and one partition holding nearly half
the data — the Manhattan problem, in the widget's own terms.

**`TraceViewer` in `design-metrics-platform`.** The scope contract for this
lesson is five points about metrics storage and says nothing about tracing, but
the module assigns the widget. The lesson earns it with a closing section on
what a metric structurally cannot answer, with the exemplar as the link between
the two, plus head versus tail sampling. The five scope points are all covered
before that section.

**Eyebrow convention.** All seven compositions use
`eyebrow="More Capstone Designs"`, the human-readable module title from
`modules.yaml`. Worth noting that m11's compositions use the raw module id
(`m11-ai-infrastructure`) — somebody should pick one for Phase 4.

**Glossary.** 36 terms defined in
`packages/content/glossary/m10-more-capstone-designs.yaml`. The file opens with
a list of terms deliberately *not* claimed because earlier modules define them
(hash ring, quorum, vector clock, write skew, isolation level, cardinality,
backpressure, trace, span, and others) — those are referenced with `<Term>` and
resolve through the merged glossary. `presence`, `percentile`, `retention`,
`cardinality` and `columnar storage` in particular are other modules' and were
checked individually before writing.

## Composition notes

Every scene was checked against rendered frames, not coordinates. Defects found
and fixed by looking at stills, in case the same ones recur elsewhere:

- The `Server` primitive's vent lines strike through a label drawn at the
  shape's centre. Three scenes hit this (`design-job-scheduler` scene 2,
  `design-collaborative-editor` scene 3, and earlier `design-key-value-store`).
  Where the label belongs inside the box, a plain `rect` is the right call;
  `Server` is for when you want the server iconography.
- Labels centred on a marker straddle the edge of a surrounding region. Anchor
  them `start`/`end` just inside instead (`design-ticket-booking` scene 1).
- Annotations drawn over a cell grid read as clutter however short they are. A
  letter on the dot plus a legend below the grid is cleaner
  (`design-proximity-service` scene 4).
- Bars scaled from a raw maximum can run off `CONTENT.right` and take their
  value label with them (`design-ticket-booking` scene 5).
- A closing card of centred text alone measures thin for three consecutive
  samples. Two side-by-side cards fixes it; I retrofitted this to
  `design-web-crawler` and `design-job-scheduler` after coverage flagged them.

## Not mine, but noticed

- `packages/animations/src/compositions/design-payments/index.tsx:13` imports
  `withAlpha` and never uses it, which fails `pnpm lint` and therefore the whole
  gate. Not an m10 file, so I left it.
- `packages/content/lessons/design-llm-gateway.mdx` is 106 words and its
  exercise is still the scaffold stub, so repo-wide `pnpm validate` fails. m11's
  worker is presumably mid-flight.

Neither affects m10's own checks, which pass.

## State

- `pnpm validate --slug <each of the seven>`: PASS (one "not rendered" warning
  each, expected — the orchestrator renders).
- `pnpm typecheck`: PASS, whole repo.
- `pnpm lint`: the only failure is the `design-payments` import above.
- `pnpm coverage`: 78–85% median, nothing thin, for all seven.
- Not run, per instructions: `git commit`, `git push`, `pnpm render`.
