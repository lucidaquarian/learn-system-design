# s5-strategy-and-communication

Five lessons, all `layer: depth`, `tracks: [staff]`. One widget owned and
implemented: `DesignDocAnnotator`, which was the last stub in the catalog —
`pnpm validate` now reports 41 widgets, 41 implemented.

| Order | Slug                          | MDX   | Narration | Composition | Quiz | Exercise |
| ----- | ----------------------------- | ----- | --------- | ----------- | ---- | -------- |
| 1     | `writing-design-docs`         | 1,286 | 86.0 s    | 5 scenes    | 6    | yes      |
| 2     | `rfc-review`                  | 1,163 | 87.0 s    | 5 scenes    | 6    | yes      |
| 3     | `driving-alignment`           | 1,300 | 86.4 s    | 5 scenes    | 6    | yes      |
| 4     | `presenting-to-non-engineers` | 1,340 | 86.4 s    | 5 scenes    | 6    | yes      |
| 5     | `roadmap-sequencing`          | 1,293 | 86.4 s    | 5 scenes    | 6    | yes      |

Coverage after visual review: `writing-design-docs` 90%, `rfc-review` 90%,
`driving-alignment` 100%, `presenting-to-non-engineers` 100%,
`roadmap-sequencing` 98% median of the content area. Every composition is
reported thin only at 87 s, which is past the last cue — the sampler's final
frame falls in the tail after the closing scene ends.

## Judgement calls

**The lessons are the worked example.** This module teaches writing,
persuasion and sequencing, so a badly structured lesson about structure fails
twice. Each one leads with the trade-off rather than a definition, keeps its
sections to the shape it is arguing for, and ends with a test the reader can
apply rather than a summary. `writing-design-docs` in particular follows its
own five-section rule, and `roadmap-sequencing` puts its riskiest claim — that
efficiency is the wrong objective — in the first paragraph.

**`rfc-review` is built on one concrete RFC throughout.** Per-tenant rate
limits on a public API, token bucket in Redis, enforced at the gateway, with
five real review comments carried from the first scene to the last. The
alternative — a lesson about review comments in the abstract — was written and
discarded, because the distinction the lesson turns on (a blocking objection
against a preference) is only legible against a specific proposal. The
exercise moves to a different system, a feature-flag service, so the reader
cannot pattern-match the lesson's answer.

**`presenting-to-non-engineers` argues against simplification, not for it.**
The task guidance was that the lesson must not condescend, and the strongest
way to hold that line was to make non-condescension the lesson's thesis rather
than a caveat in it: translation restates a fact in the units the listener is
accountable for, simplification removes detail, and the three tells that one
has become the other are analogies about the listener's house, the word
"basically", and taking the numbers out. The lesson leans on `cost-modelling`
for the cost model and `consistency-as-business-decision` for the consistency
framing, and re-derives neither.

**Two glossary terms deliberately not defined here.** `blast radius` (m8),
`critical path` (b1), `headroom`, `error budget` and `SLO` (m0), and the s2
cost vocabulary (`unit economics`, `committed use discount`) are all used in
these lessons and owned by other fragments. The s5 fragment opens with a
comment listing them so a later editor does not add a conflicting definition —
`pnpm validate` fails on two fragments defining the same term.

**`roadmap-sequencing` go_deeper was re-pointed.** The natural targets were
`presenting-to-non-engineers` (already its prerequisite's sibling) and an
`incremental-migration` lesson that does not exist in the Appendix. It now
points at `technical-debt-portfolio` (s2) and `strangler-fig` (s1), both of
which are written and both of which the lesson actually depends on: the first
for how to price the work being sequenced, the second for what a vertical
slice looks like in a real migration.

## DesignDocAnnotator

Modelled on m6's `TraceViewer`: a stepped reader with five marks over a
19-line design-doc draft, each carrying the reviewer's comment and what the
comment is asking for. Notes on the build:

- **The missing section is a dashed outline, not an absence.** One of the five
  marks is "consequences missing", and a mark that points at nothing is not a
  teaching object. The doc therefore renders a dashed placeholder line
  (`kind: 'absent'`) where the section should be, and that mark takes the
  accent on the outline's stroke rather than drawing a highlight band.
- **One highlight span, not one per line.** Per-line translucent rects
  composited into visible seams between adjacent lines. A single rect spanning
  the marked range fixed it.
- **The compact layout is 560x1000, not a scaled-down wide one.** The comment
  panel needs about 400 px of height for the longest comment and its ask;
  stacking it under the document rather than beside it was the only layout
  that fits without shrinking the body text below 13 px. Verified in a real
  browser at 400 px and 860 px container widths, confirming `WidgetFrame`
  reports `data-compact` correctly at both.
- Every exported name is module-specific (`DESIGN_DOC_LINES`,
  `DesignDocMark`, `DesignDocGutterMark`) because the widgets barrel
  re-exports everything and a generic `Line` or `Mark` would collide.

## Flagged for review

- **The cost-of-a-nine claim is phrased conservatively.** The lesson says each
  additional nine "typically costs several times the last", not a specific
  multiple. The relationship is real and widely observed but the constant is
  organisation-specific, and a figure would read as more precise than it is.
- **`driving-alignment` uses "disagree and commit" without attribution.** The
  phrase is widely used across the industry and the lesson treats it as common
  vocabulary rather than as a named practice from a particular company. If the
  course's house style prefers attributing it, this is the place to do it.
- **The three s5 scenario exercises use invented but plausible numbers**
  (4.2M transactions a day, 61 support tickets a month, an eleven-month vendor
  contract). They are internally consistent and used only to make the rubric
  gradeable; none is presented as an industry benchmark.
- **`rfc-review` scene 1 counts 22 comments, 19 answered in the thread and 3
  taken to a meeting.** The ratio is illustrative, not measured. The lesson's
  prose makes the same point qualitatively, so the number can be changed
  without touching the argument.
- **Caption width.** Every cue in this module is capped at 78 characters after
  one wrapped to two lines at 81. If the caption band's width or type size
  changes, these five narration files should be re-checked rather than assumed
  safe.
