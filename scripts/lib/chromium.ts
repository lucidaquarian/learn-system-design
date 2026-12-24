import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const BROWSER_ROOT = process.env.PLAYWRIGHT_BROWSERS_PATH ?? '/opt/pw-browsers';

/**
 * Layouts Playwright has used for the headless shell, newest first. Both the
 * directory name and the binary name have changed across builds.
 */
const SHELL_LAYOUTS = [
  ['chrome-headless-shell-linux64', 'chrome-headless-shell'],
  ['chrome-linux', 'headless_shell'],
] as const;

/**
 * The browser Remotion renders with, discovered rather than pinned.
 *
 * This image ships browsers for Playwright, so pointing at one keeps renders
 * offline and instant. It must be the headless *shell*, not the full `chrome`
 * binary: Remotion launches with the old headless flag, which current Chrome
 * builds have removed.
 *
 * The build number is found at runtime because it is not stable. A pinned path
 * (`chromium_headless_shell-1194/chrome-linux/headless_shell`) broke outright
 * when this environment was rebuilt on build 1243, which also renamed both the
 * directory and the binary — see DECISIONS.md D-023.
 */
function findHeadlessShell(): string | null {
  if (!existsSync(BROWSER_ROOT)) return null;

  const candidates = readdirSync(BROWSER_ROOT)
    .filter((name) => name.startsWith('chromium_headless_shell-'))
    // Highest build number first, so a rebuilt image prefers the newest.
    .sort((a, b) => Number(b.split('-').pop()) - Number(a.split('-').pop()));

  for (const dir of candidates) {
    for (const [subdir, binary] of SHELL_LAYOUTS) {
      const path = join(BROWSER_ROOT, dir, subdir, binary);
      if (existsSync(path)) return path;
    }
  }
  return null;
}

/**
 * Empty string when no shell is found, which the render script treats as
 * "let Remotion resolve its own browser" rather than failing outright.
 */
export const CHROMIUM = process.env.REMOTION_CHROMIUM ?? findHeadlessShell() ?? '';

/** The full browser, for Playwright. Same discovery problem, same fix. */
export function findPlaywrightChromium(): string | null {
  const symlink = join(BROWSER_ROOT, 'chromium');
  if (existsSync(symlink)) return symlink;

  const candidates = readdirSync(BROWSER_ROOT)
    .filter((name) => name.startsWith('chromium-'))
    .sort((a, b) => Number(b.split('-').pop()) - Number(a.split('-').pop()));

  for (const dir of candidates) {
    for (const subdir of ['chrome-linux64', 'chrome-linux']) {
      const path = join(BROWSER_ROOT, dir, subdir, 'chrome');
      if (existsSync(path)) return path;
    }
  }
  return null;
}
