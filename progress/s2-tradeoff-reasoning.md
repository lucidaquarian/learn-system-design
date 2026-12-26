# s2-tradeoff-reasoning

Five lessons, all `layer: depth`, `tracks: [staff]`. One widget owned and
implemented: `CostModeler`.

| Order | Slug                               | MDX   | Narration | Composition | Quiz | Exercise |
| ----- | ---------------------------------- | ----- | --------- | ----------- | ---- | -------- |
| 1     | `cost-modelling`                   | 1,401 | 92.0 s    | 5 scenes    | 6    | yes      |
| 2     | `build-vs-buy`                     | 1,366 | 86.6 s    | 5 scenes    | 6    | yes      |
| 3     | `consistency-as-business-decision` | 1,310 | 93.0 s    | 5 scenes    | 6    | yes      |
| 4     | `when-not-to-scale`                | 1,428 | 93.6 s    | 5 scenes    | 6    | yes      |
| 5     | `technical-debt-portfolio`         | 1,380 | 93.4 s    | 5 scenes    | 6    | yes      |

Coverage after visual review: `cost-modelling` 78%, `build-vs-buy` 93%,
`consistency-as-business-decision` 100%, `when-not-to-scale` 95%,
`technical-debt-portfolio` 88% median of the content area. Every composition
is thin only on its closing card, which is a deliberate single-line frame.

## Judgement calls

**Where the module sits relative to the rest of the course.** Every lesson here
had a mechanical counterpart somewhere earlier — `vertical-vs-horizontal` for
scaling, `consistency-models` and `cap-and-pacelc` for consistency,
`back-of-envelope` for sizing. The module deliberately does not re-derive any
of them. `consistency-as-business-decision` in particular opens by saying the
engineering is settled and spends its whole length on the pricing and the
record, which is the only thing it adds.

**Non-component charts do not use node colours.** `cost-modelling` scene 3
originally drew three purchasing modes as compute green, cache amber and queue
teal, which double-books the fixed visual vocabulary. Rewritten as neutral
surface cards with a proportional accent bar under each price, so the
comparison is carried by length. State colours (`ok` / `warn` / `danger`) are
used where the quantity genuinely is a state — the staleness dot plot and the
debt interest bars both rank by cost, and the colour is the rank.

**`Region` uppercases its `label` prop**, which violates the sentence-case type
rule, and the primitive is frozen. `build-vs-buy` follows `multi-region`: pass
no label and draw a separate sentence-case `<Label>` beside it.

**`Server` draws its label below the shape**, which collides in a tight
vertical stack of callers. `build-vs-buy` scene 3 drops the `label` prop and
draws its own left-anchored labels.

**Focus rings hand over rather than accumulate.** `heldEmphasis` only rises, so
two held cues left every row in `technical-debt-portfolio` scene 1 and every
cell of the quadrant lit at once, and the ring stopped distinguishing anything.
Each later ring now multiplies the earlier one by `(1 - later)`.

**Character ceilings are recorded in comments** wherever a label is within
about 30px of the next column. Measured width is roughly 11.3px per character
at size 21 and 11.8px at size 22 in the house stack — noticeably wider than the
7.3px I first assumed, which cost two rounds of stills in `build-vs-buy`.

## Flagged for review

These are claims I have phrased conservatively but would want a second reading
on. None is load-bearing for the argument of its lesson.

- **All unit prices in `CostModeler` are illustrative.** vCPU-hour $0.04,
  egress $0.09/GB, cross-zone $0.01/GB, storage $0.08/GB-month, telemetry
  $0.50/GB. They are the right order of magnitude for a major cloud in
  2024-2025 and are deliberately not any provider's list price. The widget says
  so on screen ("Illustrative prices, shown so that every one of them can be
  argued with") and the lesson says so in the text.
- **Commitment multipliers** in the same widget: 1-year committed at 0.62 of
  on-demand, spot-heavy at 0.35. Representative rather than quoted.
- **`cost-modelling`: "$20k a fully loaded engineer-month"** and the $4,000 a
  month saving in the ledger scene are illustrative figures used to make the
  people-versus-infrastructure comparison concrete.
- **`build-vs-buy`: "build is a fifth to a tenth of three-year total cost."**
  A rule of thumb. The lesson states it as a rule of thumb and the video shows
  it as six phases of one bar rather than as a measured proportion.
- **`when-not-to-scale`: single-machine figures.** 64-192 cores, 0.5-2 TB of
  memory, NVMe random reads in tens of microseconds, and "thousands to tens of
  thousands of simple transactions a second" for a relational database on one
  machine. Deliberately given as ranges and as orders of magnitude; the
  microsecond figure is consistent with `LatencyLadder`'s 100,000 ns SSD rung.
  The worked ceiling in the video (400 req/s against about 5,000) is a worked
  example and labelled as one.
- **`when-not-to-scale`: the 420 ms request budget** in scene 3 is invented to
  show the shape, where one unindexed query is four fifths of the total. The
  shape is the common one; the numbers are not from a real trace.
- **`technical-debt-portfolio`: the fifteen-to-twenty percent standing share.**
  Commonly cited, not measured. The lesson says "commonly" rather than
  asserting it is correct.
- **`technical-debt-portfolio`: the debt quadrant** is Fowler's, and the
  lesson uses the four cells without attributing them by name, consistent with
  how the rest of the course handles named ideas. Worth a check in Phase 4 if
  the house rule is otherwise.

## Glossary

Fifteen terms in `packages/content/glossary/s2-tradeoff-reasoning.yaml`. The
file header records what this module deliberately does **not** claim, because
earlier modules own them: `egress` (b0), `vertical scaling` and `headroom` and
`error budget` and `service level objective` (m0), `eventual consistency` /
`read-your-writes` / `linearizability` / `causal consistency` /
`monotonic reads` / `session guarantee` / `compensating action`
(m5), `bounded staleness` and `distributed monolith` (m7), `blast radius` (m8).
Those are referenced in the prose and linked, never redefined.

## Widget

`CostModeler` is the only widget this module owns. Every exported symbol is
prefixed `costModel` / `COST_MODEL_` so nothing collides through the
diagram-kit barrel. It is used twice: embedded in `cost-modelling.mdx`, and
driven in `presentation` mode from the composition's second scene, which is why
the video's three bills are computed by the same function the learner
interacts with rather than hand-typed.
