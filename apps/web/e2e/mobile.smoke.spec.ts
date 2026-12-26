import { expect, test } from '@playwright/test';
import { smokeLessons } from './lessons';

const lessons = smokeLessons();
const first = lessons[0];
/**
 * The exercise only exists on staff-track lessons, and the first lesson in the
 * course is a foundations one — so this has to be picked out by track rather
 * than taken from the top of the list, or the rubric checks never run.
 */
const staffLesson = lessons.find((lesson) => lesson.tracks.includes('staff'));

/**
 * Phone-width checks. These exist because the desktop smoke test asserts that
 * elements are present, which is exactly what a widget whose panel has shrunk
 * to five-pixel type also does. Each one here corresponds to something that was
 * genuinely broken and would otherwise have been copied across every lesson.
 */
test.describe('mobile', () => {
  test('the course is navigable without the sidebar', async ({ page }) => {
    await page.goto('/');
    // The sidebar is hidden below lg, so the drawer is the only way through.
    await expect(page.locator('aside nav')).toBeHidden();

    const openNav = page.getByRole('button', { name: 'Course navigation' });
    await expect(openNav).toBeVisible();
    await openNav.click();

    const drawer = page.locator('#mobile-course-nav');
    await expect(drawer).toBeVisible();
    await expect(drawer.locator('a[href^="/learn/"]').first()).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(drawer).toHaveCount(0);
  });

  if (first) {
    test('widgets switch to their compact layout', async ({ page }) => {
      await page.goto(`/learn/${first.slug}`);
      for (const widget of first.widgets) {
        const figure = page.locator(`[data-widget="${widget}"]`);
        await expect(figure).toHaveAttribute('data-compact', 'true');
      }
    });

    test('nothing overflows the viewport horizontally', async ({ page }) => {
      await page.goto(`/learn/${first.slug}`);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, 'page should not scroll sideways on a phone').toBeLessThanOrEqual(1);
    });
  }

  if (staffLesson) {
    test('the rubric renders as cards, not a cramped table', async ({ page, context }) => {
      await context.addCookies([
        {
          name: 'course_track',
          value: 'staff',
          url: `http://127.0.0.1:${process.env.SMOKE_PORT ?? 3210}`,
        },
      ]);
      await page.goto(`/learn/${staffLesson.slug}`);

      const exercise = page.locator('#exercise');
      await expect(exercise.locator('table')).toBeHidden();
      await expect(exercise.locator('ol > li')).toHaveCount(5);
    });
  }
});
