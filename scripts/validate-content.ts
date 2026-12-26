#!/usr/bin/env tsx
/**
 * The content gate. Every clause of the Definition of Done that a machine can
 * check is checked here, so "done" stops being a judgement call.
 *
 * Per-lesson clauses come from scripts/lib/lesson-status.ts, which
 * `pnpm gen:progress` also uses — the checkbox in PROGRESS.md and the error in
 * this report are the same check, evaluated once.
 *
 * Repo-wide clauses (modules, glossary merge, theme tokens, widget catalog,
 * orphan files, generated registry) are checked here.
 *
 * Usage: pnpm validate [--require-video] [--slug <slug>]
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { darkPalette } from '@course/diagram-kit';
import { lessonFiles, loadAllLessons, loadGlossary, loadModules } from '@course/content';
import { EXERCISES_DIR, QUIZZES_DIR, DIAGRAM_KIT_DIR, COMPOSITIONS_DIR } from './lib/paths';
import { APPENDIX, lessonsWithoutScope } from './lib/appendix';
import { SCOPE } from './lib/scope';
import { readCatalog } from './lib/catalog';
import { evaluateLesson } from './lib/lesson-status';
import { registryIsCurrent } from './gen-compositions';
import { Report, heading, info } from './lib/report';

const args = process.argv.slice(2);
const requireVideo = args.includes('--require-video');
const slugFilter = args.includes('--slug') ? args[args.indexOf('--slug') + 1] : undefined;

/**
 * The `export const title` a composition bakes into its video title card.
 * Returns undefined for a lesson whose composition does not exist yet, which is
 * the normal state for a planned lesson rather than a fault.
 */
function compositionTitle(slug: string): string | undefined {
  const file = join(COMPOSITIONS_DIR, slug, 'index.tsx');
  if (!existsSync(file)) return undefined;
  const match = /export const title = '((?:[^'\\]|\\.)*)'/.exec(readFileSync(file, 'utf8'));
  return match ? match[1]?.replace(/\\'/g, "'") : undefined;
}

const report = new Report();

function main(): number {
  // ---- modules -----------------------------------------------------------
  report.section('modules.yaml');
  let moduleIds = new Set<string>();
  try {
    const modules = loadModules();
    moduleIds = new Set(modules.map((m) => m.id));

    // modules.yaml is what the app renders; the Appendix is what the build
    // plans. They are separate files and would otherwise drift silently.
    const plannedModules = new Set(APPENDIX.map((m) => m.id));
    for (const id of plannedModules) {
      if (!moduleIds.has(id)) report.error(`Appendix module "${id}" is missing from modules.yaml`);
    }
    for (const id of moduleIds) {
      if (!plannedModules.has(id))
        report.error(`modules.yaml has "${id}", which the Appendix does not plan`);
    }
    for (const module of APPENDIX) {
      const declared = modules.find((m) => m.id === module.id);
      if (declared && declared.order !== module.order) {
        report.error(
          `module "${module.id}" is order ${declared.order} in modules.yaml but ${module.order} in the Appendix`,
        );
      }
    }
    info(`${modules.length} modules`);
  } catch (error) {
    report.error((error as Error).message);
    return report.finish('validate-content');
  }

  // ---- glossary ----------------------------------------------------------
  report.section('glossary');
  const glossary = loadGlossary();
  for (const conflict of glossary.conflicts) report.error(conflict);
  info(`${glossary.terms.size} glossary terms`);

  // ---- theme tokens ------------------------------------------------------
  report.section('theme');
  const themeCss = readFileSync(join(DIAGRAM_KIT_DIR, 'src', 'theme', 'theme.css'), 'utf8');
  for (const key of Object.keys(darkPalette)) {
    const cssVar = `--dk-${key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`;
    if (!themeCss.includes(cssVar)) {
      report.error(`palette key "${key}" has no ${cssVar} in theme.css`);
    }
  }

  // ---- widget catalog ----------------------------------------------------
  report.section('widget catalog');
  const catalog = readCatalog();
  for (const problem of catalog.problems) report.error(problem);
  info(`${catalog.ids.size} widgets, ${catalog.ids.size - catalog.stubs.size} implemented`);

  // ---- lessons -----------------------------------------------------------
  report.section('lessons');
  let lessons;
  try {
    lessons = loadAllLessons();
  } catch (error) {
    report.error((error as Error).message);
    return report.finish('validate-content');
  }

  const knownSlugs = new Set(lessons.map((l) => l.frontmatter.slug));
  for (const file of lessonFiles()) {
    const expected = file.replace(/\.mdx$/, '');
    if (!knownSlugs.has(expected)) report.error(`${file} does not declare slug "${expected}"`);
  }

  const orderKeys = new Set<string>();
  for (const lesson of lessons) {
    const { module, order, slug } = lesson.frontmatter;
    if (!moduleIds.has(module)) {
      report.section(`lessons/${slug}.mdx`);
      report.error(`unknown module "${module}"`);
    }
    const key = `${module}#${order}`;
    if (orderKeys.has(key)) {
      report.section(`lessons/${slug}.mdx`);
      report.error(`duplicate order ${order} within ${module}`);
    }
    orderKeys.add(key);
  }

  const targets = slugFilter ? lessons.filter((l) => l.frontmatter.slug === slugFilter) : lessons;
  if (slugFilter && targets.length === 0) report.error(`no lesson with slug "${slugFilter}"`);

  const context = {
    glossary,
    knownSlugs,
    plannedSlugs: new Set(APPENDIX.flatMap((m) => m.lessons.map((l) => l.slug))),
    catalog: catalog.ids,
    stubWidgets: catalog.stubs,
    requireVideo,
  };

  // A lesson's title is written three times over: the Appendix plans it, the
  // MDX frontmatter declares it, and the composition bakes it into the video's
  // title card at `LessonVideo`'s 60px opening. Nothing compared them, so a
  // rename in one place drifted silently — and with 141 lessons incoming from
  // independent workers, drift was a question of when, not whether. The
  // composition copy is the expensive one to fix, because correcting it marks
  // the MP4 stale. See DECISIONS.md D-031.
  const plannedTitles = new Map(
    APPENDIX.flatMap((module) => module.lessons.map((l) => [l.slug, l.title] as const))
  );

  for (const lesson of targets) {
    report.section(`lessons/${lesson.frontmatter.slug}.mdx`);

    const { slug, title } = lesson.frontmatter;
    const planned = plannedTitles.get(slug);
    if (planned !== undefined && planned !== title) {
      report.error(`title drift: the Appendix plans "${planned}" but this file declares "${title}"`);
    }
    const onScreen = compositionTitle(slug);
    if (onScreen !== undefined && onScreen !== title) {
      report.error(
        `title drift: this file declares "${title}" but the video's title card reads "${onScreen}"`
      );
    }

    const status = evaluateLesson(lesson, context);
    for (const check of status.checks) {
      if (check.ok) continue;
      if (check.advisory) report.warn(check.detail);
      else report.error(check.detail);
    }
    // Stub widgets are a warning, not a failure: a lesson can ship before the
    // catalog entry it uses is filled in, but the gap must stay visible.
    for (const widget of lesson.frontmatter.widgets) {
      if (catalog.stubs.has(widget)) report.warn(`widget "${widget}" is still a catalog stub`);
    }
  }

  // ---- orphans -----------------------------------------------------------
  report.section('orphans');
  const expectedQuizzes = new Set(lessons.map((l) => l.frontmatter.quiz));
  if (existsSync(QUIZZES_DIR)) {
    for (const file of readdirSync(QUIZZES_DIR).filter((f) => f.endsWith('.json'))) {
      if (!expectedQuizzes.has(file)) report.warn(`quizzes/${file} belongs to no lesson`);
    }
  }
  const expectedExercises = new Set(
    lessons.map((l) => l.frontmatter.exercise).filter((f): f is string => Boolean(f)),
  );
  if (existsSync(EXERCISES_DIR)) {
    for (const file of readdirSync(EXERCISES_DIR).filter((f) => f.endsWith('.md'))) {
      if (!expectedExercises.has(file)) report.warn(`exercises/${file} belongs to no lesson`);
    }
  }

  // ---- scope contracts ---------------------------------------------------
  // Every planned lesson needs one, and every contract needs a planned lesson:
  // a typo in either direction would silently leave a lesson without scope,
  // which is exactly the drift these contracts exist to prevent.
  report.section('scope');
  const plannedSlugs = new Set(APPENDIX.flatMap((m) => m.lessons.map((l) => l.slug)));
  for (const slug of lessonsWithoutScope()) {
    report.error(`lesson "${slug}" has no scope contract in scripts/lib/scope.ts`);
  }
  for (const slug of Object.keys(SCOPE)) {
    if (!plannedSlugs.has(slug)) {
      report.error(`scope.ts has "${slug}", which is not a lesson in the Appendix`);
    }
  }
  info(
    `${Object.keys(SCOPE).length} scope contracts, ${Object.values(SCOPE).flat().length} points`,
  );

  // ---- generated registry ------------------------------------------------
  report.section('compositions');
  if (!registryIsCurrent()) {
    report.error('registry.generated.ts is stale - run `pnpm gen:compositions`');
  }

  heading('Content summary');
  const done = targets.filter((l) => evaluateLesson(l, context).done).length;
  info(
    `${lessons.length} lesson(s) across ${moduleIds.size} module(s); ${done} meet the full Definition of Done`,
  );
  return report.finish('validate-content');
}

process.exit(main());
