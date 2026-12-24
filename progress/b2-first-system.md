# b2-first-system — worker notes

Four lessons, all `foundations` layer and `foundations` track, so none of them has an exercise
and none declares a widget — the compositions carry the visuals.

The module is one narrative arc rather than four topics. The reader builds a single system — a
link shortener with two endpoints, `POST /links` and `GET /<code>` — deploys it, moves its state
into a database, puts a cache in front of it, and then load-tests that exact system until it
falls over. Each lesson opens on the thing the previous one left broken or unmeasured, and each
one ends by naming what the next lesson attacks.

| Lesson               | Words | Narration | Widgets |
| -------------------- | ----- | --------- | ------- |
| `deploy-a-tiny-app`  | 1,193 | 80.0 s    | —       |
| `add-a-database`     | 1,192 | 96.0 s    | —       |
| `add-a-cache`        | 1,195 | 94.5 s    | —       |
| `watch-it-fall-over` | 1,194 | 108.0 s   | —       |

## Decisions local to this module

**One running example, chosen for what it exercises.** A link shortener has writes, far more
reads than writes, a naturally uneven key distribution, and exactly one piece of state that has
to outlive a request. That is the minimum needed to make every lesson in the module concrete:
the state that dies with the process (lesson 1), the check-then-insert race and the lost update
(lesson 2), a hit rate high enough to be worth quoting (lesson 3), and a capacity ceiling that
turns out not to be where anyone guessed (lesson 4).

**The four compositions share one layout.** `CLIENT_X = 175`, `APP_X = 500`, `CACHE_X = 800`,
`DB_X = 1090`, all on `CONTENT.centreY`. Lesson 1 ends with the right half empty and an
annotation explaining what belongs there; lesson 2 fills the far right with the database; lesson
3 fills the gap at `CACHE_X` with the cache; lesson 4 opens on all four boxes and breaks them.
Anyone re-cutting one of these videos should keep those four constants aligned across all four
files, since the continuity is the point.

**Tooling is named once and never taught.** The lessons name GitHub Actions, systemd, Render,
Fly.io, AWS App Runner, Kubernetes, RDS, Cloud SQL, Neon, Supabase, Redis, Memcached, k6, Vegeta,
Locust and JMeter as single examples of a category, and then go back to describing the category.
There is no command in any of the four lessons that could go stale.

**Glossary fragment.** Twelve terms in `packages/content/glossary/b2-first-system.yaml`. Four of
the terms these lessons use are owned elsewhere and deliberately not redefined here: `latency`
and `throughput` come from `_core.yaml`, and `tail latency`, `bottleneck`, `queueing delay` and
`saturation` come from `b1-reading-a-diagram.yaml`. `add-a-cache` and `watch-it-fall-over` link
to those existing definitions rather than writing second ones, which is what keeps the merge in
`pnpm validate` conflict-free.

**Forward links.** `go_deeper` points at m0 and m3 throughout — `request-lifecycle`,
`vertical-vs-horizontal`, `single-points-of-failure`, `latency-numbers`, `why-cache`,
`cache-strategies`, `cache-invalidation`, `thinking-in-scale`, `availability-and-nines`,
`cache-stampedes`. All of those are planned but unwritten as of this module, so
`pnpm validate` reports them as advisory warnings rather than errors. They resolve once those
modules land.

## Flagged for review — all five closed

These were the claims in this module I was not fully confident of. Nothing here was believed to be
wrong; each is either a figure that depends on an environment, or a number invented to make a
lesson concrete. **All five have since been closed**; `CONTENT-REVIEW.md` records the verdict on
each. The substantive change: when this note was written the illustrative nature of the figures was
recorded *only here and in a source comment*, nowhere the reader could see it. Both lessons now say
so in their own prose. The text is kept rather than deleted so the reasoning stays auditable.

**Every performance figure in `add-a-cache` and `watch-it-fall-over` is an illustrative run, not
a measurement.** No load test was actually executed against anything. The numbers were chosen to
be internally consistent and to have the right shape, but a reviewer should read them as "an
example run" rather than as data:

- `add-a-cache`: baseline p50 9 ms / p99 34 ms at 500 redirects a second, 500 database queries a
  second; after the cache, p50 4 ms / p99 20 ms and 20 queries a second at a 96% hit rate.
- `watch-it-fall-over`: the six-row ramp table, capacity of about 1,975 completed requests a
  second on one instance, and about 3,900 on two.

Both lessons say in the prose that the shape is the transferable part and the absolute numbers
are not. `watch-it-fall-over` says it explicitly ("this code, on this instance size, at this
cache hit rate"); `add-a-cache` says it implicitly by attributing everything to one measured run.
If the reviewer wants these softened further, the sentences to change are the table introduction
in `watch-it-fall-over` and the "the baseline came back like this" paragraph in `add-a-cache`.

The two arithmetic claims inside those runs are checkable and were checked:
Little's Law at 1,975 requests a second and 22 ms gives about 43 requests in flight, and at five
seconds gives 9,875; and a distribution of 98% at 22 ms and 2% at 5,000 ms has a mean of about
122 ms, quoted as "about 120".

**"A database server's connection limit is often around a hundred by default."** In
`add-a-database`, and repeated in the composition as `server limit ~ 100` and in quiz question 3.
This is PostgreSQL's long-standing default `max_connections`, which is what the lesson has in
mind, but it is a default that an operator or a managed provider routinely changes, and other
engines differ. The wording is deliberately hedged ("often", "around"); a reviewer who wants it
tighter should either name PostgreSQL explicitly or drop the figure and keep the arithmetic.

**"About 2,000 requests a second per instance" as a plausible capacity.** The figure is the spine
of `watch-it-fall-over` — capacity, the Little's Law arithmetic, and the doubling experiment all
refer back to it. It is plausible for a small single instance serving a cached redirect, but it
is invented. Nothing in the lesson depends on it being right, only on it being fixed.

**The claim that completed throughput falls past capacity.** Stated in `watch-it-fall-over` and
tested in quiz question 2, attributed to wasted work on abandoned requests plus client retries.
This is the standard behaviour and I am confident in the mechanism, but "throughput falls" rather
than "throughput plateaus" depends on the system: a system that sheds load cleanly will plateau
instead. The lesson does not mention load shedding at all, which is a reasonable omission at
foundations level but means the claim is stated more universally than it strictly holds.

**The p99 argument in `add-a-cache`.** "At a 96% hit rate the 99th percentile request is one of
the 4% that missed" is exact. The follow-on — that p99 still improves, from 34 ms to 20 ms,
because the database is doing a twenty-fifth of the work and so answers its remaining queries
faster — is a reasonable second-order effect but is asserted rather than derived. The pedagogical
point (a cache moves the median far more than the tail) survives either way.

## Things a later module should know

- `watch-it-fall-over` forward-references cache stampedes twice without naming the mechanism, in
  `add-a-cache` ("a failure mode with its own name and its own lesson") and implicitly in the
  retry-storm paragraph. m3's `cache-stampedes` can assume the reader has seen the setup.
- `add-a-database` introduces expand-then-contract migrations in two sentences and no more. Any
  module that covers zero-downtime schema change can assume the shape is familiar and the
  details are not.
- `watch-it-fall-over` ends on "capacity that scales with instances is capacity limited by
  something inside one instance", which is the hand-off to m0's `vertical-vs-horizontal`.
