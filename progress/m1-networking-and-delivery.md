# m1 — Networking and Delivery

Worker notes. Seven lessons, five widgets. All seven built end to end.

## The spine

Every lesson in this module is about the same quantity: **round trips, and what
is being held open between them.** Each lesson ends on a question rather than a
summary, and the questions stack:

| Lesson                     | The question it ends on                                             |
| -------------------------- | ------------------------------------------------------------------- |
| `dns`                      | Who answers for this name, and how long does the wrong answer last? |
| `tcp-and-tls`              | How many round trips before the first useful byte?                  |
| `http-versions`            | What is actually serial here?                                       |
| `load-balancers`           | What can it see when it decides, and who takes over when it stops?  |
| `cdns`                     | What fraction can the edge answer, and what happens to the rest?    |
| `api-gateways`             | Would every service want this, and could the gateway be replaced?   |
| `websockets-and-streaming` | How often does it change, who sends, what if a client misses some?  |

`dns` establishes TTL as a commitment; `load-balancers` collects on it (DNS
failover is bounded by the TTL you chose); `cdns` collects again (lifetimes and
purging); `websockets-and-streaming` undoes the draining story from
`load-balancers` on purpose, because a held connection has nothing to finish.

## Status

| Lesson                     | Words | Narration        | Scenes | Coverage (median) | Validate |
| -------------------------- | ----- | ---------------- | ------ | ----------------- | -------- |
| `dns`                      | 1,078 | 93.0 s, 15 cues  | 5      | 68%               | pass     |
| `tcp-and-tls`              | 970   | 96.5 s, 15 cues  | 5      | 68%               | pass     |
| `http-versions`            | 905   | 91.0 s, 14 cues  | 5      | 73%               | pass     |
| `load-balancers`           | 1,055 | 89.5 s, 14 cues  | 5      | 60%               | pass     |
| `cdns`                     | 1,100 | 91.0 s, 14 cues  | 6      | 80%               | pass     |
| `api-gateways`             | 1,105 | 91.0 s, 14 cues  | 5      | 90%               | pass     |
| `websockets-and-streaming` | 1,356 | 106.0 s, 16 cues | 7      | 80%               | pass     |

Every lesson's only remaining validate warning is `not rendered` — the
orchestrator renders at the end of the phase, and this worker was told not to
run `pnpm render`.

Thin frames reported by `pnpm coverage` are the closing card in every case
(87 s / 90 s / 93 s, or 84 s–90 s), which is a single question held on a clear
frame and is meant to be sparse. `websockets-and-streaming` reports nothing
thin at all.

Quizzes are 6 questions each (the Definition of Done asks for 5; 6 leaves room
for one to be cut in review). All seven lessons are on the staff track, so all
seven have an exercise with exactly 5 criteria.

## Widgets

All five implemented, replacing the catalog stubs.

| Widget               | Lesson                                    | Notes                                                                                                                                                                        |
| -------------------- | ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `DnsResolver`        | `dns`                                     | Cold/warm toggle, per-hop ms, round-trip total.                                                                                                                              |
| `TcpHandshake`       | `tcp-and-tls`, `websockets-and-streaming` | Five modes (udp/tcp/tls/resumed/quic) and an `initialMode` prop so a composition can fix the mode in `presentation`.                                                         |
| `HttpVersionCompare` | `http-versions`                           | Takes `variant: 'versions' \| 'api-styles'`. m1a's `api-styles` lesson passes `variant="api-styles"` and implements nothing — see D-note below.                              |
| `LoadBalancerRouter` | `load-balancers`                          | Three algorithms plus a fail-an-instance toggle. Requests are deliberately uneven in cost; on equal-cost requests all three algorithms agree and the widget teaches nothing. |
| `CdnMap`             | `cdns`                                    | No CDN / edge hit / edge miss. Arrow length is the latency, so the argument is readable without reading the numbers.                                                         |

## Local decisions

- **The `tcp-and-tls` composition does not drive the `TcpHandshake` widget.**
  Driving a widget's frame from a composition either pops (the widget's clock is
  already past the draw) or leaves a scene assembling itself for several
  seconds, which is the defect D-029 names. The composition has a bespoke
  ladder; the widget is embedded in the MDX, which is what validation and the
  learner both want.
- **`HttpVersionCompare` carries a `variant` prop** rather than being two
  widgets, so that m1a's API-styles lesson reuses it unchanged. Its second mode
  set (`rest-naive` / `rest-expand` / `graphql`) is already written.
- **Glossary ownership deferred to the earlier module in spawn order.**
  `round trip time` was dropped after validate reported a conflicting definition
  in `m0-foundations-of-scale.yaml`; `time to live` was left to m3-caching and
  the `dns` prose changed to `<Term>time to live</Term>, usually written TTL`.
  The fragment header lists every term deliberately not claimed.
- **`api-gateways` declares `RequestLifecycle`** rather than a new widget. The
  appendix assigns it none, and the reverse-proxy section is exactly what that
  existing widget draws. Nothing was reimplemented.
- **Numbers in narration are kept vaguer than numbers on screen.** The
  `http-versions` narration says "many small files" where the waterfall shows
  eight, so a later change to the diagram cannot make the voice wrong.

## Breakages found that were not mine

- `packages/content/lessons/why-cache.mdx` (m3-caching) had an unquoted YAML
  `summary:` containing `": "`, which failed the whole of `pnpm validate` with a
  parse error. Not touched; it was fixed by its own worker during this run.
- `packages/diagram-kit/src/widgets/index.ts` briefly failed to typecheck with
  `TS2308: Module './EvictionSimulator' has already exported a member named
'simulate'` — `AutoscalerSim.tsx` (m0) and `EvictionSimulator.tsx` (m3) both
  exported a top-level `simulate`. Not touched; resolved by another worker. The
  repo typechecks clean now.
- `packages/animations/src/compositions/thinking-in-scale/index.tsx` (m0) has an
  unused `FONT` import and is the only `pnpm lint` error in the repo as this
  module finishes. Left alone — it is another module's file.

## Worth knowing for the next composition in any module

**`Server` and `Client` have an effective minimum height of about 58.** `Server`
draws vent lines at `-h/2 + 30 + i*11` and `Client` a bar at `-h/2 + 45`, both
computed from the passed height rather than clipped to it, so a node shorter
than that spills its own detail across the label underneath — it reads as a
strikethrough through the node's name. This produced a defect in three of my
scenes and in one widget before it was spotted on the frames; it is invisible in
the code. Either use `height >= 58`, or pass no `label` and draw the name
yourself beside the box (`api-gateways` scene 1 does this to fit eight services
in one column).

## Flagged for review

Listed for `CONTENT-REVIEW.md`; all are phrased conservatively in the scripts.

1. **Latency figures are representative, not measured.** Singapore-to-Virginia
   at 230 ms, Lisbon at 95 ms, São Paulo at 130 ms, and the 8–12 ms edge
   figures in `cdns`; 90 ms per round trip in `tcp-and-tls`. The ratios carry
   the argument, and the lessons say so, but no figure is sourced.
2. **`cdns`: "the first user in each city pays the miss."** True for a simple
   pull configuration; many networks have a tiered or shielded topology where a
   regional parent absorbs it. The lesson does not mention tiering at all.
3. **`http-versions`: "six connections per origin" for HTTP/1.1** is the common
   browser default, not a specification requirement.
4. **`load-balancers`: "an instance that has become slow accumulates in-flight
   requests, so it stops being sent new ones."** True for least-connections;
   stated as a property of the algorithm rather than of any particular
   implementation, some of which weight differently.
5. **`websockets-and-streaming`: "tens of kilobytes" per held connection.**
   Order-of-magnitude only; the real figure depends heavily on runtime and
   buffer configuration, and the lesson leans on the aggregate rather than the
   unit.
6. **`api-gateways`: the authentication/authorisation split** is presented as
   the usual resolution. It is a common and defensible position, not a universal
   one — some systems do centralise coarse authorisation at the edge.
7. **`dns`: cache drain order.** The video shows the browser cache releasing a
   stale record last, as the cache furthest from the authority. That is the
   common case, not a guarantee; OS and browser caches respect their own
   policies and some clamp TTLs.

## Verification actually run

- `pnpm scaffold` for all seven slugs — pass.
- `pnpm stills <slug> --at ...` for all seven, frames read with the image
  viewer and defects fixed, re-rendered and re-read. Specific fixes recorded in
  the composition comments where the geometry is load-bearing.
- `pnpm coverage <slug>` for all seven — medians in the table above.
- `pnpm validate --slug <slug>` for all seven — pass, one expected `not
rendered` warning each.
- `pnpm typecheck` — 5 of 5 tasks successful, repo-wide.
- `pnpm lint` — clean for every file in this module.
- `pnpm test` — 4 files, 65 tests, all passing.
- `pnpm gen:compositions` — registry regenerated, 45 compositions.

Not run, by instruction: `pnpm render`, `git commit`, `git push`.
