# s3 — Failure Analysis

Five lessons, one widget (`IncidentReplay`, new). Worker notes: judgement calls
made rather than asked about, and things worth a second opinion in Phase 4.

## Lessons

| Slug | Title | Layer | Widget |
| --- | --- | --- | --- |
| `cascading-failures` | Cascading Failures | depth | `IncidentReplay` |
| `retry-storm-postmortem` | Anatomy of a Retry Storm | depth | `IncidentReplay`, `RetryStorm` (m6's) |
| `thundering-herd-postmortem` | Anatomy of a Thundering Herd | depth | `IncidentReplay` |
| `config-change-outages` | When Config Changes Take Down Production | depth | `IncidentReplay` |
| `writing-postmortems` | Writing Blameless Postmortems | depth | — |

All five are `layer: depth`, `tracks: [staff]`, so the word bound is 1,000–1,800
(`s3-failure-analysis` is not in `CAPSTONE_MODULES`, which was worth checking
before writing rather than after).

## `IncidentReplay`

The module's one new widget, and it is used by four of the five lessons here
and embedded again by s7, so it was built to be reusable rather than welded to
one incident.

**Prop surface.** `scenario` takes either a built-in id — `'retry-storm'`,
`'thundering-herd'`, `'cascade'`, `'config-change'` — or a whole
`IncidentScenario` object, so a later lesson can pass its own incident without
touching this file. `atMinute` pins the playhead, which is how a composition
drives it per beat; `sweepFrames` sets the browser sweep. `presentation` and
`staticFrame` come from `StaticFrameProps` as usual.

**Every series is drawn twice.** The whole window at 30% opacity, then the
portion up to the playhead at full. This is the fix for the "a widget inside a
video plays as an assembling frame" problem: at any pinned minute the plot is
already full of shape, and the trimmed overlay is what the narration is talking
about. It also makes the shape of the incident legible from the first frame in
the browser, which turned out to be the better reading experience as well.

**The readout always shows the latest event at or before the playhead**, so the
words and the drawing cannot disagree — including at minute 0, where it shows
the setup rather than nothing.

## Judgement calls

**The three postmortem lessons link rather than re-teach.**
`retry-storm-postmortem` links to m6's `retries-and-timeouts`,
`thundering-herd-postmortem` to m3's `cache-stampedes`, `cascading-failures` to
m6's `circuit-breakers`. Each covers the incident narrative, the detection
signature and what the event reveals, and leaves the mechanism to the lesson
that owns it. The risk is that a learner arriving directly at one of these gets
less mechanism than they need; the prerequisites panel is what carries that.

**`synchronisation` was renamed `synchronised cohort`** in the glossary before
it was ever committed, because s7 was building concurrently and a term that
generic is likely to be claimed by two fragments at once. The narrower name is
also more accurate: what matters is the set of clients, not the property.

**`feature flag` is claimed here**, in `config-change-outages`. It is a config
concept before it is anything else and no other fragment had it, but it is a
term other modules might reasonably have wanted.

**Terms referenced but not redefined.** `bulkhead`, `load shedding`,
`connection pool`, `retry storm`, `retry budget`, `jitter`, `thundering herd`,
`cache stampede`, `request coalescing`, `blast radius` and `time to live` are
declared in the relevant lessons' `glossary_terms` so `<Term>` resolves, while
remaining defined in the module that owns them. The fragment header lists these
explicitly so the next worker does not have to re-derive it.

**Scene 4 of `cascading-failures` and scene 3 of the two herd/config lessons
embed the widget rather than redrawing its graphs.** The alternative was a
hand-built plot per composition. Embedding means the video and the interactive
widget show the same incident with the same numbers, which is worth more than
the per-scene control that was given up.

## Defects found by rendering, not by reading coordinates

Recorded because all of them passed `pnpm validate`:

- The `Server` primitive draws its own label at `y + height/2 + 18`, and its
  internal rack lines run through anything placed at the box centre. Two
  compositions had a label struck through by them before stills were viewed.
  Use the primitive's `label` prop, or move text out of the box entirely.
- `heldEmphasis` will happily hold a claim that is not yet true. In
  `cascading-failures` a dependency's latency readout showed its *post-failure*
  value at 40% opacity from frame 0. Fixed by holding the truthful value and
  switching the string on the beat: region occupied, claim never false.
- A reference line's label sits on its own line when the reference is near the
  top of the plot. `IncidentReplay` now puts the label below the line above
  0.78 of the plot height and above it otherwise.
- Phase-band labels overflowed narrow bands. The guard is now a width estimate
  (`textWidth`) rather than a fixed pixel threshold, and the scenario phase
  names were shortened.

## Flagged for review

- **The incident numbers are illustrative, not measured.** Every figure in the
  four scenarios — 1,200 requests a second of capacity, 8,400 arriving, 94%
  cache hit rate, 600 hosts, 2,000 connection buffers — was chosen to make the
  arithmetic in the lesson text work out exactly, and the lessons present them
  as one company's incident rather than as typical. They are internally
  consistent and the stated ratios follow, but nothing here is drawn from a
  real postmortem.
- **"Most postmortem actions are never closed"** is stated in
  `writing-postmortems` and drawn as 4 of 20 in the composition. The claim is
  widely reported and matches practitioner accounts, but the specific ratio is
  illustrative. The lesson text says "most" rather than a number; only the
  video shows 4 of 20, and that figure should be softened or sourced if the
  course ever cites it.
- **`thundering-herd-postmortem` claims a herd "usually decays"** within ten to
  twenty minutes. True of push-driven and expiry-driven herds; less reliable
  for restart-driven ones, where the arrival rate can stay elevated until the
  caches refill. The lesson marks it as the weakest of the four signals, but a
  reviewer may want it qualified further.
- **`config-change-outages` prerequisites are `cascading-failures` and
  `observability`.** The natural prerequisite would be a lesson on deploys and
  rollbacks specifically, which the appendix does not have. `observability` was
  chosen because the "nobody suspected configuration for seven minutes" section
  depends on knowing what a deploy log is for.
