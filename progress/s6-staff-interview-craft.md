# s6 — Staff Interview Craft

Five lessons, all `layer: depth`, `tracks: [staff]`. No widgets are assigned to this
module, so the effort went into the compositions and the exercises.

| Lesson                         | Words | Scenes | Cues | Coverage                            | Validate |
| ------------------------------ | ----- | ------ | ---- | ----------------------------------- | -------- |
| `staff-design-round`           | 1,621 | 5      | 16   | median 90%, thin at 96s 99s         | pass     |
| `handling-ambiguity`           | 1,550 | 5      | 16   | median 100%, thin at 93s 96s 99s    | pass     |
| `pushing-back-on-requirements` | 1,723 | 6      | 16   | median 100%, nothing thin           | pass     |
| `system-you-led`               | 1,504 | 6      | 17   | median 100%, nothing thin           | pass     |
| `manager-design-interview`     | 1,379 | 7      | 18   | median 98%, thin at 111s 114s       | pass     |

The only warning on any lesson is the advisory "not rendered" — the orchestrator renders.
Every thin frame is inside a closing card, which is one line of type by design.

## The problem this module has

It is the module most exposed to generic advice in the course: "communicate clearly",
"ask clarifying questions", "show ownership" are all true and all worthless. The rule
applied throughout was **every claim has to be specific enough to be wrong**. In practice
that meant each lesson carries a named prompt, a candidate move written out in the words
a candidate would say, and a weak version quoted in full with the reason it fails.

The worked prompts:

- `staff-design-round` — six teams each sending their own email, SMS and push; design a
  notification platform.
- `handling-ambiguity` — "We're losing documents. Design something that stops it."
- `pushing-back-on-requirements` — four nines, a 100 ms p99, and a real-time dashboard,
  on one system.
- `system-you-led` — the monolith-to-microservices answer, quoted and taken apart.
- `manager-design-interview` — two engineers, twelve months, hiring to eight, build a
  payments platform.

## Judgement calls

**`staff-design-round` applies m9's method rather than restating it.** The task was
explicit about this. The lesson assumes `answering-a-design-question` and spends its
length on what changes: the phase budget shifts (less time on the happy path, more on
the consequences nobody asked about), ambiguity becomes the test rather than an obstacle,
and depth is supplied on demand at three levels rather than at one fixed level. There is
no restatement of the four-phase method anywhere in the lesson; it is linked instead.

**`pushing-back-on-requirements` reaches back to s2 as instructed.** `when-not-to-scale`
and `build-vs-buy` are the prerequisites, and the lesson is built on pricing a requirement
before arguing with it — the four-nines-versus-three arithmetic is the s2 cost-thinking
move pointed at a stakeholder conversation. It deliberately does not redefine `cost of a
nine` or `stated objection`, which s5 owns.

**Colour vocabulary.** These lessons have almost no system components in them — they are
tables of moves, quoted answers, comparisons. Following the judgement the s2 worker
recorded, comparison cards use neutral `surface` fills with an accent ring for emphasis
rather than borrowing node colours (client blue, data purple), which carry fixed meaning.
Semantic state colours (`ok`, `warn`, `danger`) are used as states, which is what they are
for. The one exception is `manager-design-interview` scene 3, where the ramp segment of a
hire's bar is `danger` and the productive segment `accent`: that is a state reading
(negative, then contributing), not a component reading.

**One object across several beats is one scene.** `pushing-back-on-requirements` scene 3
(the latency budget) and `manager-design-interview` scene 3 (the hiring chart) are each a
single `<Scene>` whose beats move emphasis across a diagram that is drawn complete at
frame 0. Splitting either would have rebuilt the chart under the viewer mid-argument.

**SVG whitespace.** `pushing-back-on-requirements` scene 5 originally rendered a decision
log as padded mono strings; SVG collapses leading whitespace in `<text>`, so the columns
did not line up. It is now two columns of separate `<text>` elements. Worth knowing for
anyone drawing a table in a composition.

## Glossary

Thirteen terms, all in `packages/content/glossary/s6-staff-interview-craft.yaml`:

- `staff-design-round` — depth on demand, driving the round, scoring signal, consequence budget
- `handling-ambiguity` — scoping sentence, stated assumption, revisit condition
- `pushing-back-on-requirements` — requirement pricing, underlying need, recorded dissent
- `system-you-led` — ownership boundary, option not taken, inflation tell
- `manager-design-interview` — effective capacity, ramp-up, depth boundary

Terms deliberately **not** defined here, because another module owns them and `validate`
fails on a duplicate: `counterfactual` (s3), `disagree and commit`, `cost of a nine`,
`stated objection`, `business consequence` (all s5), `scope` (m8, in the OAuth sense —
never used as a `<Term>` in this module even though the word appears in prose), `nines`
(m0), `functional requirement`, `non-functional requirement`, `scope cut` (m9).

## Flagged for review

Everything here is illustrative and plausible rather than measured. Each is phrased
conservatively in the lesson text, but a reviewer should decide whether the course wants
numbers this specific at all.

1. **`staff-design-round`** — the senior-versus-staff phase budget percentages. These are
   a teaching device for "the shape of the hour changes", not an observed distribution
   from any interview loop.
2. **`pushing-back-on-requirements`** — "roughly twice the infrastructure" for four nines
   over three. Directionally right, enormously system-dependent.
3. **`pushing-back-on-requirements`** — the 15/72/23 ms latency decomposition and the
   claim that a cross-region quorum write costs "tens of milliseconds". The decomposition
   is invented to make the contradiction arithmetic legible; the cross-region figure is
   sound for continental distances and wrong for same-metro multi-AZ.
4. **`system-you-led`** — the $38k-to-$23k cost example, the 40-minutes-to-6 deploy
   example, and the "twelve hundred orders" incident. All invented, and labelled in the
   text as a worked example rather than a case study.
5. **`manager-design-interview`** — the ramp curve (net negative for six to eight weeks,
   full contribution at about three months) and the ~42 effective engineer-months figure
   that follows from it. The lesson states the assumptions inline and says they are
   rough, which is the honest form, but the curve itself is a widely repeated rule of
   thumb rather than a measured one.
6. **`manager-design-interview`** — the on-call rotation claim that three people is a
   rotation people leave over and four is survivable. This is a judgement about humane
   on-call, not a measurement, and it varies hugely with page volume.

## Checks run

- `npx tsc --noEmit -p packages/animations/tsconfig.json` — clean after every composition.
- `npx eslint` over all five composition directories — clean.
- `pnpm stills <slug>` for all five, sampled early in each scene as well as late, and
  every frame inspected; several layout defects found and fixed this way (a right third
  left empty, a label colliding with a bar segment, arrows pointing the wrong way, two
  bands with dead space, a focus ring lit from frame 0 because a beat array began at -1).
- `pnpm coverage <slug>` for all five — figures in the table above.
- `pnpm validate --slug <slug>` for all five — pass, advisory "not rendered" only.
- `pnpm gen:compositions` after each new composition.

Not run, per the task: `git commit`, `git push`, `pnpm render`.
