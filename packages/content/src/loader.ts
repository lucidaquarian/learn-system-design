import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import matter from 'gray-matter';
import { parse as parseYaml } from 'yaml';
import {
  lessonFrontmatterSchema,
  modulesFileSchema,
  glossaryFileSchema,
  quizSchema,
  parseExercise,
  normalizeTerm,
  type Exercise,
  type LessonFrontmatter,
  type Module,
  type Quiz,
} from '@course/content-schema';
import {
  EXERCISES_DIR,
  GLOSSARY_DIR,
  LESSONS_DIR,
  MODULES_FILE,
  QUIZZES_DIR,
  contentPath,
} from './paths';

export interface LoadedLesson {
  frontmatter: LessonFrontmatter;
  body: string;
  file: string;
}

export const lessonFiles = (): string[] =>
  existsSync(LESSONS_DIR)
    ? readdirSync(LESSONS_DIR)
        .filter((f) => f.endsWith('.mdx'))
        .sort()
    : [];

/** Reads and validates one lesson's frontmatter. Throws with the file path. */
export function loadLesson(fileName: string): LoadedLesson {
  const file = join(LESSONS_DIR, fileName);
  const raw = readFileSync(file, 'utf8');
  const { data, content } = matter(raw);
  const result = lessonFrontmatterSchema.safeParse(data);
  if (!result.success) {
    const issues = result.error.issues
      .map((i) => `    ${i.path.join('.') || '(root)'}: ${i.message}`)
      .join('\n');
    throw new Error(`invalid frontmatter in ${contentPath(file)}\n${issues}`);
  }
  return { frontmatter: result.data, body: content, file };
}

export function loadAllLessons(): LoadedLesson[] {
  return lessonFiles().map(loadLesson);
}

export function loadModules(): Module[] {
  if (!existsSync(MODULES_FILE)) throw new Error(`missing ${contentPath(MODULES_FILE)}`);
  return modulesFileSchema.parse(parseYaml(readFileSync(MODULES_FILE, 'utf8')));
}

export interface MergedGlossary {
  /** normalised term -> definition */
  terms: Map<string, string>;
  /** normalised term -> fragment file it came from */
  sources: Map<string, string>;
  conflicts: string[];
}

/**
 * Merges glossary/<fragment>.yaml files. Module workers each own one fragment,
 * so the merge is where a term defined twice with different wording surfaces.
 */
export function loadGlossary(): MergedGlossary {
  const terms = new Map<string, string>();
  const sources = new Map<string, string>();
  const conflicts: string[] = [];
  if (!existsSync(GLOSSARY_DIR)) return { terms, sources, conflicts };

  for (const file of readdirSync(GLOSSARY_DIR)
    .filter((f) => f.endsWith('.yaml'))
    .sort()) {
    const parsed = parseYaml(readFileSync(join(GLOSSARY_DIR, file), 'utf8')) ?? {};
    const fragment = glossaryFileSchema.parse(parsed);
    for (const [term, definition] of Object.entries(fragment)) {
      const key = normalizeTerm(term);
      const existing = terms.get(key);
      if (existing && existing !== definition) {
        conflicts.push(`"${term}" is defined differently in ${sources.get(key)} and ${file}`);
        continue;
      }
      terms.set(key, definition);
      sources.set(key, file);
    }
  }
  return { terms, sources, conflicts };
}

export function loadQuiz(fileName: string): Quiz {
  const file = join(QUIZZES_DIR, fileName);
  if (!existsSync(file)) throw new Error(`missing quiz ${contentPath(file)}`);
  return quizSchema.parse(JSON.parse(readFileSync(file, 'utf8')));
}

export function loadExercise(fileName: string): Exercise {
  const file = join(EXERCISES_DIR, fileName);
  if (!existsSync(file)) throw new Error(`missing exercise ${contentPath(file)}`);
  return parseExercise(readFileSync(file, 'utf8'));
}

/**
 * Counts prose words in an MDX body: the narration a learner actually reads.
 * Import statements, JSX blocks, fenced code, and markdown punctuation are
 * excluded so a lesson cannot hit its word budget with markup.
 */
export function countScriptWords(body: string): number {
  const prose = body
    .replace(/^import\s.+$/gm, '')
    .replace(/^export\s.+$/gm, '')
    .replace(/```[\s\S]*?```/g, '')
    .replace(/`[^`]*`/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/^[|].*$/gm, '')
    .replace(/[#>*_~-]/g, ' ');
  return prose.split(/\s+/).filter((w) => /[a-zA-Z0-9]/.test(w)).length;
}

/** Which catalog widgets a lesson body actually renders, as `<Widget ... />`. */
export function widgetsUsedInBody(body: string): Set<string> {
  const used = new Set<string>();
  for (const match of body.matchAll(/<([A-Z][A-Za-z0-9]*)[\s/>]/g)) {
    const name = match[1];
    if (name) used.add(name);
  }
  return used;
}
