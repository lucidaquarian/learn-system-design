import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { parse as parseYaml } from 'yaml';

const LESSONS_DIR = join(__dirname, '..', '..', '..', 'packages', 'content', 'lessons');

export interface SmokeLesson {
  slug: string;
  title: string;
  widgets: string[];
  tracks: string[];
  quizFile: string;
  quizQuestions: number;
}

/**
 * Reads lesson frontmatter straight from the content tree rather than importing
 * the content package: Playwright does not transpile workspace TypeScript, and
 * the smoke test only needs the frontmatter block.
 */
export function smokeLessons(): SmokeLesson[] {
  if (!existsSync(LESSONS_DIR)) return [];

  const only = process.env.SMOKE_SLUGS?.split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  return readdirSync(LESSONS_DIR)
    .filter((file) => file.endsWith('.mdx'))
    .map((file) => {
      const raw = readFileSync(join(LESSONS_DIR, file), 'utf8');
      const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
      const fm = (match ? parseYaml(match[1] as string) : {}) as Record<string, unknown>;
      const slug = String(fm.slug ?? file.replace(/\.mdx$/, ''));
      const quizFile = String(fm.quiz ?? `${slug}.quiz.json`);
      const quizPath = join(LESSONS_DIR, '..', 'quizzes', quizFile);
      const quiz = existsSync(quizPath)
        ? (JSON.parse(readFileSync(quizPath, 'utf8')) as unknown[])
        : [];

      return {
        slug,
        title: String(fm.title ?? slug),
        widgets: Array.isArray(fm.widgets) ? (fm.widgets as string[]) : [],
        tracks: Array.isArray(fm.tracks) ? (fm.tracks as string[]) : [],
        quizFile,
        quizQuestions: quiz.length,
      };
    })
    .filter((lesson) => !only || only.includes(lesson.slug))
    .sort((a, b) => a.slug.localeCompare(b.slug));
}
