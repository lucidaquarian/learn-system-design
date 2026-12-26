#!/usr/bin/env tsx
/**
 * Builds the web app and runs the Playwright smoke test.
 *
 *   pnpm smoke                 every lesson
 *   pnpm smoke --changed       only lessons touched on this branch
 *   pnpm smoke <slug> [<slug>] specific lessons
 *
 * The build is skipped when a current .next output already exists and no app
 * or content file has changed since it was written.
 */
import { execFileSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { existsSync, statSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { REPO_ROOT, WEB_DIR, LESSONS_DIR } from './lib/paths';
import { changedSlugs } from './lib/git';
import { info, step } from './lib/report';

const args = process.argv.slice(2);

/**
 * The smoke test runs a genuine production build, and `apps/web/lib/auth.ts`
 * refuses to load in production without `AUTH_SECRET` rather than sign session
 * JWTs with the committed development fallback. So the harness supplies one,
 * exactly as a deployment must. A throwaway value per run: nothing to commit,
 * and every run starts from a cookie jar no earlier run can have signed.
 */
const authEnv = {
  AUTH_SECRET: process.env.AUTH_SECRET || randomBytes(32).toString('base64'),
};

function resolveSlugs(): string[] | null {
  if (args.includes('--all')) return null;
  if (args.includes('--changed')) return changedSlugs();
  const explicit = args.filter((a) => !a.startsWith('--'));
  return explicit.length > 0 ? explicit : null;
}

/** True when .next is newer than every app and content source file. */
function buildIsFresh(): boolean {
  const buildId = join(WEB_DIR, '.next', 'BUILD_ID');
  if (!existsSync(buildId)) return false;
  const builtAt = statSync(buildId).mtimeMs;

  const newestIn = (dir: string, depth = 6): number => {
    if (!existsSync(dir) || depth === 0) return 0;
    let newest = 0;
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (entry.name === 'node_modules' || entry.name === '.next' || entry.name.startsWith('.'))
        continue;
      const path = join(dir, entry.name);
      newest = Math.max(
        newest,
        entry.isDirectory() ? newestIn(path, depth - 1) : statSync(path).mtimeMs,
      );
    }
    return newest;
  };

  const newestSource = Math.max(
    newestIn(join(WEB_DIR, 'app')),
    newestIn(join(WEB_DIR, 'components')),
    newestIn(join(WEB_DIR, 'lib')),
    newestIn(join(REPO_ROOT, 'packages', 'diagram-kit', 'src')),
    newestIn(join(REPO_ROOT, 'packages', 'content')),
    newestIn(LESSONS_DIR),
  );
  return builtAt > newestSource;
}

function run(command: string, commandArgs: string[], env: NodeJS.ProcessEnv = {}): void {
  execFileSync(command, commandArgs, {
    cwd: WEB_DIR,
    stdio: 'inherit',
    env: { ...process.env, ...env },
  });
}

const slugs = resolveSlugs();

if (buildIsFresh() && !args.includes('--force-build')) {
  info('reusing existing .next build');
} else {
  step('building the web app');
  run('pnpm', ['exec', 'next', 'build'], authEnv);
}

step(slugs ? `smoke testing ${slugs.join(', ')}` : 'smoke testing every lesson');
// Playwright's webServer inherits this, so `next start` gets the same secret.
run('pnpm', ['exec', 'playwright', 'test'], {
  ...authEnv,
  ...(slugs ? { SMOKE_SLUGS: slugs.join(',') } : {}),
});
