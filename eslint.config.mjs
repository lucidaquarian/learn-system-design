import shared from './packages/config/eslint.config.js';

/** Root-level lint for the scripts directory and repo config files. */
export default [
  ...shared,
  {
    ignores: ['apps/**', 'packages/**', '**/node_modules/**', '**/.next/**', '**/.turbo/**'],
  },
];
