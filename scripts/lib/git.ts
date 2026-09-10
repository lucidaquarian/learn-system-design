import { execFileSync } from 'node:child_process';
import { REPO_ROOT } from './paths';

const git = (args: string[]): string =>
  execFileSync('git', args, { cwd: REPO_ROOT, encoding: 'utf8' }).trim();

/** The branch this work is compared against when resolving `--changed`. */
export const baseRef = (): string => {
  const configured = process.env.COURSE_BASE_REF;
  if (configured) return configured;
  for (const candidate of ['origin/master', 'master', 'origin/main', 'main']) {
    try {
      git(['rev-parse', '--verify', candidate]);
      return candidate;
    } catch {
      /* try the next candidate */
    }
  }
  return 'HEAD';
};

/** Files changed on this branch, including uncommitted work. */
export function changedFiles(): string[] {
  const base = baseRef();
  const files = new Set<string>();
  try {
    const mergeBase = base === 'HEAD' ? 'HEAD' : git(['merge-base', 'HEAD', base]);
    for (const file of git(['diff', '--name-only', mergeBase, 'HEAD']).split('\n')) {
      if (file) files.add(file);
    }
  } catch {
    /* a fresh repo with no base ref: fall back to the working tree only */
  }
  for (const file of git(['status', '--porcelain']).split('\n')) {
    const path = file.slice(3).trim();
    if (path) files.add(path.includes(' -> ') ? (path.split(' -> ')[1] as string) : path);
  }
  return [...files];
}

/**
 * Lesson slugs touched on this branch. A change to a lesson's MDX, quiz,
 * exercise, or composition all count as touching that lesson, which is what
 * `pnpm render --changed` and the smoke gate key off.
 */
export function changedSlugs(): string[] {
  const slugs = new Set<string>();
  for (const file of changedFiles()) {
    const mdx = file.match(/^packages\/content\/lessons\/([a-z0-9-]+)\.mdx$/);
    if (mdx?.[1]) slugs.add(mdx[1]);
    const quiz = file.match(/^packages\/content\/quizzes\/([a-z0-9-]+)\.quiz\.json$/);
    if (quiz?.[1]) slugs.add(quiz[1]);
    const exercise = file.match(/^packages\/content\/exercises\/([a-z0-9-]+)\.exercise\.md$/);
    if (exercise?.[1]) slugs.add(exercise[1]);
    const composition = file.match(/^packages\/animations\/src\/compositions\/([a-z0-9-]+)\//);
    if (composition?.[1]) slugs.add(composition[1]);
  }
  return [...slugs].sort();
}

/** True when shared visual code changed, which invalidates every render. */
export function sharedVisualsChanged(): boolean {
  return changedFiles().some(
    (file) =>
      file.startsWith('packages/diagram-kit/src/') ||
      file.startsWith('packages/animations/src/lib/'),
  );
}
