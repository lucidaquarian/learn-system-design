#!/usr/bin/env tsx
/**
 * Screenshots pages of the running app, so a lesson can be reviewed as a reader
 * sees it rather than as a passing assertion.
 *
 *   pnpm shots                       home, placement, and every lesson
 *   pnpm shots consistent-hashing    one lesson
 *
 * Each page is captured at desktop and phone width, in both themes. Written
 * because a smoke test that asserts elements exist cannot tell you a widget's
 * panel has shrunk to five-pixel type — four real layout bugs were found this
 * way that the suite reported as passing.
 */
import { spawn, spawnSync } from 'node:child_process';
import { mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { getLessonSlugs } from '@course/content';
import { REPO_ROOT, WEB_DIR, repoPath } from './lib/paths';
import { info, step } from './lib/report';

const args = process.argv.slice(2);
const outDir = args.includes('--out')
  ? (args[args.indexOf('--out') + 1] as string)
  : join(REPO_ROOT, '.shots');
const slugs = args.filter((a) => !a.startsWith('--') && a !== outDir);
const port = Number(process.env.SHOTS_PORT ?? 3401);
const baseUrl = `http://127.0.0.1:${port}`;

const targets = slugs.length > 0 ? slugs : getLessonSlugs();
const paths = ['/', '/placement', ...targets.map((slug) => `/learn/${slug}`)];

step('building the web app');
const build = spawnSync('pnpm', ['exec', 'next', 'build'], { cwd: WEB_DIR, stdio: 'inherit' });
if (build.status !== 0) process.exit(build.status ?? 1);

step(`starting the app on ${baseUrl}`);
const server = spawn(
  'pnpm',
  ['exec', 'next', 'start', '--port', String(port), '--hostname', '127.0.0.1'],
  { cwd: WEB_DIR, stdio: 'ignore' },
);

const shutdown = () => server.kill('SIGTERM');
process.on('exit', shutdown);
process.on('SIGINT', () => {
  shutdown();
  process.exit(130);
});

async function waitForServer(): Promise<void> {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    try {
      const response = await fetch(baseUrl);
      if (response.ok) return;
    } catch {
      /* not up yet */
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error(`the app did not start on ${baseUrl}`);
}

// Wrapped rather than top-level await: tsx compiles this to CJS, where a
// top-level await is a hard transform error.
async function main(): Promise<void> {
  await waitForServer();

  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(outDir, { recursive: true });

  step(`capturing ${paths.length} page(s) at 2 widths x 2 themes`);
  const capture = spawnSync('node', ['e2e/capture.mjs', baseUrl, outDir, ...paths], {
    cwd: WEB_DIR,
    stdio: 'inherit',
  });

  shutdown();
  if (capture.status !== 0) process.exit(capture.status ?? 1);
  info(`screenshots in ${repoPath(outDir)}`);
}

main().catch((error) => {
  shutdown();
  console.error(error);
  process.exit(1);
});
