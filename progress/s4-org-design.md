# s4-org-design

Five lessons, all `layer: depth` and `tracks: [staff]`, so all five carry an exercise as well
as a quiz. One widget implemented here: `TeamTopology`, which the module owns and which
`conways-law` and `service-and-team-boundaries` embed.

## Shape of the module

This is the module most easily filled with platitudes, because its subject is people. The
discipline applied throughout is that every claim has to end in a system consequence the
course has already taught — an alert nobody answers, a timeout nobody agreed, a schema two
teams write. Where that was not possible, the lesson says so in the text rather than
asserting past the evidence.

The five lessons are one argument at descending altitude:

| Lesson                        | Starts from                                                        |
| ----------------------------- | ------------------------------------------------------------------ |
| `conways-law`                 | the architecture already reflects the org chart, read it backwards |
| `service-and-team-boundaries` | so where do you put the boundary, and what can a team hold         |
| `platform-teams`              | the team whose customers can decline, and what that obliges        |
| `ownership-models`            | who is woken, and what the pager is actually measuring             |
| `scaling-the-org`             | all of it again at four sizes, as the organisation doubles         |

Every lesson closes on a question rather than a summary, and the closing scene of each video
is that question alone — which is why `pnpm coverage` reports thin final frames for all five,
matching the reference lesson and every earlier wave.

## Judgement calls

**Paved road and golden path are distinguished here; industry uses them loosely.**
`platform-teams` defines a paved road as the supported way with the platform team carrying
the operational burden, and a golden path as the specific sequence a new service follows on
day one. Much of the industry uses the two interchangeably. The distinction earns its place
because the lesson's adoption metric (time to first success) only makes sense against the
second, but a reader arriving from outside will find the terms used differently elsewhere.
Flagged below.

**No number is given for services per team or rotation size.** Both lessons that could have
offered one (`service-and-team-boundaries`, `ownership-models`) explicitly decline, and say
that the published cognitive-load work does not fix such a number. The lessons give the
symptom to watch instead. This was a deliberate choice against the course's general
preference for concrete figures, because a fabricated threshold here would be repeated.

**Conway's law evidence is named but not cited.** `conways-law` refers to the comparison of
modularity in open-source against commercial products and to the study relating Windows
organisational metrics to defect rates. Both are described as observational and
correlational in the text. Flagged below, because neither is cited.

**Team Topologies vocabulary is adopted, with its provenance stated.** `scaling-the-org`
introduces stream-aligned, platform, enabling and complicated-subsystem teams and says
plainly that this is a useful vocabulary from one book rather than a law. The reason the
taxonomy earns its place in a systems course is stated as the interface each type implies,
not the labels themselves.

**Prerequisites and go-deeper links stay inside this module or in modules that had already
landed.** Nothing links to s3 or s5 work being built in the same wave. Cross-module links
used: `monolith-vs-microservices` and `retries-and-timeouts` (m7, m1), `observability` and
`slos-and-error-budgets` (m6).

**Glossary terms deliberately not claimed.** `service boundary`, `microservice`,
`distributed monolith` and `cross-cutting concern` are defined in m7; `error budget`,
`burn rate`, `toil` and `cell` in m6; `blast radius` in m8; `deprecation` and `sunset date`
in s1. All are used here through `<Term>` and none is redefined. The header of
`packages/content/glossary/s4-org-design.yaml` records that list so a later editor does not
reintroduce a conflict. This module defines twenty terms of its own.

## TeamTopology widget

The module's one widget. Teams are columns, services are cards placed in their owning team's
column, and calls are arrows; a call that leaves its column has left its team and is drawn in
`palette.route`. A dashed "No owner" column holds orphans.

Two design decisions worth recording:

- **Team identity is a letter chip, not a colour.** The seven component colours are fixed
  course-wide and already mean client, compute, data, cache, queue, routing and edge. Giving
  teams colours would double-book them. A platform team's chip is round rather than square,
  as a second channel.
- **Aligning the topology does not take crossings to zero.** The default dataset ends with
  three crossings after alignment, deliberately: the honest point is that a boundary removes
  the crossings that were accidental, not the ones the product requires.

The prop surface (`teams`, `services`, `aligned`, `arrangement`) is general enough for an s7
lesson to pass its own dataset without touching the component.

## Verification

Each composition was checked with `pnpm stills` at several points per scene and read as a
rendered frame, not as coordinates. Defects found and fixed this way, none of which
validation could have caught:

- `conways-law`: the crossing-call label sat on the node beneath it; retry arcs ran past the
  box edge.
- `service-and-team-boundaries`: an empty `''` line inside `<Caption lines>` collapses in the
  renderer, so intended paragraph breaks vanished. `'\u00a0'` is the spacer that works.
- `platform-teams`: two scenes had empty lower thirds, filled with a conditions panel and
  concrete figures on the metric cards.
- `ownership-models`: the three-checks column and the unwanted-things cards both overflowed
  their boxes; a rotation card showed 24 people under a heading that said twelve.
- `scaling-the-org`: two interaction labels sat in the 76px gap between boxes and touched
  both; the step-change notes ran past the card edge; the pair count still read "780 pairs"
  after the picture had been restructured into five teams, so it now changes with the drawing.

`pnpm coverage` medians: `conways-law` 100%, `service-and-team-boundaries` 95%,
`platform-teams` 95%, `ownership-models` 95%, `scaling-the-org` 100%. The only thin frames in
all five are the closing cards.

## Flagged for review

Added to the list in `CONTENT-REVIEW.md` terms — these are claims an editor should check
before the course ships, not errors found:

1. **`conways-law`** names two pieces of evidence from memory without citation: the
   open-source-versus-commercial modularity comparison, and the study relating Windows
   organisational metrics to defect rates. Both are stated as observational and as showing
   correlation, which is the conservative reading, but neither is referenced.
2. **`platform-teams`** draws a sharper line between _paved road_ and _golden path_ than
   common usage does. Defensible and course-local; worth a deliberate decision before it is
   repeated in s7.
3. **`service-and-team-boundaries` and `ownership-models`** both assert that no published
   research fixes a services-per-team number or a sustainable pages-per-rotation number. That
   is stated as a limit of the evidence rather than as a finding, but it is an argument from
   absence and should be checked by someone who knows the literature.
4. **`ownership-models`** gives a seven-item handover checklist and `scaling-the-org` gives
   four step-change landmarks (~10, ~30, ~100, 300+). Both are presented as landmarks and
   working checklists rather than thresholds, and both are synthesis rather than measurement.
5. **`scaling-the-org`** opens with the pair arithmetic as the reason adding people can slow
   delivery. The arithmetic is exact; the inference to Brooks's observation is framed as an
   argument rather than a measured result, which is the intended reading.
