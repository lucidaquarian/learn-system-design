# m7-scaling-compute — worker notes

Seven lessons, one widget. All seven have a script, narration, composition, quiz
and exercise (every lesson in this module is on the staff track).

| Lesson                    | Words | Video   | Widget              | Coverage median |
| ------------------------- | ----- | ------- | ------------------- | --------------- |
| stateless-services        | 1,107 | 98.7 s  | —                   | 85%             |
| autoscaling               | 1,110 | 98.7 s  | AutoscalerSim (m0)  | 88%             |
| monolith-vs-microservices | 1,092 | 99.0 s  | MonolithVsServices  | 93%             |
| service-mesh              | 1,092 | 100.2 s | —                   | 85%             |
| serverless                | 1,017 | 103.7 s | —                   | 85%             |
| multi-region              | 1,182 | 112.2 s | MultiRegionFailover (m6, embedded in the MDX) | 90% |
| data-locality             | 1,501 | 117.8 s | —                   | 90%             |

`pnpm coverage` reports nothing thin in any of the seven.

## The widget this module owns

**MonolithVsServices** — three architectures (one module, enforced modules,
separate services) against a fixed question: what one user request that touches
four capabilities costs under each. Seven rows: deploy units, calls on the
request path, latency added at the tail, components that must be up, how a
module reaches another's data, whether one capability can be scaled alone, and
what happens when one fails.

The arithmetic is exported as pure functions (`downtimeMinutes`,
`tailMilliseconds`) from the same constants the drawing uses, so the panel and
the diagram cannot disagree.

**The availability figures are a deliberately pessimistic bound** and the
widget's caption says so: independent failures, in series, with no timeout, no
fallback and no cache. 0.9995^2 is about 43 minutes a month and 0.9995^8 is
about 172. The point of the number is that it moves with the component count,
not that any real system runs at it — building the timeouts and fallbacks that
climb back above it is most of the work a split creates, which the lesson says
in prose.

`AutoscalerSim` (m0) is reused in `autoscaling` in presentation mode, with the
warm-up figure switched across beats. `MultiRegionFailover` (m6) is embedded in
`multi-region.mdx` as the appendix declares. See "Flagged for review" for why
the `multi-region` composition does not also use it.

## Findings that affect other modules

**`Server` has a minimum usable height of about 62.** The primitive draws its
vent lines at fixed offsets from the top (`-h/2 + 30, +41, +52`), so below
roughly 62 they fall outside the box and render as stray coloured lines under
it. Found twice, at 62x36 and 82x44. Worked around by raising both to height 62
and re-flowing the surrounding geometry, with a comment at each site; the
primitive itself is frozen and was not touched.

**`Region` takes a top-left corner, not a centre**, unlike every node
primitive. The prop comment says so; it is still the easiest mistake in the kit
to make, and it is invisible in a type check. Four scenes here were drawn wrong
before the first render caught it.

**`Region` uppercases its `label`**, which is a tracked-out capital in the
rendered frame and contradicts the type rule in `CLAUDE.md` ("sentence case for
every label and heading, no tracked-out capitals"). Avoided throughout this
module by passing no `label` to `Region` and drawing a `Label` beside it. See
"Flagged for review" — this is repo-wide, not m7-specific.

## Glossary

Thirty terms in `packages/content/glossary/m7-scaling-compute.yaml`.

Deliberately **not** claimed, because another module already defines them and
`validate` fails on two fragments defining one term differently:

- `stateless`, `sticky session`, `connection pool`, `connection draining`,
  `elasticity`, `headroom`, `saturation`, `cross-cutting concern` — m0 and b-series.
- `health check`, `failover`, `replication lag`, `anycast`, `locality`,
  `availability zone`, `quorum`, `read-your-writes`, `causal consistency`.
- `recovery point objective` / `recovery time objective` — m6
  (`disaster-recovery`). `multi-region` therefore says "how much recent data you
  lose" and "how long you are down" in prose rather than using the acronyms as
  terms.
- `control plane` — m6 defines it in the cell-management sense. `service-mesh`
  uses `<Term>control plane</Term>` and resolves to m6's entry, which is
  compatible but not written for a mesh. `data plane` is defined here, since no
  other module had claimed it. Flagged below.

## Composition notes

Every scene in this module uses the same local `ReadoutBand` as `sharding`: a
monospaced cost string on the left, two lines of consequence on the right. The
cost string is the one number the scene is about, and it is what makes a scene
legible at its first frame rather than its last.

Two scenes in `autoscaling` and `monolith-vs-microservices` run a widget in
presentation mode behind a hand-placed overlay. The overlay coordinates are
derived from the widget's own layout constants and verified against a render,
not estimated; both carry a comment saying so, because a widget layout change
would silently move them.

`data-locality` is the depth lesson and runs to 117.8 s of narration, which is
inside the 45–120 s bound but with little room. A first draft was 126 s and had
to be re-cut; if a cue is ever added there, another has to come out.

## Flagged for review

1. **`MultiRegionFailover` text collides at the WIDE layout.** Rendered at
   880x470 (uniformly scaled), the per-site traffic share label overlaps the
   node sublabel beneath it — "0% of traffic" over "data", "100% of traffic"
   over "backups". The widget belongs to m6 and was not modified. The
   `multi-region` composition therefore draws its own active-passive scene
   instead of embedding the widget, and the MDX embeds the widget as the
   appendix declares. Worth a look during Phase 4 polish.
2. **`Region` renders its label in tracked-out capitals.** Repo-wide type-rule
   violation in a frozen primitive; every module that passes `label` to
   `Region` is affected. Fixing it is a one-line change to the primitive and a
   re-render of everything that uses it, which makes it a separate commit.
3. **`control plane` has two senses in the merged glossary.** m6's entry is
   about cell management; `service-mesh` uses it for the thing that configures
   sidecar proxies. The definitions are compatible in spirit but the mesh sense
   is not stated. Worth reconciling into one entry that covers both, the way m6
   already proposes for `blast radius`.
4. **Cold-start and proxy latency figures are ranges, stated as ranges.**
   "tens of milliseconds to a couple of hundred" for a small handler, "several
   seconds" for a large JVM one, "one to three milliseconds" per mesh proxy
   hop. These vary by platform and year, so the lessons phrase them as
   magnitudes and tell the reader to measure. No single vendor's numbers are
   quoted.
5. **`serverless` says a function invocation costs "several times" an instance
   per unit of compute.** Deliberately not a multiplier: it depends on memory
   size, region and commitment discounts, and the lesson's argument only needs
   the sign. The exercise asks the learner to derive the crossing from stated
   assumptions rather than from a figure given here.
6. **Pre-existing typecheck failures elsewhere, untouched.**
   `packages/diagram-kit/src/widgets/index.ts` has duplicate exports (`OUTAGE`
   from CircuitBreaker, `SPAN_SECONDS` from RateLimiterCompare) and
   `RetryStorm.tsx:107` has a `number[]` assigned to `(0|1)[]`. Both are in
   other modules' files and were in place before this module started.
7. **`packages/content/lessons/slos-and-error-budgets.mdx` has invalid YAML
   frontmatter** at line 17: an unquoted summary containing ": " breaks the
   parse, and `pnpm validate` fails for the whole repository as a result. It is
   an m6 file and was not edited here. All seven m7 lessons were verified
   against `evaluateLesson` directly — zero errors, zero warnings each — while
   that file blocks the repository-wide run.
