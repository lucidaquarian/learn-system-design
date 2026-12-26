# System Design, Animated

A system design course where every lesson is animated. **155 lessons across 23 modules**: a
written script, a rendered video built from a shared diagram library, interactive widgets
embedded in the page, a quiz, and — on the staff track — a design exercise graded against a
five-criterion rubric. Just over four hours of video, 41 widgets, 691 glossary terms.

It serves two audiences from one content library. A beginner and a staff candidate open the same
lesson on consistent hashing and get a different page around it: different prerequisites,
different go-deeper links, and the design exercise only for the one preparing to be assessed on
design. Nothing is duplicated to make that work — see **Two audiences, one library** below.

## What is in it

| Module                     | Lessons |                                                                         |
| -------------------------- | ------: | ----------------------------------------------------------------------- |
| How software actually runs |       6 | servers, processes and threads, databases, networks, the cloud          |
| Reading a system diagram   |       3 | boxes and arrows, request paths, spotting the bottleneck                |
| Your first system          |       4 | deploy a tiny app, add a database, watch it fall over, cache it         |
| Foundations of scale       |       7 | latency numbers, back-of-envelope, nines, vertical vs horizontal        |
| Networking and delivery    |       7 | DNS, TCP and TLS, HTTP versions, CDNs, load balancers                   |
| API design                 |       4 | API styles, design principles, pagination, webhooks                     |
| Storage fundamentals       |       8 | indexes, replication, sharding, consistent hashing, isolation           |
| Caching                    |       6 | strategies, eviction, stampedes, invalidation, tiers                    |
| Asynchronous systems       |      11 | queues and streams, delivery guarantees, idempotency, CDC, backpressure |
| Distributed systems theory |      10 | CAP and PACELC, Raft, quorums, clocks, leases, sagas, outbox            |
| Reliability and operations |       9 | SLOs, circuit breakers, retries, rate limiting, observability, chaos    |
| Scaling compute            |       7 | stateless services, autoscaling, serverless, service mesh, multi-region |
| Security and tenancy       |       7 | authn and authz, OAuth, secrets, multi-tenancy, supply chain            |
| Capstone designs           |      11 | URL shortener, news feed, chat, payments, video streaming, and more     |
| More capstone designs      |       7 | web crawler, key-value store, collaborative editor, ticket booking      |
| AI infrastructure          |      10 | LLM serving, RAG, vector search, evals, inference cost                  |
| Designing for change       |       5 | strangler fig, dual writes, versioning, deprecation                     |
| Trade-off reasoning        |       5 | build vs buy, cost modelling, technical debt, when not to scale         |
| Failure analysis           |       5 | cascading failures, retry storms, config outages, postmortems           |
| Organisational design      |       5 | Conway's law, ownership, platform teams, scaling the org                |
| Strategy and communication |       5 | design docs, RFC review, alignment, presenting to non-engineers         |
| Staff interview craft      |       5 | handling ambiguity, pushing back, the staff round, the manager loop     |
| Senior capstones           |       8 | migrations, cost cuts, multi-region, legacy sunsets                     |

The last seven modules are the staff track. The first three are for people who have never drawn
a system diagram before.

## A lesson

Six things, and `pnpm validate` refuses to pass a lesson missing any of them:

- **A script** in `packages/content/lessons/<slug>.mdx` — 700-1,200 words at the foundations and
  core layers, up to 1,800 at depth, 3,200 for a capstone.
- **A video**, rendered by Remotion from a composition built only out of `@course/diagram-kit`
  primitives. 45 to 120 seconds, with burned-in captions, because the course is watched muted.
- **Interactive widgets** — a hash ring you can add nodes to, a quorum calculator, a replication
  lag slider. Declared in the frontmatter and embedded in the body; declaring one without
  embedding it fails, and so does the reverse.
- **A quiz** of five or more questions, each with an explanation that also says why the
  near-miss answer is wrong.
- **A design exercise** on the 142 staff-track lessons: a prompt and a rubric of exactly five
  criteria, each with descriptions for levels 0 to 3.
- **Glossary terms**, resolved across the whole corpus from per-module fragments.

## Two audiences, one library

Every lesson declares a `layer` — how hard it is — and the `tracks` it belongs to. A learner is
placed on one track. Two rules in `apps/web/lib/panels.ts`, and nowhere else, decide the page:

- **Prerequisites** are a safety net, so they fade out as the track gets more senior. Everyone on
  the foundations track sees them; a core learner sees them on anything above foundations; a
  staff learner only on depth lessons.
- **Go-deeper links** are the opposite — noise for a beginner, the main draw for everyone else.
- **The exercise** is gated on the learner's placement, not on the lesson.

So the same 155 lessons are a gentle introduction, a thorough core curriculum, or staff interview
preparation, depending only on where the reader was placed.

## Quick start

```bash
pnpm install
pnpm dev                 # http://localhost:3000
```

Development sign-in accepts any well-formed email and no password. That provider is absent
from a production build, which also refuses to start unless `AUTH_SECRET` is set — see
`DECISIONS.md` D-036:

```bash
export AUTH_SECRET=$(openssl rand -base64 32)
pnpm build
```

The app runs without a database; progress simply is not persisted. To turn persistence on:

```bash
pnpm db:up                             # Postgres in Docker
export DATABASE_URL=postgres://course:course@localhost:5432/course
pnpm --filter @course/web db:generate  # generate migrations from the Drizzle schema
pnpm --filter @course/web db:migrate
pnpm --filter @course/web db:seed
```

Videos are build artifacts and are not committed — with one exception: the reference lesson's
`consistent-hashing.mp4` is, so the animation can be reviewed without rendering anything (see
`DECISIONS.md` D-007). Rendering the other 154 takes about four hours on four cores:

```bash
pnpm render --all        # or: pnpm render <slug>, or --changed
```

## Layout

```
apps/web/                Next.js learner platform (App Router, Tailwind, Drizzle, Auth.js)
packages/
  diagram-kit/           visual vocabulary: primitives, theme, animation engine, widget catalog
  animations/            Remotion project; one composition per lesson
  content/               lessons/*.mdx, quizzes, exercises, modules.yaml, glossary fragments
  content-schema/        Zod schemas and types — the definition of a valid lesson
  config/                shared TypeScript, ESLint and Prettier config
scripts/                 validate, render, scaffold, smoke, ci, and the generators
```

## The gate

`pnpm run ci` is the only gate — this repository has no GitHub Actions and none should be added. It
runs lint, typecheck, unit tests, content validation, a render of every lesson touched on the
branch, a re-validation that requires the rendered MP4, and the Playwright smoke test. A Husky
`pre-push` hook runs it before every push.

## Adding a lesson

See `CLAUDE.md`. The short version:

```bash
pnpm scaffold <slug> --module <module-id> --title "..." --layer core --tracks core,staff
# write the script, the narration, the composition, the quiz, the exercise
pnpm run ci
```

`pnpm validate` enforces the Definition of Done mechanically: word budgets by layer, narration
timing inside 45-120 seconds, declared widgets actually embedded, five or more quiz questions,
a five-criterion rubric on staff lessons, every prerequisite, go-deeper link and glossary term
resolving, and a rendered MP4 on disk.

## Composing a scene

The part that validation cannot check. A composition draws in absolute SVG coordinates, so
nothing reflows, nothing wraps and nothing clips — a label can overflow its box and a scene can
be two-thirds empty while every automated check passes. The three rules that came out of real
rejected work are in `CLAUDE.md`, and they matter more than they sound:

- **Fill the content area**, using the `CONTENT` constants rather than hardcoded coordinates.
- **Compose at every frame, not just the last one.** Gating each element on its own narration cue
  makes a scene that looks right at the end and is nearly empty for the seconds before.
- **Verify by rendering.** `pnpm stills <slug> --at 20,40,55` gives real frames; `pnpm coverage`
  reports how much of the content area each one reaches. Measuring the geometry a scene
  _declares_ is not the same as measuring the image.

That last rule is not advice. All 155 finished videos were swept by rendering 1,262 frames — one
at the midpoint of every other narration cue — and reading them as pictures, with a second reader
on each flagged frame to refute it from the image. It found 89 real text collisions across 41
lessons, 17 of them bad enough to make a word unreadable, on videos where `validate`, `coverage`,
the linter and the type checker were all green. `CONTENT-REVIEW.md` has the numbers.

## Where the reasoning is

- **`DECISIONS.md`** — every choice made along the way, why, and what it cost. Several entries
  record things that were built, rendered and then rejected on the frames.
- **`CONTENT-REVIEW.md`** — every technical claim anyone was less than certain about, each
  checked against a primary source and each verdict then given to a second reader told to refute
  it, plus the frame-by-frame sweep of the finished videos. It records the outcome rather than
  the first opinion, including the claims this file itself got wrong and the roughly one in three
  review findings that a second reader killed.
- **`PROGRESS.md`** — generated from the content tree; which lessons are complete and what any
  incomplete one is blocked on.
- **`CLAUDE.md`** — the working notes for continuing the build.
