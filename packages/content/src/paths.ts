import { fileURLToPath } from 'node:url';
import { dirname, join, relative } from 'node:path';

/** packages/content — resolved from this module so cwd never matters. */
export const CONTENT_ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

export const LESSONS_DIR = join(CONTENT_ROOT, 'lessons');
export const QUIZZES_DIR = join(CONTENT_ROOT, 'quizzes');
export const EXERCISES_DIR = join(CONTENT_ROOT, 'exercises');
export const GLOSSARY_DIR = join(CONTENT_ROOT, 'glossary');
export const MODULES_FILE = join(CONTENT_ROOT, 'modules.yaml');

export const contentPath = (absolute: string): string =>
  join('packages/content', relative(CONTENT_ROOT, absolute));
