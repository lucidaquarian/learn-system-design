/**
 * Screenshots a lesson page across viewports and themes. Driven by
 * `pnpm shots <slug>`; lives here so it resolves @playwright/test from the web
 * workspace.
 *
 * Usage: node e2e/capture.mjs <baseUrl> <outDir> <path> [<path> ...]
 */
import { chromium } from '@playwright/test';
import { existsSync, mkdirSync } from 'node:fs';

const [baseUrl, outDir, ...paths] = process.argv.slice(2);
mkdirSync(outDir, { recursive: true });

const PROVIDED_CHROMIUM = process.env.PLAYWRIGHT_CHROMIUM_PATH ?? '/opt/pw-browsers/chromium';
const VIEWPORTS = [
  { name: 'desktop', width: 1280, height: 900 },
  { name: 'mobile', width: 390, height: 844 },
];

const browser = await chromium.launch(
  existsSync(PROVIDED_CHROMIUM) ? { executablePath: PROVIDED_CHROMIUM } : {},
);

for (const viewport of VIEWPORTS) {
  for (const theme of ['dark', 'light']) {
    const context = await browser.newContext({
      viewport: { width: viewport.width, height: viewport.height },
    });
    // Staff track, so the exercise and its rubric are on the page.
    await context.addCookies([
      { name: 'course_theme', value: theme, url: baseUrl },
      { name: 'course_track', value: 'staff', url: baseUrl },
    ]);
    const page = await context.newPage();

    for (const path of paths) {
      const slug = path.replace(/^\/+|\/+$/g, '').replace(/\//g, '-') || 'home';
      await page.goto(baseUrl + path, { waitUntil: 'networkidle' });
      const file = `${outDir}/${slug}-${viewport.name}-${theme}.png`;
      await page.screenshot({ path: file, fullPage: true });
      console.log(`  ${file}`);
    }
    await context.close();
  }
}

await browser.close();
