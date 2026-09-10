#!/usr/bin/env tsx
/**
 * The local CI gate. This is the only gate — there is no GitHub Actions
 * workflow in this repository and none should be added.
 *
 * Runs in order and fails fast:
 *   1. lint
 *   2. typecheck
 *   3. unit tests (Vitest)
 *   4. gen:compositions + pnpm validate
 *   5. pnpm render --changed
 *   6. pnpm validate --require-video, so a lesson cannot pass without its MP4
 *   7. Playwright smoke test for every lesson touched on this branch
 *
 * Wired to a Husky pre-push hook, so a push is impossible without a pass.
 */
/* eslint-disable no-console */
import { spawnSync } from 'node:child_process';
import { REPO_ROOT } from './lib/paths';
import { changedSlugs, sharedVisualsChanged } from './lib/git';
import { color, heading, info, step } from './lib/report';

interface Stage {
  name: string;
  command: string;
  args: string[];
  /** Returns a reason to skip, or null to run. */
  skip?: () => string | null;
}

const slugs = changedSlugs();
const renderEverything = sharedVisualsChanged();
const nothingToRender = slugs.length === 0 && !renderEverything;

const stages: Stage[] = [
  { name: 'lint', command: 'pnpm', args: ['run', 'lint'] },
  { name: 'typecheck', command: 'pnpm', args: ['run', 'typecheck'] },
  { name: 'test', command: 'pnpm', args: ['exec', 'vitest', 'run'] },
  { name: 'gen:compositions', command: 'pnpm', args: ['run', 'gen:compositions'] },
  { name: 'validate', command: 'pnpm', args: ['run', 'validate'] },
  {
    name: 'render --changed',
    command: 'pnpm',
    args: ['run', 'render', '--changed'],
    skip: () => (nothingToRender ? 'no lesson content changed on this branch' : null),
  },
  {
    name: 'validate --require-video',
    command: 'pnpm',
    args: ['run', 'validate', '--require-video'],
    skip: () => (nothingToRender ? 'nothing rendered' : null),
  },
  {
    name: 'smoke',
    command: 'pnpm',
    args: ['run', 'smoke', ...(renderEverything ? ['--all'] : ['--changed'])],
    skip: () => (nothingToRender ? 'no lesson pages changed' : null),
  },
];

const results: { name: string; status: 'pass' | 'skip'; seconds: number }[] = [];
const startedAll = Date.now();

for (const stage of stages) {
  const reason = stage.skip?.();
  if (reason) {
    info(`skip  ${stage.name} (${reason})`);
    results.push({ name: stage.name, status: 'skip', seconds: 0 });
    continue;
  }

  heading(`ci: ${stage.name}`);
  const started = Date.now();
  const result = spawnSync(stage.command, stage.args, {
    cwd: REPO_ROOT,
    stdio: 'inherit',
    env: process.env,
  });
  const seconds = (Date.now() - started) / 1000;

  if (result.status !== 0) {
    console.log(
      `\n${color.red(color.bold('FAIL pnpm run ci'))} ${color.red(`stage "${stage.name}" exited ${result.status}`)}`,
    );
    for (const done of results) console.log(`  ${done.status}  ${done.name}`);
    console.log(`  fail  ${stage.name}`);
    process.exit(result.status ?? 1);
  }
  results.push({ name: stage.name, status: 'pass', seconds });
}

heading('ci summary');
for (const result of results) {
  const timing = result.seconds > 0 ? ` (${result.seconds.toFixed(1)}s)` : '';
  console.log(`  ${result.status}  ${result.name}${timing}`);
}
if (slugs.length > 0) step(`lessons touched: ${slugs.join(', ')}`);
console.log(
  `\n${color.green(color.bold('PASS pnpm run ci'))} in ${((Date.now() - startedAll) / 1000).toFixed(1)}s`,
);
