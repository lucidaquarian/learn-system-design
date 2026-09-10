import type { Exercise, LessonFrontmatter, Module, Quiz, Track } from '@course/content-schema';
import { normalizeTerm } from '@course/content-schema';
import {
  loadAllLessons,
  loadExercise,
  loadGlossary,
  loadModules,
  loadQuiz,
  type LoadedLesson,
} from './loader';

export interface LessonSummary {
  slug: string;
  title: string;
  module: string;
  order: number;
  layer: LessonFrontmatter['layer'];
  tracks: Track[];
  durationMinutes: number;
  summary: string;
}

export interface ModuleWithLessons extends Module {
  lessons: LessonSummary[];
}

export interface LessonDetail {
  frontmatter: LessonFrontmatter;
  body: string;
  quiz: Quiz;
  exercise: Exercise | null;
  /** Only the terms this lesson declares, with their merged definitions. */
  glossary: { term: string; definition: string }[];
  prerequisites: LessonSummary[];
  goDeeper: LessonSummary[];
  /** Previous and next lesson in module order, for in-page navigation. */
  neighbours: { previous: LessonSummary | null; next: LessonSummary | null };
}

const summarise = (lesson: LoadedLesson): LessonSummary => ({
  slug: lesson.frontmatter.slug,
  title: lesson.frontmatter.title,
  module: lesson.frontmatter.module,
  order: lesson.frontmatter.order,
  layer: lesson.frontmatter.layer,
  tracks: lesson.frontmatter.tracks,
  durationMinutes: lesson.frontmatter.duration_minutes,
  summary: lesson.frontmatter.summary,
});

/**
 * Reading the content tree is not free, and in production the tree never
 * changes after build. Cache it per process; `pnpm dev` restarts on content
 * edits anyway because the files sit inside the workspace.
 */
let cached: { modules: ModuleWithLessons[]; lessons: LoadedLesson[] } | null = null;

function load() {
  if (cached && process.env.NODE_ENV === 'production') return cached;
  const lessons = loadAllLessons();
  const byModule = new Map<string, LessonSummary[]>();
  for (const lesson of lessons) {
    const list = byModule.get(lesson.frontmatter.module) ?? [];
    list.push(summarise(lesson));
    byModule.set(lesson.frontmatter.module, list);
  }
  const modules: ModuleWithLessons[] = loadModules()
    .sort((a, b) => a.order - b.order)
    .map((module) => ({
      ...module,
      lessons: (byModule.get(module.id) ?? []).sort((a, b) => a.order - b.order),
    }));
  cached = { modules, lessons };
  return cached;
}

/** Every module in course order, each with its lessons in lesson order. */
export const getModules = (): ModuleWithLessons[] => load().modules;

/** Modules that contain at least one lesson on `track`, filtered to that track. */
export function getModulesForTrack(track: Track): ModuleWithLessons[] {
  return getModules()
    .map((module) => ({
      ...module,
      lessons: module.lessons.filter((l) => l.tracks.includes(track)),
    }))
    .filter((module) => module.lessons.length > 0);
}

export const getAllLessonSummaries = (): LessonSummary[] => load().lessons.map(summarise);

export const getLessonSlugs = (): string[] =>
  load().lessons.map((lesson) => lesson.frontmatter.slug);

/** Full lesson payload for /learn/[slug]; returns null for an unknown slug. */
export function getLesson(slug: string): LessonDetail | null {
  const { lessons } = load();
  const lesson = lessons.find((l) => l.frontmatter.slug === slug);
  if (!lesson) return null;

  const summaries = new Map(lessons.map((l) => [l.frontmatter.slug, summarise(l)]));
  const glossary = loadGlossary();
  const fm = lesson.frontmatter;

  const siblings = lessons
    .filter((l) => l.frontmatter.module === fm.module)
    .sort((a, b) => a.frontmatter.order - b.frontmatter.order);
  const index = siblings.findIndex((l) => l.frontmatter.slug === slug);

  return {
    frontmatter: fm,
    body: lesson.body,
    quiz: loadQuiz(fm.quiz),
    exercise: fm.exercise ? loadExercise(fm.exercise) : null,
    glossary: fm.glossary_terms.map((term) => ({
      term,
      definition: glossary.terms.get(normalizeTerm(term)) ?? '',
    })),
    prerequisites: fm.prerequisites
      .map((s) => summaries.get(s))
      .filter((s): s is LessonSummary => Boolean(s)),
    goDeeper: fm.go_deeper
      .map((s) => summaries.get(s))
      .filter((s): s is LessonSummary => Boolean(s)),
    neighbours: {
      previous: index > 0 ? summarise(siblings[index - 1] as LoadedLesson) : null,
      next:
        index >= 0 && index < siblings.length - 1
          ? summarise(siblings[index + 1] as LoadedLesson)
          : null,
    },
  };
}

/** The whole glossary, for tooltips and the glossary page. */
export function getGlossary(): { term: string; definition: string }[] {
  const merged = loadGlossary();
  return [...merged.terms.entries()]
    .map(([term, definition]) => ({ term, definition }))
    .sort((a, b) => a.term.localeCompare(b.term));
}
