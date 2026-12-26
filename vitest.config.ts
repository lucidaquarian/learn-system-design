import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: [
      'packages/**/*.test.ts',
      'packages/**/*.test.tsx',
      'scripts/**/*.test.ts',
      // apps/web, for logic that does not need a Next.js runtime to exercise.
      // Playwright owns anything that renders — see apps/web/e2e.
      'apps/**/*.test.ts',
    ],
    exclude: ['**/node_modules/**', '**/dist/**', '**/.next/**'],
    environment: 'node',
    passWithNoTests: false,
  },
});
