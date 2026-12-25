# s1-designing-for-change

Five lessons, all `layer: depth` and `tracks: [staff]`, so all five carry an exercise as well
as a quiz. No widgets were implemented here: the module's only declared widget,
`MigrationTimeline`, is owned by m2-storage-fundamentals and is embedded as-is by
`strangler-fig` and `zero-downtime-migrations`.

## Shape of the module

The five lessons are one argument made at descending altitude. Each starts where the last
one stopped being able to answer the question:

| Lesson                      | Starts from                                                     |
| --------------------------- | --------------------------------------------------------------- |
| `strangler-fig`             | you cannot stop, and you cannot rewrite in one jump             |
| `dual-writes-and-backfills` | two systems, no transaction between them, and the seam          |
| `api-versioning`            | the contract you cannot change under callers you do not control |
| `deprecation`               | the old path still answering, and the people still calling it   |
| `zero-downtime-migrations`  | the same shape, pushed down into one table under live traffic   |

Every lesson closes on a question rather than a summary, and the closing scene of each video
is that question on its own — which is why `pnpm coverage` reports thin final frames for all
five. That matches the reference lesson and the wave-1 and wave-2 modules.

## Judgement calls

**The order of dual writes and backfill.** The scope contract for
`dual-writes-and-backfills` lists the phases as "backfill historical data, then dual write,
then verify, then cut over". Shipped content in m2 (`rebalancing-at-scale`) already says the
dual write has to be switched on first, or writes that land during the copy are lost. Both
are covered by teaching the naive order explicitly as the wrong one: the lesson introduces
the four phases "and written in that order it is wrong", then derives the seam at T. The
contract's points are all covered and nothing contradicts m2.

**Glossary terms deliberately not claimed.** `dual write` and `backfill` are defined in
m4-async-systems; `cutover`, `shadow read` and `reconciliation` in m2; `schema migration` in
b2; `brownout` in m6; `rolling deploy` in m7. All of those are used here through `<Term>`
and none is redefined. The header of
`packages/content/glossary/s1-designing-for-change.yaml` records the list, so a later editor
does not reintroduce a conflict. This module defines fourteen terms of its own.

**Lean rather than re-teach.** `change-data-capture` is a prerequisite of
`dual-writes-and-backfills` rather than being re-explained; `rebalancing-at-scale` carries
the key-range copy at scale, so the backfill lesson spends its words on the seam, the
throttle signal and the mismatch budget instead. `api-versioning` defines expand and
contract for a contract; `zero-downtime-migrations` applies the same three phases to a table
and spends its words on locks, batches and deploy ordering.

**Depth without length.** Four of the five lessons sit in the 1,250-1,650 band rather than
near the 1,800 ceiling. Each one covers its scope contract and stops; padding to the ceiling
would have meant re-teaching prerequisites.

**One scene per object.** The escalating-signal timeline in `deprecation` and the version
skew fleet in `zero-downtime-migrations` are each a single `<Scene>` driven by scene-local
beats, per D-028 — the viewer follows one picture changing rather than four cuts to a
rebuilt diagram.

## Verification

`pnpm validate --slug <each of the five>` passes with the expected "not rendered" warning.
`pnpm coverage` medians: `strangler-fig` 90%, `dual-writes-and-backfills` 85%,
`api-versioning` 100%, `deprecation` 98%, `zero-downtime-migrations` 90%; in every case the
only thin frames are the closing question card. Stills were rendered and read for every
scene of every lesson, which is how the overflows and dead regions listed below were found.

Defects found by looking at frames rather than at coordinates, for the next worker's
benefit: focus rings accumulated instead of moving (the `ringAt.reduce` idiom fixes it); an
axis line showing through a translucent bar (draw an opaque plate first); `Arrow`'s label
offset is vertical only, so a vertical arrow's label lands on the line; `Label` is centred
on `y` and a raw `<text>` is not, so mixing them misaligns a table by a few pixels; and
three panels that were thin in their lower half, which is invisible in the source and
obvious in the frame.

## Flagged for review

Added to `CONTENT-REVIEW.md` as well; repeated here for the module's own record.

- `strangler-fig` attributes the pattern's name to Martin Fowler. The attribution is
  standard but the date and wording could not be verified offline, so no date is given.
- `deprecation` refers to the HTTP `Sunset` and `Deprecation` response headers as
  standardised. They are; the RFC numbers are deliberately omitted rather than risk citing
  the wrong one.
- `api-versioning` describes the dated-version-with-compatibility-layer technique without
  naming the vendor that popularised it.
- `zero-downtime-migrations` says that adding a column with a constant default no longer
  rewrites the table "on current versions" of PostgreSQL and MySQL, and tells the reader to
  check their own version. Exact version numbers are deliberately not given; the rubric asks
  the candidate to verify rather than assume, for the same reason.
- `gh-ost` following the binary log and `pt-online-schema-change` using triggers is stated as
  fact. Worth a check by someone who has run both.
