# Decisions

Every choice made without asking, and why. Append; do not rewrite history.

---

### D-001 — All work happens on one branch, named by the prompt's convention

**The prompt asks for** prefixed branches (`arch/`, `design/`, `feature/`, `fix/`, `chore/`),
one PR per branch, squash-merged into the default branch after `pnpm run ci` passes locally.

**What this environment allows:** the session starts pinned to a generated branch name and
cannot push elsewhere without explicit permission from the user. There is also no `gh` CLI
here; GitHub is reachable only through MCP tools.

**Decision:** with that permission given, the branch is named by the prompt's convention —
`arch/pipeline-and-reference-lesson`, since the bulk of it is repo structure, build tooling,
schemas, migrations and scripts. The prompt's _commit_ vocabulary is kept as well (Conventional
Commits with the same scopes, one commit per unit of work that would have been its own PR), so
the history reads like the intended sequence. `pnpm run ci` gates every push via the Husky
`pre-push` hook — the gate is unchanged, only its packaging is.

**Cost:** one PR instead of the intended six or seven, so there is no per-PR review boundary
within Phases 1 and 2. The Phase 2 review gate is preserved as an explicit stop, which is the
one place the prompt actually depends on that boundary. Phase 3 fan-out uses one branch and one
PR per module as specified, since each module worker gets its own worktree.

---

### D-002 — The default branch is `master`, not `main`

The repository was created with `master`. `scripts/lib/git.ts` resolves the base ref by trying
`origin/master`, `master`, `origin/main`, `main` in order, and honours `COURSE_BASE_REF`, so
`--changed` works either way and nothing has to be renamed.

---

### D-003 — Widget catalog stubs are created in Phase 1, not Phase 3

The prompt sequences the `design/widget-catalog` stub pass immediately before fan-out. Creating
all 41 stubs during the pipeline phase is strictly better: it makes the catalog-to-code
invariant enforceable by `pnpm validate` from the first commit, and it removes a file-creation
race from fan-out entirely. Workers still only _fill in_ the widget their module owns.

---

### D-004 — Video renders at 1280x720, 30fps

720p keeps a 118-lesson full render tractable (the Phase 4 `pnpm render --all` pass is the
binding constraint, not any single lesson) while staying sharp for diagram-heavy content, which
is almost entirely flat vector shapes and large type. Raising it later is one constant in
`packages/animations/src/lib/constants.ts`.

---

### D-005 — System font stack, no bundled webfont

Remotion renders in a headless Chromium with no network. A webfont that fails to load silently
falls back and shifts every caption, which would be invisible until someone watched the video.
A system stack renders identically every time in this container. If a branded font is wanted
later, it must be bundled as a local file and loaded through `@remotion/fonts`, not fetched.

---

### D-006 — Remotion uses the Chromium already in this image

`scripts/render-lesson.ts` points Remotion at `/opt/pw-browsers/chromium-1194/chrome-linux/chrome`
(overridable with `REMOTION_CHROMIUM`) instead of letting it download its own. Renders stay
offline and start immediately. If the binary is missing the script falls back to Remotion's own
resolution rather than failing.

---

### D-007 — Rendered MP4s are build artifacts, but the reference lesson's is committed

Videos are reproducible from source with `pnpm render`, and 118 of them would add hundreds of
megabytes to the repository. They are therefore treated as artifacts. The one exception is the
Phase 2 reference lesson: its MP4 is committed so a reviewer can watch the animation without
running a render. Phase 3 module PRs do not commit theirs.

---

### D-008 — `PROGRESS.md` and the composition registry are generated, not hand-maintained

The prompt names `PROGRESS.md` as a file parallel workers must not edit concurrently. Rather
than coordinate writes to it, both it and `packages/animations/src/compositions/registry.generated.ts`
are derived: `pnpm gen:progress` computes every checkbox from the same Definition-of-Done
evaluator `pnpm validate` uses, and `pnpm gen:compositions` derives the registry from the
compositions directory. `pnpm ci` fails if the registry is stale. Workers write prose notes to
`progress/<module-id>.md`, which the generator folds in.

The consequence worth knowing: a checkbox in `PROGRESS.md` cannot be ticked by hand. A lesson is
complete when the checks pass, and not before.

---

### D-009 — Extensionless relative imports in workspace packages

Workspace packages ship raw TypeScript, consumed by Next's webpack, Remotion's webpack, `tsx`,
and Vitest. Next does not resolve the `./x.js` form that Node's ESM resolver wants, and adding a
`resolve.extensionAlias` override to every bundler is more moving parts than the alternative.
`moduleResolution: "Bundler"` plus extensionless imports works in all four.

---

### D-010 — Auth.js is real but deliberately thin; the database is optional

`lib/auth.ts` uses Auth.js (next-auth v5) with a credentials provider that accepts any
well-formed email and no password, JWT sessions, and no adapter. The `TODO(auth)` block names
exactly what has to change before deployment.

**Amended by D-036.** That provider is now absent from a production build, and a production
build without `AUTH_SECRET` refuses to start, so the thinness is confined to development.

Separately, `getDb()` returns `null` when `DATABASE_URL` is unset and every caller handles that.
The app builds, renders, and passes its smoke test with no Postgres running — which is what lets
`pnpm ci` run anywhere — while `docker compose up -d` turns persistence on.

---

### D-011 — Quizzes are graded on the server

The answer key never reaches the browser: options render without correctness, `submitQuizAction`
grades, and explanations arrive only with the result. This costs a round trip and is worth it.

---

### D-012 — Capstone word budget is 1,000-3,200 words

The Definition of Done gives bounds for `foundations`/`core` (700-1,200) and `depth`/capstones
(1,000-1,800). A capstone that covers requirements, estimation, high-level design, deep dives,
bottlenecks and evolution does not fit in 1,800 words at a useful density, so capstone modules
(`m9-capstones`, `s7-senior-capstones`) get their own bound. Every other lesson uses the
prompt's numbers unchanged.

---

### D-013 — The gate is `pnpm run ci`, not `pnpm ci`

`pnpm ci` is one of pnpm's own built-in commands. With a script also named `ci`,
pnpm runs its built-in, which prints `ERR_PNPM_CI_NOT_IMPLEMENTED` — **and exits
0**. A gate that silently never runs and reports success is worse than no gate,
and this was caught only because the first full run was checked by hand.

The script keeps the name the prompt gives it. Every invocation — the Husky
pre-push hook, `CLAUDE.md`, `README.md` — uses `pnpm run ci`, which is
unambiguous and runs the script.

---

### D-014 — Playwright uses the browser this image already has

`@playwright/test` 1.63 expects Chromium build 1243; this image ships 1194 at
`/opt/pw-browsers/chromium`. Rather than download a second browser on every
environment, `apps/web/playwright.config.ts` sets `executablePath` to that
binary when it exists and otherwise lets Playwright resolve its own, so the
smoke test runs unchanged on a normal development machine.
`PLAYWRIGHT_CHROMIUM_PATH` overrides it.

---

### D-015 — Render throughput, and what it means for Phase 4

A 92.7-second 720p composition renders in about 205 seconds at concurrency 2 on
this 4-core container: roughly 2.2x real time. Extrapolated across 118 lessons
averaging 75 seconds, `pnpm render --all` is on the order of 5-6 hours on
hardware like this.

Two consequences already built into the pipeline. First, `pnpm render --changed`
re-renders everything when `packages/diagram-kit/src/` or
`packages/animations/src/lib/` changes, because shared visual code invalidates
every frame — which is why those files are frozen after Phase 2 and a change to
them is a separate commit landed on its own. Second, the Phase 4 full render
should be run with `REMOTION_CONCURRENCY` raised on a larger machine rather than
treated as an interactive step.

---

### D-016 — The Appendix is expanded to 141 lessons after a curriculum audit

Audited against
[ashishps1/awesome-system-design-resources](https://github.com/ashishps1/awesome-system-design-resources).
The audit found genuine holes: no API design anywhere, no availability
arithmetic, no vertical-versus-horizontal scaling, no Bloom filters, no change
data capture, no failure detection or distributed locking, no disaster recovery,
no framework lesson before the capstones, and seven commonly asked designs with
no home. 23 lessons added across two new modules (`m1a-api-design`,
`m10-more-capstone-designs`).

Done now rather than later on purpose: the Appendix drives scaffolding,
`PROGRESS.md` and widget ownership, so a gap found before fan-out costs one
commit and a gap found after costs a second pass over 141 lessons.

The full reasoning, including what was deliberately left out and why, is in
`CURRICULUM-REVIEW.md`. Phase 3 grows by roughly 20%; no new widgets are needed.

Two supporting changes came with it. `AppendixLesson.covers` records what a
lesson must cover, and `pnpm scaffold` writes it into the MDX as a checklist, so
a fan-out worker inherits the scope rather than inferring it from a title.
And `pnpm validate` now checks the Appendix and `modules.yaml` agree on module
ids and ordering — they are separate files and had no reason to stay in sync.

**Not verified:** the second supplied resource (a Medium article) and the article
bodies behind the reference index (`algomaster.io`) are both blocked by this
environment's egress policy. The audit is against the topic index only.

---

### D-017 — Widgets measure their container and stack when it is narrow

A 16:9 SVG scaled into a phone viewport renders a side panel at roughly five
pixels of type. Every widget in the catalog uses the same frame, so this was one
bug in 41 places, and the smoke test reported it as passing — asserting that an
element exists says nothing about whether a human can read it.

`WidgetFrame` now measures itself and hands the widget a `{ width, compact }`
layout; below 560px a widget stacks its panel beneath its drawing and scales its
type up. The measurement is of the widget's own container, not the viewport, so
a widget in a narrow column on a wide screen behaves correctly too.

The layout is passed as a **function argument**, not read from context. A widget
builds its drawing in its own render, which is outside the frame's provider, so
a hook there would always have seen the default — which is exactly what happened
on the first attempt, and the screenshots caught it.

Presentation mode is never compact: a video frame is 1280 wide.

---

### D-018 — Phone-width checks are their own Playwright project

`apps/web/e2e/mobile.smoke.spec.ts` runs at Pixel 7 size against a separate
`mobile` project, so the checks run once rather than doubling the desktop suite
across 141 lessons. It covers the four things that were actually broken:
navigation exists without the sidebar, widgets switch to compact, the rubric
renders as cards rather than a five-column table, and nothing scrolls sideways.

---

### D-019 — `pnpm shots` screenshots the app, and is part of reviewing a lesson

Looking at the built pages for the first time found four layout bugs in a suite
that was green. That is not a coincidence: assertions check presence, and every
one of these bugs was about legibility. `pnpm shots [<slug>]` captures each page
at desktop and phone width in both themes.

Renders are gitignored under `.shots/`, the same treatment as `.stills/`.

---

### D-020 — Every lesson gets a poster frame

`pnpm render` now also writes `<slug>.jpg`, a still from 40% through the video —
past the title card, inside a content scene. Without it a lesson page is a black
rectangle until the learner presses play. `pnpm validate --require-video` checks
for the poster as well as the MP4, so a lesson cannot pass the gate with one and
not the other.

At about 60 KB each, posters for all 141 lessons are roughly 9 MB. They stay
build artifacts under the same rule as the MP4s (D-007); the reference lesson's
is committed so the page can be reviewed without a render.

---

### D-021 — Scope contracts for all 141 lessons, in one file

Every lesson now carries a list of points it must cover: 675 of them, in
`scripts/lib/scope.ts`. `pnpm scaffold <slug>` writes a lesson's list into its
MDX as a checklist, so a fan-out worker inherits the intended scope instead of
inferring it from a title. With 141 lessons written by different workers, the
title was never going to be enough — "Replication" could reasonably mean four
different lessons.

They live in their own file rather than inline in the Appendix so that file
stays a readable plan (slug, title, widgets) instead of seven hundred lines of
bullets. `pnpm validate` checks both directions: a planned lesson with no
contract fails, and a contract for an unplanned slug fails, so neither a typo
nor an omission can leave a lesson without scope.

They are a floor, not a ceiling. A lesson must cover every point and may cover
more; the checklist is deleted from the MDX once it does.

`consistent-hashing` got one retroactively, derived from what the lesson already
covers, so the reference lesson is held to the same contract as the rest.

---

### D-022 — Fan-out needs the worktrees the brief specified; one checkout does not work

The brief gives each Phase 3 module worker its own git worktree. I collapsed
them into a single checkout, reasoning that the conflict-avoidance already built
(per-slug files, per-module glossary fragments, a generated `PROGRESS.md`) made
worktrees unnecessary. Running the first wave showed that reasoning was
incomplete, in two ways that only appear once workers are actually concurrent.

**The gate is repo-wide.** `pnpm run ci` validates the whole content tree, so one
worker's half-written lesson blocks every push — including of finished,
unrelated work. During this wave a completed scope backfill sat unpushable
because another module's scaffolds were sitting at 107 words against a 700-word
floor. The gate was right to refuse; the problem is that three workers share one
tree for it to judge.

**`registry.generated.ts` has no correct mid-wave value.** It is derived from the
compositions directory, and during a wave that directory holds a mix of finished
and scaffolded work. Committing all of it produces a file importing directories
that are not committed, so the commit does not build. Committing only the
finished subset is "stale" by `registryIsCurrent()`, because the check compares
against the filesystem. There is no third option while the tree is shared, so
the file is deliberately left uncommitted until a wave completes.

Neither problem exists with a worktree per worker: each tree contains only that
module's work, so its gate and its registry are both internally consistent, and
merging is what serialises them. Later waves use
`git worktree add ../course-<module-id> -b feature/<module-id>` as the brief
says. The lesson is narrower than "follow the brief" — it is that the isolation
was doing work I had attributed to the file layout.

---

### D-023 — Browser paths are discovered, not pinned

D-006 and D-014 pinned `/opt/pw-browsers/chromium_headless_shell-1194/...` and
`/opt/pw-browsers/chromium`. When this session's container was rebuilt, the image
shipped build **1243** and renamed both the directory and the binary
(`chrome-linux/headless_shell` → `chrome-headless-shell-linux64/chrome-headless-shell`).
Every render in a fresh container would have failed.

`scripts/lib/chromium.ts` now finds the newest `chromium_headless_shell-*` and
tries each known layout, falling back to letting Remotion resolve its own
browser; `playwright.config.ts` honours `PLAYWRIGHT_BROWSERS_PATH` instead of
assuming `/opt/pw-browsers`. `REMOTION_CHROMIUM` and `PLAYWRIGHT_CHROMIUM_PATH`
still override.

The general lesson, which applies beyond browsers: a path containing a version
number is a time bomb in an environment someone else rebuilds.

---

### D-024 — A fresh container cannot pass the gate without a full re-render

Rendered MP4s are build artifacts (D-007), so only the reference lesson's video
is in git. A rebuilt container therefore has 13 lessons whose video is missing,
and `validate --require-video` fails until every one is re-rendered — about
thirty minutes before any commit, however small, can be pushed.

This is the cost of D-007 and it is still the right trade: 141 committed videos
would be hundreds of megabytes. But it means the gate is not portable, and the
freshness check added for speed cannot help, because the files genuinely are not
there.

If this becomes painful, the fix is to publish rendered videos to object storage
keyed by a hash of the composition and its inputs, and have the gate fetch
rather than re-render. Not built; recorded so the next person does not rediscover
the thirty minutes by surprise.

---

### D-025 — AI infrastructure becomes a module; the drifts become edits

The currency audit found one category-level hole and five smaller drifts. All
three proposed tiers are adopted: 141 → 155 lessons, 22 → 23 modules.

**`m11-ai-infrastructure` (10 lessons)** sits after the capstone modules, because
it assumes storage, caching, queueing and rate limiting are already understood —
every one of its lessons is a variation on something earlier in the course
(an index that is approximate, a cache that hits on similar, a limiter that
counts tokens), and that framing only works if the original is in place.

**No new widgets.** The audit said none were strictly required and that holds:
`llm-serving` reuses `BackpressureSim`, `inference-latency-and-cost` reuses
`LatencyLadder` (an LLM rung on the existing ladder is exactly the point),
`semantic-caching-and-quotas` reuses `CacheStrategyCompare`, `agentic-systems`
reuses `SagaOrchestrator`, `design-llm-gateway` reuses `RateLimiterCompare`.
Each of those is a deliberate echo: the lesson lands better when the same widget
the learner already met behaves differently. Bespoke visuals go in compositions,
which may draw anything from primitives.

Every widget m11 reuses is owned by an earlier module in spawn order, so all of
them exist by the time m11 is built.

**The drifts** became three lessons (`workload-identity`, `supply-chain-security`
in m8; `analytical-storage` in m4) plus `cell-based-architecture` in m6, and two
scope edits: `observability` now names OpenTelemetry, and `rate-limiting` now
covers limiting by cost rather than request count.

**Confidence.** The AI material is the part of this course furthest from settled
practice and closest to its own expiry date. `CURRICULUM-REVIEW.md` records that
the sources were prep sites and vendor blogs rather than primary engineering
writing. The scope contracts were written to favour mechanisms that are unlikely
to move — why approximate search exists, what a KV cache is, why a retry costs
money — over product names and figures, which would be stale within a year.

## D-026 — The chrome stops being the diagram palette

The app drew its surfaces, ink and accent from `--dk-*`, the same tokens the
diagrams use. That is why the interface and the SVGs were the same navy and
cyan, and why the course's strongest asset was invisible: seven colours that
each mean one kind of component had nothing to be distinct _from_.

The app now has its own `--app-*` layer — ink, three surfaces, two hairlines,
and an accent that is also ink. It carries no hue, so the only saturated colour
on a screen is inside a diagram, where it already says something. `--dk-*` is
untouched and still owns the diagram vocabulary, which is what lets this land
without re-rendering 155 videos.

Taken from a design system the owner supplied: Instrument Sans and JetBrains
Mono, six type steps and no others, three surfaces with raised-ness rationed to
one plate per screen, no shadows at all, two radii, and the house rules (no
tracked-out capitals, no eyebrow labels, no middle-dot meta, nothing said twice).

**Two deviations, both deliberate.**

_The ground is white, not the system's `#e7eae5`._ On a white page there is
nothing lighter to lift a plate to, so `#fbfcf9` would read as sunk and the
`#ffffff` recessed tier would vanish into the background. Depth therefore runs
downward here: bare page, framed plate, grey well. The rationing rule is
unchanged — one framed plate per screen. The hairlines were neutralised with it,
since a green-grey rule against white reads as a mistake rather than a choice.

_The seven diagram colours stay._ They mean component types, not the system's
algorithm states, and they are baked into fourteen rendered videos and the
widget catalogue. They are confined to diagrams and to a three-pixel mark
against a module's name in a list — a label on the thing it names, never a wash
across a page. An earlier proposal tinted each lesson's chrome by the concept it
taught; the accent-is-ink rule kills it, correctly, because purple chrome beside
a purple database cylinder double-books the colour.

The system's own dichromacy principle applies to the kept palette: compute green
and cache amber collapse under red-green dichromacy exactly as its swap and
sorted pair does. The second channel already exists and is not a swatch —
compute is a rack unit with vent lines, cache is a box with a bolt.

## D-027 — A widget is composed on arrival, and moves only when asked

`useFrame` started the browser clock at zero, so every widget assembled itself
while the reader was already looking at it. One screenshot caught the hash ring
with its entire stats panel at a third opacity — the frame was correct and the
image was not, which is the same defect the first fan-out wave produced in the
videos.

The clock gained `settledFrame` (where the browser starts) and `restartKey`
(what replays it). A widget now paints finished and animates only in answer to a
click. Remotion is unaffected: a composition passes `staticFrame` and drives the
frame itself, where the entrance is the point.

With that in place the hash ring hands over rather than jumps. For twenty frames
after a change the ring holds its previous colours and the new arcs sweep across
them on a normalised `pathLength`, so you watch the key space change owner
instead of finding that it already has. Arcs that did not change owner sweep
their own colour over itself and stay invisible, which is why no arc is
special-cased. `RequestLifecycle` stopped looping forever and gained a
"Send a request" control.

**Still to do.** The same treatment for the lesson videos — scenes that cut and
elements gated on their own narration cue — is a separate piece of work, and it
invalidates every render.

## D-028 — Scenes cut, and the fix is composition rather than transition

The lesson videos cut between scenes with no transition, which looked like the
obvious thing to improve. Two softer handovers were built and rendered before
this went back to a cut, and the frames settled it.

A cross-dissolve puts two different diagrams on screen at once. In the
reference lesson a formula landed across a server box: consecutive scenes here
are usually unrelated drawings rather than two states of one thing, so
overlapping them is illegible. Clearing one scene before the next arrives
avoids that, but a scene at zero beside a scene at zero is a black frame —
measured on the rendered output it was a quarter-second of near-dark at every
boundary, a blink, and worse than the cut it replaced.

What made boundaries feel abrupt was never the cut. It was arriving at a scene
that had not finished composing itself. A cut between two well-composed scenes
is invisible, which is what a cut should be.

Two things did survive the experiment. One diagram the narration talks through
across several beats now belongs in a single `<Scene>` — a scene boundary
unmounts everything inside it, so splitting one there rebuilds the diagram under
the viewer. In `consistent-hashing` the ring was split across four scenes and
rebuilt on each; one of those beats changed no part of the ring at all, so the
video redrew an identical diagram to swap a caption. And the title card dropped
its tracked-out uppercase eyebrow, which was the design system's first
prohibition sitting in all 155 videos.

## D-029 — `pnpm coverage`, because nothing measured the rendered frame

`pnpm validate` checks narration timing, word counts and link resolution. None
of those can tell you a frame is two-thirds empty, and CLAUDE.md already warned
that reading the coordinates a scene _declares_ cannot either: opacity is driven
by the frame number, so a static reading counts elements the viewer cannot see.

`pnpm coverage` renders real frames on a grid and counts the pixels that are not
background, with the caption band excluded because its text would mask an empty
diagram area. On the fourteen built lessons it found 88 thin frames of 430.
Most are legitimate — the content area under the opening title card, a closing
scene holding one question, a deliberate text beat. The finding is a _run_ of
thin frames mid-lesson, and there were three distinct causes behind the worst of
them, one for each pattern CLAUDE.md names:

- `what-is-a-server` promised "four different problems" and revealed one row per
  cue, so twelve of its twenty-two seconds showed a single row under a heading
  that said four. Now a complete set with the cue moving the emphasis.
- `add-a-cache` built a hundred-cell grid from nothing, opening on two rows in a
  corner under the words "one hundred lookups". Now outlined from the first
  frame and filled in.
- `networks-and-addresses` withheld half its frame for nine seconds of a
  seventeen-second scene — the longest thin stretch in the course. Now held at
  reduced emphasis instead of withheld.

It reports rather than gates: sparse is sometimes right, and a threshold that
failed the build would be wrong about a closing card every time.

**The fix, in one pass.** Every mid-lesson thin frame sat near the start of a
scene, and once the frames were on screen beside each other it was one defect
with eleven instances, not eleven defects. The scenes were _assembling_
themselves on their narration cues instead of being composed at frame 0, so each
opened on a heading over an empty frame and only became the picture the heading
described some seconds later. `watch-it-fall-over` ran a line reading "Everyone
guessed the database" over a single card in a corner with 85% of the frame
empty; `networks-and-addresses` opened a twenty-six-second scene on a heading
alone, which is the defect CLAUDE.md names word for word; `deploy-a-tiny-app`
said "A deploy is five things" and showed none of them for five and a half
seconds of a thirty-one-second scene.

Eleven scenes across seven compositions now draw the complete set from the first
frame and let the cue move the emphasis, which is the first pattern CLAUDE.md
lists. Two reveals were deliberately left sequential, because there the order is
the content and holding it early would give the ending away: the interleaved
read-add-write trace in `processes-and-threads`, and the "identical from where
the client is standing" verdict in `clients-and-requests`. What sits beside each
of them — the memory cell, the four worlds — is now there from the start, so the
region is occupied while the reveal still lands.

Measured on the rebuilt videos, all four runs of three or more consecutive thin
samples are gone, and the medians moved: `what-the-cloud-is` 55% to 83%,
`networks-and-addresses` 55% to 70%, `clients-and-requests` 48% to 65%,
`watch-it-fall-over` 45% to 60%.

**A second defect the measurement found.** Ninety-one elements faded in from
zero starting at frame 0 of their scene. Because scenes cut (D-028) and nothing
fades the outgoing scene out, every one of those boundaries played as a full
frame of content, one black frame, then a 0.4-second fade up — an asymmetric
dip, which is the half-transition D-028 concluded against, built into the
compositions rather than into `Scene`. A sampled frame at a scene boundary
measured 0% reached. They are removed: scenes now cut at full opacity, which is
what D-028 decided and what the compositions were quietly undoing.

Removing them exposed one readout that had been hidden behind an entrance fade:
`watch-it-fall-over` showed `0 /s` before its counter started, which states a
measurement that was never taken. It now shows an em dash until the count runs.
The caption beside it read "capacity that scales with instances is / capacity
limited by something inside one" — two lines stacking into a sentence that says
the opposite of the lesson. It now says what the narration says at that cue.

**Where this stops.** 88 thin frames became 43, and nothing mid-lesson runs for
more than one sample. What is left is two kinds of frame, both of which the
tool is right to report and wrong to call a defect: the closing cards, which
hold one question and are meant to be sparse, and about nine scene openings
whose entrance completes inside a second and a half.

A further 117 sites stagger their contents in over roughly a second — 89
opacity fades and 28 arrows that draw. Stripping those would have cleared the
last singles and taken the motion with them: an arrow drawing in half a second
is how a diagram says which way the request goes. The defect this pass was
chasing was a frame left empty for six to ten seconds while the narration
described it, not an entrance. The measurement grid samples every three
seconds, so a scene that composes within a second and a half can only ever
catch one sample, and that is what these are.

`sharp` was added as a direct dev dependency for it. It was already in the tree
via Next.js, it is the standard Node image library, and the alternative was
hand-rolling a PNG decoder to read back frames the course's own stated
verification method depends on.

## D-030 — a dashed line means nothing, and `progress` now trims one

`Arrow.dashed` was the only undocumented prop on its interface, and fourteen
call sites across nine compositions had each decided for themselves what it
meant: seven a failed or blocked path, two a cache-miss path now rarely taken,
two a read as against a write, two an annotation that is not a network link at
all, and exactly one a genuinely asynchronous handoff. With Phase 3 about to add
141 lessons on top of that, the choice was to settle it or to inherit fourteen
private conventions.

Dashed-for-async is the obvious candidate and is wrong here. It fits one of the
fourteen sites, is contradicted by nine, and the lesson that teaches the visual
vocabulary argues against it by name: `boxes-and-arrows` justifies drawing a
queue as a teal box on the grounds that async is "drawn as its own box rather
than as a style of line", and then says "a bare arrow, by default, means
somebody is waiting". Encoding async in a line style would contradict the
sentence the course uses to explain why it does not.

Dashed-for-failure is the plurality at seven of fourteen, which still leaves
seven sites wrong and a full re-render to make them right — and it does not
survive contact with the cases: a cache-miss path is not a failure, and neither
is a read.

So the rule is that **a dashed line carries no meaning**. It draws the line down
relative to the solid ones around it, and whatever is being said comes from the
label, the colour, or a mark beside it — which is what all fourteen sites were
already doing. Nothing changes and nothing re-renders. `Region` keeps its own
dashed/solid distinction, which is documented and does mean something; a line
style and a boundary style are different vocabularies and there is no collision.

**A real defect fell out of the survey.** `Arrow` set `strokeDasharray` as a
presentation attribute and then overrode it with an inline `style`, which wins
in the cascade, leaving `strokeDashoffset` with nothing to act on. A dashed
arrow therefore ignored `progress` entirely and spanned the full distance
however low it was set; only the arrowhead stopped partway. Four scenes cap
`progress` precisely to show a request that did not arrive — a refused
connection, an unsolicited inbound packet, a process reaching into another's
memory, a payment response that never came — and all four drew a line that
plainly did arrive, with a cross hanging in the middle of it.

The fix is `polylineUpTo(points, t)`: a dash pattern cannot be trimmed with
`strokeDashoffset`, because the offset shifts the pattern along the line rather
than hiding its tail, so a partial dashed line has to come from a shorter path.
This is a change to a diagram-kit primitive, so it invalidates every render and
lands as its own commit.

## D-031 — lesson titles stay Title Case, and the three copies are now checked

Raised as a loose end on the premise that titles are Title Case while the design
system calls for sentence case. Both halves of that premise were wrong, and the
survey is worth recording because the wrong version is the intuitive one.

The corpus is not mixed. All 155 Appendix titles are Title Case; the three that
look like exceptions — "HTTP/1.1 vs 2 vs 3", "CAP and PACELC", "Backups, RPO,
and RTO" — carry only acronyms after the first word and so read identically
under either convention. There is no drift to repair.

And no design system here asks for sentence case on titles. D-026 records the
house rules as supplied: no tracked-out capitals, no eyebrow labels, no
middle-dot meta, nothing said twice. Sentence case is not among them. CLAUDE.md
scopes its own rule to "every label and heading", which the app's labels already
honour — "On this page", "Assumed known", "Go deeper", "Terms used here". A
lesson title is a work's name, not a label.

Converting would also cost more than it returns. The title renders on screen at
60px in every video's opening card, so touching the composition copy marks all
fourteen MP4s stale. The 23 module titles in `modules.yaml` are Title Case too,
and module workers may not edit that file, so converting lessons alone would
print sentence case directly under Title Case in the sidebar. And the rule is
genuinely ambiguous over this corpus — mTLS, B-Trees, Conway's Law, Bloom
Filters, Strangler Fig, Change Data Capture — which would hand 141 independent
workers 141 judgement calls and manufacture exactly the drift the change claims
to prevent. CONTENT-REVIEW.md item 3 already declined to pay a re-render for a
cosmetic text change; this is the same trade, larger.

**The real defect was underneath.** Every title exists in three uncoordinated
copies — the Appendix plans it, the MDX frontmatter declares it, the composition
bakes it into the video's title card — and `validate-content.ts` did not mention
the word `title` anywhere. All three agree today only because one author wrote
them. Renaming a lesson in the Appendix and regenerating would have left the
MDX and the video card on the old name, silently, and the composition copy is
the expensive one to notice late, because fixing it re-renders the video.

`pnpm validate` now compares all three and fails on a mismatch, so the
convention is enforced rather than merely observed. Verified by breaking one
title and watching both errors fire.

## D-032 — a stateful widget in a long scene froze, and the fix is a key at the call site

The frame review of the re-composed Phase 2 videos turned up a defect no check
in this repository could see. In the delivered `consistent-hashing.mp4`, the
62-second ring scene drew the first beat's four nodes for all 62 seconds. At 70s
the headline read "Virtual nodes: many small arcs each" and the sub-head "128
positions per server, so the arcs average out", over a panel reading **"4 nodes,
1 position each"**, a busiest-node figure of 1.94x, the verdict "lopsided — add
virtual nodes", and a four-arc ring. The video spent the back half of its main
scene arguing for a change it never drew.

`ConsistentHashRing` seeds its configuration into state —
`useState(initialNodes)`, `useState(initialReplicas)` — and reads the state, not
the props. In the browser that is right: the buttons drive it. In a video render
React keeps one instance for the whole `<Scene>`, so new props never reach it.

Three things hid it. `pnpm stills` could not see it, because every still is a
fresh mount and therefore always correct. `pnpm coverage` could not see it,
because the frame is completely full — it is the _wrong_ full frame. And
`pnpm validate` does not look at pixels at all. Only a frame pulled out of the
encoded MP4 shows it.

A scan of all 155 compositions found 26 widget mounts, and `ConsistentHashRing`
is the only widget in the library that reads a composition-driven prop
exclusively through state. The other twenty-five either pass literals or use the
convention the rest of the library follows:

```ts
const activePattern = presentation ? pattern : patternState;
```

`ConsistentHashRing` applies that split to `sweepRing` and `handover` and not to
`nodeCount` and `replicas`. That is the whole bug.

The root fix is to give those two the same split. It was not taken, because a
change under `packages/diagram-kit/src/` sets `sharedVisualsChanged()` and
invalidates all 155 renders for a defect with exactly one live instance. The
videos are gitignored apart from this one lesson's, so that re-render would cost
hours of compute and change nothing that is pushed.

So the fix is a remount at the call site — `key={`${beat.nodes}x${beat.replicas}`}`
— which gives the widget fresh seeds on each beat and leaves the other 154
renders alone. The composition already pushes `staticFrame` past the widget's
entrance on every frame, so the remount replays no animation: the two remount
frames, 41s and 66s, are both fully drawn rings.

~~The widget gap stays open.~~ **Closed. The root fix is in, and the reason it was
deferred was wrong when it was written.**

`ConsistentHashRing` now takes the same split as its own sweep —

```ts
const nodeCount = presentation ? initialNodes : nodeCountState;
const replicas = presentation ? initialReplicas : replicasState;
```

— and the `key=` remount is gone from `consistent-hashing`'s call site, because
keeping a workaround that still works would hide the next regression of this
class. All five pieces of the widget's state are bypassed or inert under
`presentation`, so the remount had nothing left to do.

**The deferral was costed wrong.** The paragraph above says a diagram-kit change
"invalidates all 155 renders" and would "cost hours of compute". That was already
false when it was written: `1383396` landed before this entry and gave
`renderIsFresh` the `widgetMtimeFor` path, which resolves a composition's named
imports to the widget files it actually reaches. Only `consistent-hashing`
imports `ConsistentHashRing`. The real bill was **one video and 102 seconds**.
The mistake was reading the `--changed` log line as the true count — it still
printed "shared diagram-kit or animation code changed - rendering every
composition" for this fix, then rendered exactly one. D-041 and the CLAUDE.md
fan-out section now both warn about that line.

**Verified the only way this defect can be verified.** The re-rendered MP4 is
byte-identical to the one the `key=` produced, which is the result that proves
the root fix reproduces the workaround exactly. Frames pulled out of the encoded
file at video-seconds 30, 45 and 70 — the three beats — read "4 nodes, 1 position
each" over four arcs, "5 nodes, 1 position each" over five, and "5 nodes, 128
positions each" over several hundred, with the busiest-node figure, the server
list and the headline agreeing in each. 70s is the frame this entry opened on.

**No regression test, and the reason is worth stating.** A test that could catch
this has to re-render one mounted instance with changed props: a fresh mount
always looks right, which is exactly why `pnpm stills` never saw it. That needs a
DOM — jsdom or happy-dom plus a client renderer — and the test environment is
`node`, with `vitest.config.ts` saying in a comment that Playwright owns anything
that renders. Playwright, though, drives the lesson *pages*, where the widget is
interactive and this bug cannot appear; it is a presentation-mode defect and so
lives only in the video. Adding a DOM test environment is a dependency decision
outside the decided stack, not something to slip into this commit. Until someone
takes it, the frame sweep is the check.

**And the general lesson: a video is not verified until a frame has been pulled
out of the encoded file.** Stills verify composition. Only the MP4 verifies the
render.

---

## D-033 — the focus ring struck through the node's own label, and the ring could not move

`NodeFrame` drew the standard focus ring as a rect inset 7px outside the node box
and put the node's label on a baseline 18px below the box. The ring's bottom
stroke therefore occupied `height/2 + 6` to `height/2 + 8`. Measured in the render
browser with canvas `actualBoundingBoxAscent` against the real `FONT_STACK`, the
tallest ink at `FONT.label` 15px/600 rises 12px above its baseline — so the tops of
"links", "instance", "client" and every digit landed at `height/2 + 6`, inside the
stroke. Rendered frames of `add-a-cache` at 16s, 30s and 77s and of
`spotting-the-bottleneck` at 14s and 78s all show the ring running through the
glyphs it was meant to frame.

The obvious fix is to tighten the ring, because that moves no text. The arithmetic
refuses it: to clear a 12px ascender with any gap at all, the inset would have to
go below the node's own border, so the "ring" would be drawn inside the box. So the
label moved instead, from `height / 2 + 18` to `height / 2 + 24`.

That is the higher-risk option and it is taken with eyes open: it moves every node
label and sublabel in all 155 videos. Fifteen after-frames across five lessons and
six node shapes were rendered and measured pixel row by pixel row against freshly
rendered before-frames, with an automated check for label ink newly landing on
saturated diagram content. No new collision. The tightest gap left anywhere is a
sublabel descender 3px above a card border in `reading-a-request-path` — clear,
with nothing to spare.

Two lessons had hand-rolled their way around this bug. `spotting-the-bottleneck`
carried a local `NodeLabel` helper whose comment said, correctly, that "`Database`'s
focus ring ends ten pixels above the baseline of the label the primitive draws for
itself". With the root cause fixed, both call sites went back to the primitive's own
label and the helper is gone.

**The general lesson: a primitive that two separate lessons quietly worked around
is not a lesson-level quirk. The workaround comment is the bug report.**

---

## D-034 — `Region` shouted, the house rule says it should not, and the labels stay lower case

`Region` rendered every boundary caption through `.toUpperCase()`, so a lesson that
drew "availability zone a" got "AVAILABILITY ZONE A". CLAUDE.md is explicit — sentence
case for every label and heading, no tracked-out capitals — and the primitive had been
breaking that rule in all 24 labelled region mounts across nine lessons.

The `.toUpperCase()` is gone. The 24 literals were left exactly as their authors wrote
them, which means they now render lower case rather than with a capital first letter.
That is deliberate: every frame that draws a labelled region already carries lower-case
annotations beside it — "copies of the database", "arrives unprompted", "a different
city, a different grid" — and node labels are `label="client"`, `label="gateway"`. A
capitalised boundary caption would have been the one shouted word in its own frame.
"Sentence case" in the house rules is the instruction not to track out capitals, not a
requirement to capitalise a two-word annotation.

`multi-region-payments` had hand-drawn its boundary as a plain `rect` plus a `Label`
precisely to keep its caption in sentence case; it now uses the real primitive, and
takes the dashed default, because which state moves together in a failover is a
grouping the design chose (D-030).

Six other local workarounds survive, and they are being kept. Each draws its caption at
14-16px where `Region`'s own corner caption is 12px — "Trust boundary" in
`authn-vs-authz`, "Key management service" in `secrets-and-keys`, the shard names in
`sharding`. Those are the subject of their scenes, not an annotation on them, so
collapsing them onto `label=` would shrink six lessons' captions to make a diff
smaller. Their comments, which all claimed `Region` uppercases its label, were rewritten
to say what is actually true.

---

## D-035 — `RequestLifecycle` called the database the largest hop, and its own bars said otherwise

The widget draws a request hop by hop — DNS 20ms, TCP + TLS 60ms, load balancer 2ms,
application 8ms, cache 1ms, database 30ms — and then printed "the database is the largest
single hop". It is not. TCP + TLS is twice it, and DNS is close behind. A learner reading
the bars could see the widget pointing at the third-largest one and calling it the
biggest. The doc comment repeated the error, and `clients-and-requests` repeated it in
prose: "Removing a single hop removes the largest bar on the chart."

The honest framing turned out to be the more interesting one, and it is now two lines on
a miss: getting connected costs 80 of the 121ms and no cache can remove any of it; the
database is 30 of the remaining 41ms and is the one large hop a cache _can_ remove. The
cache-hit line is unchanged, with a second line saying what the cache does not touch.

Of the five lessons that embed the widget, only `clients-and-requests` had to change.
`reading-a-request-path` was already correct and became the model for the new framing —
it had been saying "the largest bar is not the database" beside a widget insisting it was.

**The general lesson: when a widget computes its own numbers, its captions are claims
about those numbers and go stale silently. Nothing in the gate compares a sentence to
the arithmetic beside it.**

---

## D-036 — the dev sign-in cannot reach production, and the exercise rubric now does something

Two deferred items in `apps/web`, taken together because both were promises the code did
not keep.

**Auth.** `lib/auth.ts` accepted any well-formed email with no password and fell back to a
secret committed to this repository. It documented itself as dev-only, but nothing
enforced that: a production build ran exactly as development did. The policy now lives in
`lib/auth-policy.ts`, deliberately free of `next-auth` and of anything that reaches the
database so it can be imported and tested directly. In production an unset `AUTH_SECRET`
throws at module load, naming what to set; the dev credentials provider is simply absent
from the provider list, with no env var that can switch it back on, and `/signin` renders
a notice instead of a form that would post nowhere. `pnpm smoke` generates a throwaway
secret for its production build, because that build now genuinely requires one. This
supersedes the second paragraph of D-010.

**Grading.** `submitExerciseAction` stored every staff-track submission with
`rubricScores: null` and told the learner "rubric grading is not wired up yet", while the
five-criterion rubric sat on screen above the box, parsed and validated and unused. Model
grading is still the eventual intent and is still not possible here. Rather than fake it,
the learner now scores their own answer against each criterion on the 0-3 scale after
submitting. The scores are validated server-side against that lesson's own criterion names
— a wrong name, a 4, a 2.5 or a missing criterion is rejected — and written to the
existing `rubricScores` column, with the total out of 15 shown and labelled as
self-assessment rather than grading. At staff level, judging your own design against a
rubric is part of the skill. The `TODO(grading)` and its criterion-to-0-3 interface are
untouched, so the model grader still drops in without touching anything else.

A related loose end closed with it: the mobile smoke test that checks the rubric renders
as cards rather than a cramped table selected `lessons[0]`, which is a foundations lesson,
so it had skipped every run since it was written. It now picks a staff-track lesson and
runs.

## D-037 — the caption band blinked at every cue change, and adjacent cues now cut

`Captions.tsx` faded the band in and out at both ends of every cue:

```ts
const opacity = Math.min(1, (frame - start) / fadeFrames, (end - frame) / fadeFrames);
```

At `frame === start` the first term is exactly 0. Every cue therefore opened on one fully
blank frame, and because the ramp is five frames wide at each end, the band dipped through
zero for about ten frames around each boundary.

That would be a small blemish if cues were separated by silence. They are not: a sweep of
all 155 narration files found 2,423 cues and **2,268 cue-to-cue boundaries, every single
one of them back to back**, with no gap anywhere in the course. So the blink fired 12 to 18
times per video, in all 155 videos — the caption vanishing and returning under a diagram
that had not changed.

The fix is not a shorter fade. A fade at an internal boundary is the wrong effect
altogether: nothing is arriving or leaving, one line of text is replacing another over a
diagram that is still being drawn. The band now fades only where it genuinely empties — in
at the first cue after the lead-in, out at the last cue into the tail, and either side of a
gap if a narration ever leaves one — and **cuts between adjacent cues**. That is D-028's
finding applied to text: a cut between two composed states reads as nothing at all, and a
dissolve hand-rolled over the join reads worse than the join.

Two smaller things came with it. The fade-out ramp is written against `end - 1` rather than
`end`, because `end` is exclusive, so the last cue of a video used to pop from a fifth of
full opacity to an empty band instead of reaching zero on screen. And the opacity is now a
pure exported function, `captionOpacity` in `lib/narration.ts`, rather than three lines
inside the component.

**The general lesson: this defect was invisible to everything the project checks.**
`pnpm validate` checks cue ordering and timing, and the cues were correctly ordered and
timed. `pnpm coverage` samples the content area, which excludes the caption band. A still
at any round second lands on a frame where the band is full. It was visible only at exactly
the frame a cue began. So `captionOpacity` is pinned by `narration.test.ts`, and pinned
twice: on fixtures, and as a property of the real corpus — every back-to-back boundary in
all 155 narration files is asserted to render at full opacity, so a lesson added later that
reintroduces the blink fails the gate rather than shipping.

## D-038 — when a lesson and its widget disagree, the one that can be derived wins

The corpus audit turned up dozens of cases where a lesson's prose, its narration, its
on-screen text and the widget embedded beside it gave different numbers for the same thing.
Somebody has to decide which is authoritative, and "the widget, because it is code" is the
wrong rule — it is only right when the widget actually computes the figure.

The rule used, in order:

1. **A figure a function produces is authoritative.** `consistent-hashing` quoted 19.4% for
   a one-position ring where `hash-ring.ts` gives 28.4%; the lesson changed. `cost-modelling`
   said a 4 KB response makes the bill a compute bill where `costModel()` makes it 95%
   storage; the caption changed. Run the function before deciding.
2. **Hand-written widget data is not evidence.** `IncidentReplay`'s retry-storm series peaks
   at 4,350 attempts a second, which nothing computes — and which 900 originals under the
   lesson's own two-retry policy cannot reach, the ceiling being 2,700. The widget changed,
   not the lesson, because the lesson's figure is derivable and the widget's is a literal
   somebody typed.
3. **Where neither is derivable, the lesson wins and the widget follows**, because the script
   is where the reasoning is written down and the widget is an illustration of it. That is
   how `incident-to-redesign` went from ninety per cent to seventy in two on-screen strings
   rather than the other way.

The corollary is the expensive one: **a figure a lesson quotes should be pinned by a test.**
Every `remapFraction` case in `hash-ring.test.ts` built its rings with 200 replicas, so the
single figure `consistent-hashing` states outright was the only number in the lesson nothing
asserted — and it was the number that was wrong. The test now asserts 28.4% against modulo's
80.1% directly.

Module workers may not edit `packages/diagram-kit/**`, so the appliers reported widget
changes rather than making them and those landed in their own commit ahead of the content,
per the rule at the top of this file about shared visuals invalidating renders.

## D-039 — `sublabel` stays 17px under the label, tight and measured rather than moved

The 875-frame legibility sweep raised a question it could not answer: in `circuit-breakers` at
five seconds, three node labels sit directly above their sublabels, and the descenders of the
label look like they touch the ascenders of the line beneath. `node-base.tsx` draws a sublabel
at `textDy + 17` with `FONT.sublabel` 12 against `FONT.label` 15, so if that gap is wrong it is
wrong in all 37 compositions that pass a `sublabel`, and the fix is one line.

It was measured before it was changed. Profiling the ink rows of that frame put white label
glyphs at rows 191-203 and red sublabel glyphs at rows 202-216 — a two-row interleave, and the
interleave is a descender stem crossing distant ascender stems rather than one string sitting on
another. Both strings read cleanly at 400%. None of the sweep's second readers flagged it, which
is the right call against the standard they were given.

So the offset stays. The reasoning is worth recording because the measurement cut both ways:
17px is genuinely tight and a future lesson with a long descender over a tall ascender could
lose a glyph to it. What settles it is cost, not comfort — `node-base.tsx` is a diagram-kit
primitive, so a one-line change there is a separate commit that invalidates all 155 renders and
costs a four-hour re-render pass. Tight-but-readable does not buy that. If a composition ever
does collide there, the fix is `labelDy` on that node, which the primitive already accepts.

The general rule this is an instance of: **measure the image before changing a primitive.** The
first report of this defect, written from the frame but without profiling it, called it three
labels with subtitles on their descenders and a single root cause in the primitive. It was
neither. The actual defect in that frame is the summary panel guillotining "requests waiting for
a thread", which is local to the composition and was fixed there.

## D-040 — 44 nearly-empty frames are one closing card, and the convention stays

The sweep's single largest finding class was `frame-nearly-empty`: 44 confirmed, across 44
different lessons, which read as the worst systemic defect in the course until the frames were
grouped. Every one of the 44 is the _last_ sampled frame of its lesson. Each lesson ends on a
sparse statement card — a short line of text on a mostly empty field, held under the closing
narration — and the sweep sampled every other cue, so it caught that card once per lesson and
never caught it anywhere else.

That is one deliberate device reported 44 times, not 44 bugs, and the device earns its place:
the frame before it is a full diagram, and the course's own rule is that a scene must be
composed at every frame. A closing card is the one place where blank space is the composition —
the viewer is being left with a sentence, not asked to read a diagram. Rewriting 44 endings to
raise their pixel coverage would be following a metric off a cliff.

Two consequences to live with:

- `pnpm coverage --all` reports per-frame coverage against `THIN = 0.35` and flags these cards.
  Measured on the finished course, it warns on **111 of the 155 lessons, 269 thin frames in
  total, and every one of the 269 falls inside the last 8 seconds of its video** — not one
  mid-scene frame in any lesson. That is expected output, not a regression. Judge a coverage
  report by whether a _mid-scene_ frame is thin; across 155 compositions and roughly 4,900
  sampled stills, none is.
- A reader given "more than two thirds blank" as a defect will report a closing card every time.
  Any future sweep of this kind should exclude each lesson's last cue from the empty-frame check
  and keep it for the collision checks, otherwise the real findings drown in it.

The sweep's other 108 confirmed findings were collisions, and those were real: 42 distinct
defects across 26 lessons, 13 of them blocking. Sorting the one convention out of the pile is
what made the other number usable.

**Two of this entry's own numbers were wrong.** It was written between the two waves of the
sweep and before the digest bug in `CONTENT-REVIEW.md` was found, and both errors are corrected
here rather than edited away above.

- "the sweep's other 108 confirmed findings were collisions" conflates two figures. 108 was the
  first wave's confirmed *total* before the digest was corrected; the real total is 103, of
  which 44 were this closing card and 59 were collisions.
- Across both waves: 218 claims, 72 refuted, 146 confirmed — 57 closing cards and 89 collision
  findings, resolving to 72 distinct defects across 41 lessons, 17 of them blocking.

The closing card was the last sampled frame of its lesson in all 57 cases, in the two waves
independently, and its count grew in step with the videos sampled rather than clustering
anywhere. That proportionality is the evidence that it is a convention and not a defect.

## D-041 — a widget is not a primitive, and the ban on editing diagram-kit was too wide

The brief given to every fix agent in the legibility sweep said: never touch
`packages/diagram-kit/`. That is the rule from the top of this file, and for primitives and
theme tokens it is right — they are drawn by all 155 compositions, so changing one invalidates
every render and has to be its own commit landed first.

Applied to **widgets** it is wrong, and four of the forty-one agents proved it. Each hit a
defect whose root cause was inside a shared widget rather than inside the lesson, found no prop
or wrapper that moved the offending text, and did the only thing the rule left open:

- `change-data-capture` and `quorums` drew an overlay on top of the widget from the composition,
  in the widget's own coordinate space, clearing a band and repainting the strings verbatim.
- `retry-storm-postmortem` did the same over the incident playhead.
- `clocks-and-ordering` went further and stopped compositing the widget at all, redrawing the
  whole space-time diagram locally — 239 lines to fix one overlapping label.

Every one of those works, in the video. Every one of them also ships the bug, because the same
widget renders interactively on the lesson page, where no overlay drawn by a Remotion
composition reaches it. Two of the four authors said so in their own notes. An overlay keyed to
a widget's internal coordinates is also silently wrong the moment the widget's geometry moves —
nothing fails, the repaint just lands somewhere else.

All four were reverted and fixed at source instead: 44 lines across four widget files, against
roughly 390 lines of workaround. `VectorClocks` had a note anchored inside the stamp it sat
beside; `QuorumCalculator` sized a band from its replicas and not from its label; `OutboxPattern`
put the verdict on the stat values' own baseline, and routed an arrow whose midpoint label landed
on the subtitle; `IncidentReplay` drew the playhead after the phase ribbon, so the line crossed
whichever label it was parked inside.

**The rule, corrected.** Primitives (`primitives/`, `theme/`, `anim/`, `lib/`, `index.ts`) stay
off limits to lesson work and change only in their own commit. Widgets (`widgets/`) are fixable
where the defect is theirs — and a defect that reproduces on the lesson page is theirs by
definition. Prefer the widget fix: it is almost always smaller, and it is the only one that
reaches both renderings.

The render pipeline already drew this exact line and was ahead of the brief. `renderIsFresh`
takes `diagramKitCoreMtime()`, which deliberately excludes `widgets/` — the comment there says
so — and separately `widgetMtimeFor(slug)`, which parses the composition's named imports and
resolves them to the widget files it actually reaches. So editing four widgets re-rendered 44
compositions, not 155. (`sharedVisualsChanged()` in `scripts/lib/git.ts` is coarser and widens
`--changed` to every composition on any diagram-kit edit, but the per-slug freshness filter in
the render loop narrows it again, so the cost is a misleading log line and not an actual
four-hour re-render.)

## D-042 — the tree is left unformatted, because formatting it buys a two-hour no-op

`pnpm format:check` fails on 205 files: 103 under `packages/animations/src/compositions`
(spanning 73 composition directories), 5 diagram-kit widgets, most of the quiz JSON, 8 progress
notes, 2 scripts and one test file. Prettier is configured in `packages/config` and both
`format` and `format:check` exist, but `format:check` is deliberately not a stage of the gate —
`scripts/ci.ts` lists what is, and this is not on it.

Leaving 205 files unformatted looks like neglect, so the reason belongs on the record. Prettier
rewrites a composition's source file, and `renderIsFresh` in `scripts/render-lesson.ts` decides
staleness by comparing the video's mtime against the newest mtime in that composition's
directory. A whitespace-only commit therefore marks **73 compositions stale** and makes the next
`pnpm render --changed` — which the gate runs — re-render all of them, about two hours at the
measured ~100 seconds a video. (Only one of the five dirty widgets is imported by any
composition, `monolith-vs-microservices`, and it is already inside the 73, so the widgets add
nothing to the bill. `widgetMtimeFor` is what keeps that honest; see D-041.)

That re-render cannot change a single frame, and this is measured rather than assumed.
`kafka-internals` was reformatted — one `<Label>` collapsed from seven lines to one, with
identical props and children — then re-rendered with `--force`. The MP4 came back as
`2aed94fa83a7480c20bb90fd1d5b806110589184e7fb09addc3643f01ef2fbed`: byte for byte the file that
was already there. Remotion's output is a function of the compiled render tree, and Prettier
does not touch it. The source was then reverted and that one composition re-rendered, so the
tree is clean and all 155 videos are current.

So the trade is two hours of compute that provably reproduces the same 155 files, against a
`format:check` that stays red. That was not worth spending inside Phase 4, whose scope is the
full render, the content review and the README. Anyone who does want the tree formatted should
land it as its own commit and simply pay the re-render — and should **not** dodge it by touching
the MP4 mtimes, which is only honest while nobody slips a real change into the same pass, and
nothing enforces that.

## D-043 — Cloudflare Workers can host this, and the obstacle is ours rather than theirs

The question was whether the published site could run on Cloudflare. It can, on the Workers Paid
plan, for roughly $5–20 a month with the videos costing nothing. Nothing has been migrated; this
entry records the assessment so the next person does not repeat it, and so the parts that are
genuinely untested are named as untested.

**The expected blocker is not a blocker.** `packages/content/src/loader.ts` reads 477 files with
`node:fs` at request time, and the obvious assumption is that Workers, having no filesystem, rule
that out. They no longer do: Workers ship a read-only virtual filesystem at `/bundle`, default-on
with `nodejs_compat` from compatibility date 2025-09-01. This was checked rather than read about —
all 477 content files were copied into a Wrangler project and run on workerd, where
`readFileSync('/bundle/content/lessons/consistent-hashing.mdx')` returned the real 7,282-byte
lesson and `readdirSync` returned 155 entries, synchronously, which is what every call site in
`loader.ts` needs. Worker size is 64 MiB uncompressed and the content tree is 3.01 MB across 477
files (993 KB gzipped), so it fits with room to spare.

One trap sits in our own code if that route is ever taken. `packages/content/src/paths.ts` derives
`CONTENT_ROOT` from `import.meta.url`, which inside a bundle resolves to `file:///bundle/index.js`,
making the root `/` and `LESSONS_DIR` `/lessons`. Because `lessonFiles()` returns `[]` when that
directory is missing, the site would render **zero lessons silently** rather than failing.

**The real blocker is `new Function`.** `next-mdx-remote/rsc` evaluates compiled MDX with the
Function constructor, which Workers forbid. `allow_eval_during_startup` has been default-on since
2025-06-01, so compiling at module scope looks like an escape hatch — but 155 lessons at a measured
median 9.9 ms of compile each is about 1.5 seconds against a 1-second startup budget, and a lazy
per-request compile still runs inside the handler, where the ban applies. Compiling MDX at build
time is therefore mandatory, not an optimisation. It also deletes ~517 KB of compiler from the
bundle, removes the dominant per-request cost, and makes most of the `/bundle` filesystem work
unnecessary — which is why that work is described above and not recommended.

**What actually forces all of this is one line of ours.** `getTrack()` in `apps/web/lib/learner.ts`
calls `cookies()`, and that defeats `generateStaticParams`: a production build writes zero
prerendered `.html` files and registers zero lesson routes in `prerender-manifest.json`, despite
the `●` SSG badge in the build summary. The same URL then returns 116 KB of HTML for
`course_track=foundations` and 301 KB for `staff`. Everything else follows from that — the
per-request MDX compile, the per-request content reads, 60–90 ms of server work per lesson
(measured warm against `next start`; median 74 ms over 20 repeats), and the Workers Paid
requirement, since the free plan allows 10 ms of CPU per request. Prerendering one variant per
track and selecting at the edge would make lesson HTML a static asset, which Cloudflare serves free
and unlimited, and reduce the Worker to auth and the two server actions.

**The shape of the migration, if it is ever done:** compile MDX at build time; use the OpenNext
adapter, not vinext, bumping `next` from 15.5.25 to ≥ 15.5.31 to clear OpenNext's peer floor;
memoise `loadGlossary()`, which re-parses 24 YAML fragments per request at ~15 ms, over the entire
free-plan budget by itself; move the 281 MB of video to R2 behind a custom domain on a hostname
distinct from the app's, since a Worker route on the same hostname takes precedence; and either
ship with no database — every `getDb()` caller already handles null, sign-in still works on JWT
sessions, and track and theme ride on cookies — or swap `postgres` for `pg` behind Hyperdrive with
query caching disabled, because Cloudflare's current documentation states that drizzle paired with
postgres-js over Hyperdrive is not supported, and because Hyperdrive does not invalidate cached
reads on write, which this app does on every progress ping.

vinext is Cloudflare's recommended path for Next.js generally and the wrong one here: its own
checker marks `next-auth` unsupported and proposes a rewrite to better-auth, its compatibility
dashboard has no Next.js 15 matrix, and its React peer floor is above our pinned 19.3.0.

**Costs.** R2 is $0: 0.29 GB against a 10 GB-month free tier, with egress free and Range requests
answered as 206, which `<video>` depends on. Workers Paid is $5 a month minimum, about $5.80 at a
million lesson views and $18.40 at ten million. Cloudflare Stream would be about $169 a month at
that volume for features that 90-second silent screencasts with burned-in captions do not use.

**Two problems Cloudflare cannot solve, and neither can configuration.** `pnpm render` drives
headless Chromium through Remotion for about 4.5 hours and emits 281 MB; Workers Builds has no
browser and no home for that payload, so any deploy is two-phase — render and push media from a
machine with Chromium, then build and deploy the Worker. And `pnpm run ci`, the only gate, needs
Chromium in three of its eight stages, while this project forbids adding remote CI; connecting the
repository to Workers Builds would be exactly that. The gate is also blind to the thing that would
ship: `pnpm smoke` exercises `next start`, never `.open-next/worker.js`, so none of the failures
above — the `new Function` ban, the `CONTENT_ROOT` collapse, a missing binding — would turn it red.
A migration needs a `wrangler dev` stage running the same Playwright spec, or the claim that the
local gate is the only gate stops being true of the artifact that actually serves users.

**What is not verified.** Nobody ran `npx @opennextjs/cloudflare build` against this workspace.
`outputFileTracingRoot` is unset, three workspace packages ship raw TypeScript through
`transpilePackages`, and OpenNext's `copyTracedFiles` has to walk pnpm's symlinked store. That is
the most likely place a migration breaks first and it is cheap to find out, so it should be the
first step rather than a late surprise. The `/bundle` result above was also proven on a hand-built
Wrangler project, not through the OpenNext pipeline that the same assessment recommends.
