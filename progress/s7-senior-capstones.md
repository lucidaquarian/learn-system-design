# s7-senior-capstones

Eight lessons, all `layer: depth` and `tracks: [staff]`, so all eight carry an exercise as
well as a quiz. **No widgets implemented here.** Every widget these lessons embed is owned by
another module: `MigrationTimeline` and `ConsistentHashRing` (m2), `CostModeler` (s2),
`MultiRegionFailover` (m6), `SagaOrchestrator` (m5), `TeamTopology` (s4) and `IncidentReplay`
(s3). Each was read before being embedded, and the lesson text was written to match what the
widget actually renders rather than what would have been convenient.

## Shape of the module

These are the last eight lessons in the course and the only ones where the learner is handed
a situation rather than a concept. Each starts from a brief that is already constrained —
a budget, a date, an outage that already happened, a chief technology officer who will not
mandate anything — and the lesson is about what those constraints rule out before any design
is drawn.

| Lesson                          | The constraint that does the work                                       |
| ------------------------------- | ----------------------------------------------------------------------- |
| `migrate-monolith-zero-downtime` | no window, six engineers, and a quarter of data movement per extraction |
| `cut-infra-cost-40`             | 40% off while 99.95% stays in the contracts                             |
| `multi-region-payments`         | two markets require in-country instrument data                          |
| `three-teams-ownership`         | three teams, one schema, no rewrite budget                              |
| `replace-the-cache-layer`       | the origin cannot take a cold-cache miss storm                          |
| `incident-to-redesign`          | fourteen agreed findings and one quarter already committed              |
| `platform-for-50-teams`         | no mandate, so the platform competes with fifty working pipelines       |
| `sunset-a-legacy-system`        | some users will never migrate voluntarily                               |

Every lesson closes on a question rather than a summary, and each video's final scene is that
question. Coverage medians are 93-100% with nothing thin reported, including the closing
scenes, because each closing card carries the question plus the material from the final beat.

Each lesson uses a different industry — freight brokerage, video analytics, payments, field
service, a marketplace, retail, games, logistics — so that eight capstones in a row do not
read as one company's year.

## Judgement calls

**Word bounds.** `s7-senior-capstones` is in `CAPSTONE_MODULES`, so the enforced bound is
1,000-3,200 words rather than the depth bound. All eight land between 1,540 and 1,920 raw
words, which counts lower after `countScriptWords` strips JSX.

**Widgets with fixed content.** Three widgets cannot be parameterised to a lesson's scenario,
and in each case the lesson names the mismatch rather than hiding it:

- `SagaOrchestrator`'s steps are hard-coded to a travel booking. `multi-region-payments` says
  so explicitly and uses it for the *shape* of a compensating sequence, pointing the reader at
  the `stuck` ending where a compensation itself fails.
- `MigrationTimeline`'s six phases are migration-shaped. `sunset-a-legacy-system` re-maps them
  in prose: for a retirement the irreversible step is deleting the data, not switching the
  service off.
- `IncidentReplay`'s `cascade` scenario is a product page with a shared thread pool.
  `incident-to-redesign` adopts that exact scenario as its own, so the fourteen findings the
  lesson sorts are findings about the incident the widget replays.

`TeamTopology` does take props, and `three-teams-ownership` and `platform-for-50-teams` each
pass a scenario-specific `teams`/`services` set. In `three-teams-ownership` the arrangement
leaves three cross-team calls after alignment rather than zero, which is the widget's own
documented point.

**Scene composition.** Every scene draws its full content at frame 0 and uses
`heldEmphasis` to move emphasis, per D-029. Two scenes needed more than the usual care:

- `three-teams-ownership`'s `MapScene` keeps all seven components in one `<Scene>` and lets
  the chips *move* between columns on the beat, rather than cutting to a second scene with a
  redrawn map. Cross-column calls are routed through lanes below the chips, because a call
  line hidden behind a card is a boundary crossing the viewer cannot see, and the crossings
  are the point of that frame.
- `replace-the-cache-layer`'s `ShiftScene` shows both shift rules side by side from frame 0,
  so the wrong one is visible while the right one is explained.

**Numbers.** Every scenario's arithmetic is internally consistent and checked
(`cut-infra-cost-40`'s bill sums to $1.42m and its savings to 41 points;
`replace-the-cache-layer`'s miss stream, fill budget and warm-up window follow from the three
stated rates). The numbers are illustrative, not measured.

## Flagged for review

**`Region`'s label renders in tracked-out capitals.** `packages/diagram-kit/src/primitives/Region.tsx`
applies `.toUpperCase()` to its `label`, which conflicts with the course type rule in
CLAUDE.md ("Sentence case for every label and heading, no tracked-out capitals").
`multi-region-payments` worked around it locally with a plain `rect` plus `Label`. The
primitive is frozen for module workers, so this is reported rather than fixed — but it
affects every lesson that has used `Region` with a label, not only this module.

**`brownout` is already taken, with a different meaning.** `m6-reliability-and-ops` defines it
as deliberate partial degradation to stay inside capacity. `sunset-a-legacy-system` needed a
word for an announced, time-boxed total shutdown used to find forgotten dependencies, and
coined `trial shutdown`, whose glossary entry states the distinction. Worth a consistency
check if another module later reaches for "brownout" in the retirement sense.

**`platform team` is not defined in any glossary fragment.** `s4-org-design` covers platform
teams and defines `paved road`, `escape hatch` and `enabling team`, but not the term itself.
`platform-for-50-teams` therefore references the concept without a `<Term>` and declares
`golden path` instead. Not claimed here, since the term belongs to s4's subject.

**A colon inside a glossary value breaks the YAML for the whole repository.** Hit once while
writing `adoption bar`; `pnpm validate` surfaces it as a raw YAML parse dump naming a line
and column in the fragment, which is correct but hard to read. The same hazard as the
frontmatter `summary:` field noted in earlier waves. Suggestion for whoever owns
`scripts/validate`: catch the parse error and name the fragment and key. Not changed here.

**Claims phrased conservatively, and worth a domain check:**

- `multi-region-payments` says "two of the three markets require instrument data to stay
  in-country" without naming statutes. The residency requirement is the lesson's premise, not
  a legal claim, and it is deliberately generic.
- `replace-the-cache-layer` asserts the *direction* of hit-rate degradation under
  request-level traffic splitting, not a magnitude. Invented percentages were removed from
  the scene after review, because the size of the drop depends on the access distribution.
- `cut-infra-cost-40`'s capacity split (31% serving, 36% forecast slack, 33% one-zone
  reserve) was corrected during review: an earlier caption claimed two of the three bands
  were sellable, which is wrong — only the forecast slack is.
- `incident-to-redesign` prices a bulkhead at two engineer-days and an asynchronous redesign
  at six weeks. Both are plausible for the system described and neither is measured; they
  exist to make the ranking argument concrete.

## Checks run

`pnpm validate` passes for all eight (the only warnings are "not rendered", which is expected
— the orchestrator renders at the end). `npx tsc --noEmit` over `packages/animations` is
clean, and `npx eslint` over all eight composition directories is clean. `pnpm coverage` was
run per lesson: medians 93-100%, nothing thin. Stills were rendered and inspected for every
scene of every lesson; the layout defects found that way — label collisions, text overflowing
its box, a chart overrunning its panel, a call line hidden behind a card — were fixed before
the lesson was considered done.
