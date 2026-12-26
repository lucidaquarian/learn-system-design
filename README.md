# System Design, Animated

An animated system design course. Two audiences, one content library: beginners through
mid-level engineers on the foundations and core tracks, and senior engineers preparing for staff
or engineering manager roles on the staff track.

Each lesson is a written script, a rendered animation built from a shared diagram library,
interactive widgets embedded in the page, a quiz graded on the server, and — for staff-track
lessons — a design exercise with a five-criterion rubric.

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

Videos are build artifacts and are not committed (see `DECISIONS.md` D-007). Render them with:

```bash
pnpm render --all        # or: pnpm render <slug>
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

## Status

`PROGRESS.md` is generated from the content tree and shows exactly which lessons are complete
and what each incomplete one is blocked on. `DECISIONS.md` records every choice made along the
way and what it cost.
