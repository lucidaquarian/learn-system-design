# b1-reading-a-diagram — worker notes

Three lessons, all `foundations` layer and `foundations` track, so none of them has an exercise.
This module's job is to teach the reader to _read_ the pictures the other 138 lessons use, so
`boxes-and-arrows` is deliberately a description of what `packages/diagram-kit` actually
implements rather than a general essay about diagramming.

| Lesson                    | Words | Narration | Widgets            |
| ------------------------- | ----- | --------- | ------------------ |
| `boxes-and-arrows`        | 1,060 | 78.0 s    | —                  |
| `reading-a-request-path`  | 1,036 | 80.0 s    | `RequestLifecycle` |
| `spotting-the-bottleneck` | 1,054 | 85.0 s    | —                  |

## Decisions local to this module

**The vocabulary lesson documents the code, not an ideal.** Every shape, colour and mark named in
`boxes-and-arrows` was read off `packages/diagram-kit/src/theme/palette.ts` and
`src/primitives/`: the window-with-a-title-bar client, the rack unit with vent stripes, the
cylinder, the bolt, the slotted bar, the hexagon, the focus ring (`highlight`), the dimming
(`dimmed`, 0.32 opacity) and the corner status dot (`status`, ok/warn/danger). Nothing is
claimed that a primitive does not draw.

**Numbers in `reading-a-request-path` come from the widget.** The hop list and every millisecond
figure — DNS 20, TCP+TLS 60, load balancer 2, application 8, cache 1, database 30, so 121 ms on a
miss and 91 ms on a hit — are the ones in `RequestLifecycle`'s own `HOPS` array. The video's
`HOPS` constant mirrors it deliberately, with a comment saying why, so the page and the video can
never quote different figures at the learner. If that widget's figures are ever re-tuned, this
lesson and its composition both need re-reading.

**Derived from those figures, and stated in the lesson:** connection setup (DNS + handshake) is
80 of the 121 ms, about two thirds; a cache hit removes 30 ms, about a quarter. An earlier draft
said the handshake alone cost "more than every other hop put together" — it does not (60 against
61), and that sentence was replaced.

**Glossary fragment.** Eight terms in `packages/content/glossary/b1-reading-a-diagram.yaml`:
trust boundary, synchronous call, critical path, fan-out, tail latency, bottleneck, saturation,
queueing delay. Several of these (`tail latency`, `bottleneck`, `critical path`) will come up
again in m0, m3 and m6. They are defined neutrally on purpose so a later module can reuse the
definition rather than write a second one — `pnpm validate` fails on two fragments defining the
same term differently.

**Every scene is laid out against `CONTENT` in `packages/animations/src/lib/constants.ts`.** The
first pass of these compositions put content in the top third of the frame and left roughly 300px
empty above the caption band, because absolute SVG coordinates do not reflow. All seventeen scenes
were reworked: headings sit at `CONTENT.top + 30`, closing captions at a fixed offset from
`CONTENT.bottom`, multi-row blocks are positioned with `stackTop()` rather than a hardcoded y, and
the diagrams themselves were enlarged rather than simply moved down — the two-node scene in
`boxes-and-arrows`, for instance, went from 124x74 and 108x88 nodes to 270x160 and 230x180.

**Compositions are verified against rendered frames, not against the source.** An earlier pass
used a harness that rendered each composition through `react-dom/server` and measured the vertical
extent of every element. It reported 91-97% fill on every scene and was wrong, because it measured
the geometry a scene _declares_ rather than the image a viewer gets: element opacity is a function
of the frame, so an element that is invisible at time t still counted toward the extent at time t.
Three scenes were in fact near-empty for several seconds each, and one — `synchronous-chain` in
`reading-a-request-path` — was a heading on an otherwise black frame for its first five seconds.
The harness has been deleted. `pnpm stills <slug> --at ...` renders real frames through Remotion in
one bundle and is the check that matters; where the two disagreed, the image was right every time.

The failure mode is worth naming for other module workers, because it is easy to write by
accident: **gating an element's entrance on its own narration cue leaves its region of the frame
empty until that cue arrives.** A scene has to be composed at every frame, not only at the frames
where everything happens to be visible. Three ways out are used here — put the whole set on screen
within the first second and let the cue move a focus ring around it (`vocabulary`, `hops`,
`resources`); hold a later element in place at reduced emphasis until its cue (`synchronous-chain`);
or draw it as an empty outline that fills in on cue (`second-worst`). Where a scene's two halves
were genuinely separate subjects, the scene was split in two instead (`resources` /
`configured-limit`).

Rendered frames also caught a text collision the harness had passed: in the `gaps` scene two bold
questions set side by side met in the middle of the frame. The width estimator was using one
advance-width factor for all text and under-measures bold. They are stacked now.

## For whoever renders this

~~The MP4s and posters in `apps/web/public/videos/` predate the layout rework described above and
are stale — all three need re-rendering.~~ **Done, and since superseded:** all three are current,
and every video in the course was re-rendered again under `DECISIONS.md` D-030, which changed an
`Arrow` primitive. `registry.generated.ts` is current, but
`spotting-the-bottleneck` now has seven scenes rather than six (`resources` was split), which does
not change its duration or its narration.

Stills used to check the rework are under `.stills/` (gitignored, per D-019).

`go_deeper` links point at lessons later modules will write (`writing-design-docs`,
`request-lifecycle`, `observability`, `single-points-of-failure`, `cascading-failures`). They are
advisory warnings in `pnpm validate` until those exist.

## Flagged for review — all six closed

Claims below were believed correct and phrased conservatively in the lessons, pending confirmation
by someone with domain expertise. **All six have since been checked and closed**; `CONTENT-REVIEW.md`
records the verdict on each. Item 1 is the one that moved: the dashed-arrow convention is now
settled as `DECISIONS.md` D-030 — a dashed line carries no meaning — and the survey behind that
decision also found a real defect in `Arrow`, where a dashed line ignored its `progress` prop and
drew full-length. The text is kept rather than deleted so the reasoning stays auditable.

### 1. "A bare arrow means somebody is waiting" — a convention asserted, not enforced

`boxes-and-arrows` tells the reader that a queue is drawn as its own teal box precisely because
it means the sender does not wait, and that a bare arrow should therefore be read as
synchronous by default. The `Queue` primitive's own doc comment ("a buffer between producers and
consumers") supports the first half. The second half is a reading convention this lesson
introduces; `Arrow` has a `dashed` prop with no documented meaning.

**Correction, and the outcome.** The claim that "no caller anywhere in the repository uses it" was
wrong when written — there are fourteen, across nine compositions, added by the same commit as this
note. The course did *not* adopt "dashed arrow = asynchronous": `DECISIONS.md` D-030 settles that a
dashed line carries no meaning at all, because dashed-for-async fits one of those fourteen sites and
is argued against by name in this very lesson, which justifies the teal queue box on the grounds
that async is "drawn as its own box rather than as a style of line". `Arrow`'s doc comment now says
so. The paragraph flagged here stands as written.

### 2. Edge pink has no shape of its own

The lesson's table says pink is "applied to whichever shape fits" rather than naming a silhouette,
because `edge` is a palette token and a member of `NODE_KINDS` but has no primitive; its only use
in the repository today is as one colour in `ConsistentHashRing`'s node cycle. The video uses a
pink-tinted `Cache` for it (an edge cache / CDN node) and captions it "a colour, not a shape". If
an `Edge` primitive is ever added, both the lesson table and that scene should be revisited.

### 3. Dashed vs solid `Region`, and the word "physically"

`Region` defaults to a dashed outline and its `solid` prop is documented as reading "as a hard
boundary (a datacentre, a tenant)". The lesson glosses that as dashed = a grouping you decided
on, solid = a boundary that physically exists. That is an interpretation of a one-line comment,
and "tenant" appears on both sides of it in the source. Worth a second opinion on the intended
distinction.

### 4. The queueing-delay rule of thumb

`spotting-the-bottleneck` states that average queueing delay is service time multiplied by
`u / (1 - u)`, giving 1x at 50% utilisation, 9x at 90% and 99x at 99%. This is the M/M/1 result
(Wq = ρ/(1-ρ) × service time) and the lesson names its assumptions inline — "random arrivals, one
server" — and immediately says real systems are messier. A reviewer should confirm the framing is
honest enough for a foundations lesson, since multi-server queues (M/M/c) degrade noticeably later
than the single-server curve and the lesson does not mention that.

### 5. Fan-out tail arithmetic

`reading-a-request-path` states that ten parallel calls, each independently slow one time in a
hundred, make the page slow about one time in ten (1 − 0.99^10 ≈ 0.096), and the quiz repeats it.
The arithmetic is exact; the independence assumption is not, and the lesson says so in the
following sentence. This is the familiar "tail at scale" argument (Dean and Barroso, 2013) and
the lesson does not cite it — no sources were reachable from this environment to check the
citation, so it was left out rather than attributed from memory.

### 6. Availability arithmetic

Six synchronous hops at 99.9% each give 0.999^6 ≈ 0.994, quoted in the lesson and video as "about
four hours a month rather than forty minutes" (258.6 vs 43.2 minutes over a 30-day month). The
arithmetic is straightforward; the modelling assumption — that hop failures are independent — is
the same simplification as above and is not stated explicitly in that section.
