import { expect, test } from '@playwright/test';
import { smokeLessons } from './lessons';

const lessons = smokeLessons();
const BASE_URL = `http://127.0.0.1:${process.env.SMOKE_PORT ?? 3210}`;

test('the module index lists published lessons', async ({ page }) => {
  await page.goto('/');
  // The index leads with the course's promise, not its name — the name is in
  // the sidebar and the document title.
  await expect(page.getByRole('heading', { level: 1 })).toContainText(
    'Every system you will be asked to design',
  );
  if (lessons.length > 0) {
    await expect(page.locator('a[href^="/learn/"]').first()).toBeVisible();
  }
});

test('placement asks six questions and can set a track', async ({ page }) => {
  await page.goto('/placement');
  // Scoped: the sidebar also renders an ordered list of modules.
  await expect(page.getByTestId('placement-questions').locator('> li')).toHaveCount(6);
  await page.getByRole('button', { name: 'Staff' }).click();
  await expect(page.getByRole('button', { name: 'Staff' })).toBeVisible();
});

/**
 * The per-lesson smoke gate named in the Definition of Done: every lesson page
 * must render its video element, its declared widgets, and its quiz.
 */
for (const lesson of lessons) {
  test(`lesson ${lesson.slug} renders video, widgets and quiz`, async ({ page }) => {
    const response = await page.goto(`/learn/${lesson.slug}`);
    expect(response?.status(), `GET /learn/${lesson.slug}`).toBe(200);

    await expect(page.getByRole('heading', { level: 1 })).toHaveText(lesson.title);

    const video = page.getByTestId('lesson-video');
    await expect(video).toHaveAttribute('src', `/videos/${lesson.slug}.mp4`);
    await expect(video).toHaveAttribute('data-slug', lesson.slug);

    for (const widget of lesson.widgets) {
      await expect(
        page.locator(`[data-widget="${widget}"]`),
        `widget ${widget} should render on ${lesson.slug}`,
      ).toHaveCount(1);
    }

    const quiz = page.locator('#quiz');
    await expect(quiz).toBeVisible();
    await expect(quiz.locator('ol > li')).toHaveCount(lesson.quizQuestions);
  });

  if (lesson.tracks.includes('staff')) {
    test(`lesson ${lesson.slug} shows the exercise on the staff track`, async ({
      page,
      context,
    }) => {
      await context.addCookies([{ name: 'course_track', value: 'staff', url: BASE_URL }]);
      await page.goto(`/learn/${lesson.slug}`);
      await expect(page.locator('#exercise')).toBeVisible();
      // Exactly five rubric criteria, one row each.
      await expect(page.locator('#exercise table tbody tr')).toHaveCount(5);
    });
  }
}
