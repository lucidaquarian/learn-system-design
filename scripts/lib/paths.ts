import { fileURLToPath } from 'node:url';
import { dirname, join, relative } from 'node:path';

export const REPO_ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');

export const CONTENT_DIR = join(REPO_ROOT, 'packages', 'content');
export const LESSONS_DIR = join(CONTENT_DIR, 'lessons');
export const QUIZZES_DIR = join(CONTENT_DIR, 'quizzes');
export const EXERCISES_DIR = join(CONTENT_DIR, 'exercises');
export const GLOSSARY_DIR = join(CONTENT_DIR, 'glossary');
export const MODULES_FILE = join(CONTENT_DIR, 'modules.yaml');

export const ANIMATIONS_DIR = join(REPO_ROOT, 'packages', 'animations');
export const COMPOSITIONS_DIR = join(ANIMATIONS_DIR, 'src', 'compositions');
export const REGISTRY_FILE = join(COMPOSITIONS_DIR, 'registry.generated.ts');
export const REMOTION_ENTRY = join(ANIMATIONS_DIR, 'src', 'index.ts');

export const WEB_DIR = join(REPO_ROOT, 'apps', 'web');
export const VIDEO_OUT_DIR = join(WEB_DIR, 'public', 'videos');

export const WIDGETS_DIR = join(REPO_ROOT, 'packages', 'diagram-kit', 'src', 'widgets');
export const PROGRESS_DIR = join(REPO_ROOT, 'progress');

export const repoPath = (absolute: string): string => relative(REPO_ROOT, absolute);
export const DIAGRAM_KIT_DIR = join(REPO_ROOT, 'packages', 'diagram-kit');
export const PROGRESS_FILE = join(REPO_ROOT, 'PROGRESS.md');
