#!/usr/bin/env tsx
/**
 * Creates every file a lesson needs, wired together and already passing the
 * structural half of `pnpm validate`. What is left is the part that needs a
 * human or a model: the script, the animation beats, and the questions.
 *
 *   pnpm scaffold <slug> --module m2-storage-fundamentals --title "Sharding" \
 *     --layer core --tracks core,staff --order 4 --duration 9 \
 *     --widgets ShardRouter --prerequisites replication --go-deeper consistent-hashing
 *
 * If lessons/<slug>.mdx already exists its frontmatter is reused and only the
 * missing sibling files are created, so re-running is safe.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import matter from 'gray-matter';
import { lessonFrontmatterSchema, type LessonFrontmatter } from '@course/content-schema';
import { EXERCISES_DIR, LESSONS_DIR, QUIZZES_DIR, COMPOSITIONS_DIR, repoPath } from './lib/paths';
import { Report, info, step } from './lib/report';
import { APPENDIX, layerFor, type AppendixLesson } from './lib/appendix';

interface Flags {
  [key: string]: string | undefined;
}

function parseFlags(argv: string[]): { slug: string | undefined; flags: Flags } {
  const flags: Flags = {};
  const positional: string[] = [];
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i] as string;
    if (arg.startsWith('--')) {
      const key = arg.slice(2);
      const next = argv[i + 1];
      if (next && !next.startsWith('--')) {
        flags[key] = next;
        i += 1;
      } else {
        flags[key] = 'true';
      }
    } else {
      positional.push(arg);
    }
  }
  return { slug: positional[0], flags };
}

const list = (value: string | undefined): string[] =>
  value
    ? value
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

const plannedTracks = (moduleId: string): string =>
  (APPENDIX.find((m) => m.id === moduleId)?.tracks ?? ['core', 'staff']).join(',');

const titleCase = (slug: string): string =>
  slug
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

/** The Appendix entry for a slug, plus the module that owns it. */
function fromAppendix(
  slug: string,
): { lesson: AppendixLesson; moduleId: string; layer: string; order: number } | null {
  for (const module of APPENDIX) {
    const index = module.lessons.findIndex((l) => l.slug === slug);
    if (index === -1) continue;
    const lesson = module.lessons[index] as AppendixLesson;
    return { lesson, moduleId: module.id, layer: layerFor(module, lesson), order: index + 1 };
  }
  return null;
}

function frontmatterFromFlags(slug: string, flags: Flags): LessonFrontmatter {
  // Flags win; the Appendix fills in everything they do not say. A planned
  // lesson therefore scaffolds correctly from `pnpm scaffold <slug>` alone.
  const planned = fromAppendix(slug);
  const moduleId = flags.module ?? planned?.moduleId;
  const tracks = list(flags.tracks ?? (planned ? plannedTracks(planned.moduleId) : 'core,staff'));
  const layer = flags.layer ?? planned?.layer ?? 'core';
  const draft = {
    slug,
    title: flags.title ?? planned?.lesson.title ?? titleCase(slug),
    module: moduleId,
    order: Number(flags.order ?? planned?.order ?? 1),
    layer,
    tracks,
    duration_minutes: Number(flags.duration ?? (layer === 'depth' ? 12 : 9)),
    prerequisites: list(flags.prerequisites),
    go_deeper: list(flags['go-deeper']),
    video: slug,
    widgets: flags.widgets ? list(flags.widgets) : (planned?.lesson.widgets ?? []),
    quiz: `${slug}.quiz.json`,
    ...(tracks.includes('staff') ? { exercise: `${slug}.exercise.md` } : {}),
    glossary_terms: list(flags['glossary-terms']),
    summary:
      flags.summary ??
      `TODO: one-paragraph summary of ${titleCase(slug)} for SEO and the module index page.`,
  };
  return lessonFrontmatterSchema.parse(draft);
}

const camel = (slug: string): string =>
  slug.replace(/-([a-z0-9])/g, (_, c: string) => c.toUpperCase());
const pascal = (slug: string): string => {
  const c = camel(slug);
  return c.charAt(0).toUpperCase() + c.slice(1);
};

function mdxTemplate(fm: LessonFrontmatter, covers: string[] = []): string {
  const imports = fm.widgets.length
    ? `\nimport { ${fm.widgets.join(', ')} } from '@course/diagram-kit';\n`
    : '';
  // The Appendix's scope contract, carried into the file so a worker inherits
  // it rather than inventing one. Delete the block once every point is covered.
  const scope = covers.length
    ? `\n{/* SCOPE - from the Appendix. This lesson must cover:\n${covers
        .map((point) => `  - [ ] ${point}`)
        .join('\n')}\nDelete this block once all of them are covered. */}\n`
    : '';
  const embeds = fm.widgets.map((w: string) => `\n<${w} />\n`).join('');
  const opener =
    fm.layer === 'foundations'
      ? 'TODO: open with why this matters — what breaks for the reader if they do not know this.'
      : fm.layer === 'depth'
        ? 'TODO: open with the trade-off being examined, stated as a choice with real costs on both sides.'
        : 'TODO: open with the concrete problem this lesson solves.';

  return `---
${Object.entries(fm)
  .map(([key, value]) => {
    if (Array.isArray(value)) return `${key}: [${value.join(', ')}]`;
    if (typeof value === 'string' && /[:#]/.test(value)) return `${key}: ${JSON.stringify(value)}`;
    return `${key}: ${String(value)}`;
  })
  .join('\n')}
---
${imports}${scope}
${opener}

## TODO: first section

TODO: write the script. ${fm.layer === 'depth' ? '1,000-1,800' : '700-1,200'} words of plain
language, technically correct, no filler.
${embeds}
`;
}

function quizTemplate(slug: string): string {
  const questions = Array.from({ length: 5 }, (_, i) => ({
    id: `${slug}-q${i + 1}`,
    prompt: `TODO: question ${i + 1} — test understanding, not recall.`,
    options: [
      { id: 'a', text: 'TODO: a plausible wrong answer' },
      { id: 'b', text: 'TODO: the correct answer' },
      { id: 'c', text: 'TODO: a plausible wrong answer' },
      { id: 'd', text: 'TODO: a plausible wrong answer' },
    ],
    correct_option_id: 'b',
    explanation: 'TODO: explain why the correct answer is correct and why the near-miss is not.',
  }));
  return `${JSON.stringify(questions, null, 2)}\n`;
}

const exerciseTemplate = (fm: LessonFrontmatter): string => `## Prompt

TODO: a design problem that cannot be answered by restating the lesson. Give
concrete scale numbers and a constraint that forces a trade-off. Ask the reader
to state assumptions before designing.

## Rubric

### 1. Requirements and assumptions
- **0** — TODO: what a non-answer looks like.
- **1** — TODO: partial, unquantified.
- **2** — TODO: the expected standard.
- **3** — TODO: what exceeds the standard.

### 2. TODO: criterion specific to ${fm.title}
- **0** — TODO.
- **1** — TODO.
- **2** — TODO.
- **3** — TODO.

### 3. TODO: criterion
- **0** — TODO.
- **1** — TODO.
- **2** — TODO.
- **3** — TODO.

### 4. Failure handling
- **0** — TODO.
- **1** — TODO.
- **2** — TODO.
- **3** — TODO.

### 5. Communication
- **0** — Unstructured; a reader cannot follow the design.
- **1** — Follows a structure but buries the key decision.
- **2** — Leads with the decision and supports it with the reasoning.
- **3** — Also states the strongest argument against the chosen approach.
`;

const narrationTemplate = (
  fm: LessonFrontmatter,
): string => `import type { Cue } from '../../lib/narration';

/** Timed captions for the ${fm.title} video. Seconds, in order, non-overlapping.
 *  Total run time must land between 45 and 120 seconds. */
export const cues: Cue[] = [
  { from: 0, to: 3.5, text: 'TODO: opening line.' },
  { from: 3.5, to: 9, text: 'TODO.' },
  { from: 9, to: 15, text: 'TODO.' },
  { from: 15, to: 22, text: 'TODO.' },
  { from: 22, to: 30, text: 'TODO.' },
  { from: 30, to: 38, text: 'TODO.' },
  { from: 38, to: 46, text: 'TODO: closing line.' },
];
`;

const compositionTemplate = (
  fm: LessonFrontmatter,
): string => `import { Scene } from '../../lib/Scene';
import { LessonVideo } from '../../lib/LessonVideo';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = '${fm.title.replace(/'/g, "\\'")}';
export const durationInFrames = narrationDuration(cues);
export { cues };

/** TODO: build the scenes from diagram-kit primitives only. */
export default function ${pascal(fm.slug)}() {
  return (
    <LessonVideo title={title} eyebrow="${fm.module}" cues={cues}>
      <Scene from={2.4} durationInSeconds={10} name="TODO">
        {null}
      </Scene>
    </LessonVideo>
  );
}
`;

function main(): number {
  const report = new Report();
  const { slug, flags } = parseFlags(process.argv.slice(2));

  if (!slug) {
    report.error('usage: pnpm scaffold <slug> --module <module-id> [--title ...]');
    return report.finish('scaffold');
  }

  const mdxPath = join(LESSONS_DIR, `${slug}.mdx`);
  let fm: LessonFrontmatter;

  if (existsSync(mdxPath)) {
    const parsed = matter(readFileSync(mdxPath, 'utf8'));
    const result = lessonFrontmatterSchema.safeParse(parsed.data);
    if (!result.success) {
      report.error(`existing ${repoPath(mdxPath)} has invalid frontmatter; fix it first`);
      for (const issue of result.error.issues) {
        report.error(`  ${issue.path.join('.')}: ${issue.message}`);
      }
      return report.finish('scaffold');
    }
    fm = result.data;
    info(`reusing frontmatter from ${repoPath(mdxPath)}`);
  } else {
    if (!flags.module && !fromAppendix(slug)) {
      report.error(
        `"${slug}" is not in the Appendix, so --module is required (and consider adding it to scripts/lib/appendix.ts)`,
      );
      return report.finish('scaffold');
    }
    try {
      fm = frontmatterFromFlags(slug, flags);
    } catch (error) {
      report.error(`invalid frontmatter: ${(error as Error).message}`);
      return report.finish('scaffold');
    }
  }

  const write = (path: string, contents: string) => {
    if (existsSync(path)) {
      info(`exists  ${repoPath(path)}`);
      return;
    }
    mkdirSync(join(path, '..'), { recursive: true });
    writeFileSync(path, contents);
    step(`created ${repoPath(path)}`);
  };

  mkdirSync(LESSONS_DIR, { recursive: true });
  write(mdxPath, mdxTemplate(fm, fromAppendix(slug)?.lesson.covers ?? []));
  write(join(QUIZZES_DIR, fm.quiz), quizTemplate(slug));
  if (fm.exercise) write(join(EXERCISES_DIR, fm.exercise), exerciseTemplate(fm));
  write(join(COMPOSITIONS_DIR, fm.video, 'narration.ts'), narrationTemplate(fm));
  write(join(COMPOSITIONS_DIR, fm.video, 'index.tsx'), compositionTemplate(fm));

  info(
    '\nnext: write the script, build the composition, then run `pnpm gen:compositions && pnpm ci`',
  );
  return report.finish(`scaffold ${slug}`);
}

process.exit(main());
