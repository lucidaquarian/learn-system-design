# CLAUDE.md

Working notes for anyone — human or model — continuing this build.

## What this is

An animated system design course: a pnpm/Turborepo monorepo holding the learner platform, a
shared diagram and animation library, and 155 lessons. Each lesson is an MDX script, a rendered
Remotion video, embedded interactive widgets, a quiz, and — on the staff track — a rubric-graded
design exercise.

One content library serves two audiences. Every lesson declares a `layer`
(`foundations` | `core` | `depth`) and one or more `tracks`
(`foundations` | `core` | `staff`); the platform shows or hides prerequisite and go-deeper
panels and the exercise based on the learner's placement. The rules live in
`apps/web/lib/panels.ts` and nowhere else.

## On every run

1. Read this file, `DECISIONS.md`, and `PROGRESS.md`.
2. The build is finished — all four phases, 155 of 155 lessons. Do not rebuild finished work, and
   do not treat the phase table below as a queue; it is a record of how the course got here.
3. Do not stop to ask questions unless truly blocked. Pick the simpler option, record it in
   `DECISIONS.md`, and continue.

## Phases

| Phase | What                                                                        | State                       |
| ----- | --------------------------------------------------------------------------- | --------------------------- |
| 1     | Pipeline: monorepo, schemas, diagram-kit, Remotion, database, web app       | complete                    |
| 2     | Reference lesson `consistent-hashing`, end to end, then **stop for review** | complete, approved          |
| 3     | Fan-out: all remaining modules, one worker per module                       | complete, 155/155           |
| 4     | Polish: full render, content review, final README                           | complete                    |

All four phases are done: 155 of 155 lessons, every video rendered, `pnpm run ci` green. There is
no "current phase" to continue from. Work from here is maintenance — a lesson to revise, a widget
to fix, a claim to re-check — and the rules below still govern it. `PROGRESS.md` is the live
state; this table is history.

## Commands

```
pnpm run ci                  the only gate: lint, typecheck, test, validate, render, smoke
pnpm validate            content checks; --require-video to fail on a missing MP4
pnpm scaffold <slug>     create mdx + quiz + exercise + composition + narration
pnpm render <slug>       render one lesson; also --all and --changed
pnpm gen:compositions    regenerate the Remotion registry (ci fails if stale)
pnpm gen:progress        regenerate PROGRESS.md from the appendix and the content tree
pnpm stills <slug>       render frames from one composition, to review an animation
pnpm coverage <slug>     how much of the frame each scene reaches; also --all
pnpm smoke               build the web app and run the Playwright smoke test
pnpm dev                 run the web app
pnpm db:up               local Postgres
```

## Adding a lesson

```
pnpm scaffold consistent-hashing \
  --module m2-storage-fundamentals --title "Consistent Hashing" \
  --layer core --tracks core,staff --order 5 --duration 9 \
  --widgets ConsistentHashRing --prerequisites sharding \
  --go-deeper rebalancing-at-scale --glossary-terms "hash ring,virtual node"
```

Then, in order:

`pnpm scaffold <slug>` needs no other flags for a lesson already in the Appendix: it reads the
module, title, layer, tracks, order and widgets from `scripts/lib/appendix.ts`, and writes that
lesson's **scope contract** into the MDX as a checklist. Cover every point, then delete the block.

1. **Write the script** in `packages/content/lessons/<slug>.mdx`. 700-1,200 words for
   foundations and core, 1,000-1,800 for depth, up to 3,200 for capstones. Foundations lessons
   open with why this matters; depth lessons open with the trade-off being examined.
2. **Write the narration** in `packages/animations/src/compositions/<slug>/narration.ts`. Cues
   are in seconds, ordered, non-overlapping, totalling 45-120 seconds.
3. **Build the composition** in the same directory, from `@course/diagram-kit` primitives only.
   See **Composing a scene** below — the three defects there accounted for every
   composition rejected in the first fan-out wave.
4. **Embed every declared widget** in the MDX. Declaring one without embedding it fails
   validation, and so does embedding one without declaring it.
5. **Write the quiz** — at least 5 questions, each with an explanation that also says why the
   near-miss answer is wrong.
6. **Write the exercise** if `tracks` includes `staff`: a `## Prompt` section and a `## Rubric`
   section with exactly 5 criteria, each with 0-3 level descriptions.
7. `pnpm run ci`.

## Composing a scene

`pnpm validate` checks narration timing, word counts and link resolution. **None of those can
tell you a frame is two-thirds empty, or that a label has overflowed its box.** Every
composition rejected in the first wave passed validation. Three rules, each from a real defect:

**Fill the content area.** Compositions draw in absolute SVG coordinates, so nothing reflows.
`packages/animations/src/lib/constants.ts` exports `CONTENT` (top, bottom, left, right,
`centreY`, `centreX`, `height`) with the caption band and margins already excluded, plus
`stackTop(count, rowHeight, gap)` for a vertically centred stack. Centre a single diagram on
`CONTENT.centreY`; position rows with `stackTop()`, never a hardcoded `y`.

**A scene must be composed at every frame, not just at its last one.** The most common mistake
is gating each element on its own narration cue: the scene looks right at the end and is nearly
empty for the seconds before. One rejected scene was a heading on a black frame for five
seconds. Three patterns that fix it:

- _Focus ring over a complete set_ — draw the whole grid immediately and let the cue move the
  emphasis, rather than adding items one cue at a time.
- _Hold at reduced emphasis_ — draw an element from scene start at ~45% opacity and take it to
  full on its cue, so its region of the frame is never blank. `heldEmphasis(frame, cue)` is
  this pattern; prefer it to `fadeIn(frame, cue)` for anything that is not genuinely arriving.
- _Outline placeholder that fills in_ — draw the shape a later reveal will occupy as a dashed
  outline, so the reveal fills a slot the viewer is already looking at.

**Check text fits its box.** SVG does not wrap or clip. Shorten the label or widen the shape,
and record the character ceiling in a comment if it is tight.

**One object across several beats is one scene.** Scenes cut, with no
transition, and that is deliberate — see `DECISIONS.md` D-028, where a
cross-dissolve and a clear-then-arrive handover were both built, rendered and
rejected on the frames. A cut between two well-composed scenes is invisible. Do
not hand-roll a fade at a scene edge to compensate for a scene that has not
finished composing itself; fix the composition.

But a scene boundary unmounts everything inside it, so a diagram the narration
keeps talking through must not be split across two of them: the viewer is
following an arc and it is rebuilt under them. Put the whole stretch in one
`<Scene>`, drive the beats from the scene-local frame, and let the change be
_drawn_ — `consistent-hashing` is the worked example. Four `<Scene>`s there cut
to a freshly built ring on every beat, and one of those beats changed no part of
the ring at all: the video redrew an identical diagram to swap a caption.

**Verify by rendering, not by reading coordinates.** `pnpm stills <slug> --at 20,40,55,72` runs
one bundle and gives you real frames; sample a few per scene, including early in each scene.
`pnpm coverage <slug>` does the sampling for you and reports how much of the content area each
frame reaches, which is the quickest way to find a scene that is still assembling itself.
Measuring the geometry a scene _declares_ is not the same as measuring the image — opacity is
driven by the frame number, so a static measurement counts elements the viewer cannot see. A
harness built exactly that way scored a scene at 95% when the rendered frame was nearly blank.

## Conventions

- **Commits** use Conventional Commits with the prompt's scope vocabulary:
  `feat(content):`, `fix(animations):`, `chore(repo):`, `feat(diagram-kit):`, `feat(web):`.
  One commit per unit of work that would otherwise have been a PR. See `DECISIONS.md` D-001.
- **`main`/`master` is always releasable.** `pnpm run ci` must pass before any push; the Husky
  `pre-push` hook enforces it. Bypassing with `--no-verify` is not an accepted workflow.
- **Never create `.github/workflows/`.** The local gate is the only gate.
- **`diagram-kit` stays generic.** No lesson-specific visuals. If a lesson needs a bespoke
  drawing, it belongs in that lesson's composition, built from primitives.
- **Videos follow the same type rules as the app.** Sentence case for every label and
  heading, no tracked-out capitals, and letter-spacing is never positive. Acronyms (CPU, DNS,
  HTTP) keep their capitals; `WHAT THE PICTURE DOES NOT SAY` is a heading, not an acronym.
- **The visual vocabulary is fixed.** Same colour, shape and motion for the same concept across
  all 155 videos: client blue, compute green, data purple, cache amber, queue teal, routing
  indigo, edge pink. Change these in `packages/diagram-kit/src/theme/palette.ts` and nowhere
  else — and changing them is a separate commit that re-renders everything.
- **Line style carries no meaning.** A dashed `Arrow` is de-emphasis and nothing more; say what
  you mean with the label, the colour, or a mark beside the line. Async in particular is a queue
  box, never a line style — `boxes-and-arrows` teaches that explicitly. A dashed `Region` is the
  exception and does mean something: a grouping you chose, against a solid one you cannot redraw.
  See `DECISIONS.md` D-030.
- **Accuracy over flourish.** If unsure of a claim, phrase it conservatively and add it to
  `CONTENT-REVIEW.md`.
- **No new dependencies** outside the decided stack without a justification in the commit
  message.

## Files that are generated — do not hand-edit

| File                                                         | Regenerate with         |
| ------------------------------------------------------------ | ----------------------- |
| `PROGRESS.md`                                                | `pnpm gen:progress`     |
| `packages/animations/src/compositions/registry.generated.ts` | `pnpm gen:compositions` |

`packages/content/modules.yaml` is seeded in full and module workers must not touch it —
`pnpm validate` fails if it and the Appendix disagree on module ids or ordering.
Glossary terms go in `packages/content/glossary/<module-id>.yaml` fragments, which
`pnpm validate` merges and fails on conflicting definitions.

## Fan-out (Phase 3, done — kept as the rule for any future module)

All 23 modules were built this way: one worker per module, in the spawn order recorded in
`PROGRESS.md` (b0, b1, b2, m0, m1, m1a, m2…m9, m10, m11, s1…s7), 4-6 concurrently. Anyone adding a
module later works under the same constraints. Each worker:

- owns exactly one module and builds every lesson in it;
- implements only the widgets `PROGRESS.md` assigns it, and never reimplements one another
  module owns;
- writes glossary terms to its own fragment file and notes to `progress/<module-id>.md`;
- never edits `modules.yaml`, `PROGRESS.md`, the diagram-kit primitives, or the theme tokens.

A change to a diagram-kit **primitive** or a theme token invalidates every render, so it is a
separate commit landed before dependent module work. A change to a **widget** does not:
`diagramKitCoreMtime()` in `scripts/render-lesson.ts` deliberately excludes `widgets/`, and
`widgetMtimeFor(slug)` resolves each composition's named imports to the widget files it actually
reaches, so editing four widgets re-rendered 44 compositions rather than 155. Do not read the
`--changed` log line as the true count: `sharedVisualsChanged()` widens the candidate list to all 155
on any diagram-kit edit and prints "rendering every composition", then the per-slug freshness
check narrows it again. See D-041.
