/**
 * The browser Remotion renders with.
 *
 * This image already ships browsers for Playwright, so point at one instead of
 * letting Remotion download its own: renders stay offline and start instantly.
 *
 * It must be the headless *shell*, not the full `chrome` binary. Remotion
 * launches with the old headless flag, which current Chrome builds have removed.
 */
export const CHROMIUM =
  process.env.REMOTION_CHROMIUM ??
  '/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell';
