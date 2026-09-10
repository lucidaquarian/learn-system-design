/** Shared geometry so every diagram in the course lines up on the same grid. */
export const NODE = { width: 124, height: 74, radius: 10 } as const;
export const DB = { width: 108, height: 88, ellipseRy: 13 } as const;
export const STROKE = { thin: 1.5, base: 2, thick: 3 } as const;

/**
 * A system font stack rather than a bundled webfont: Remotion renders in a
 * headless Chromium with no network, so anything not installed silently falls
 * back and shifts every caption. See DECISIONS.md (D-005).
 */
export const FONT_STACK =
  "system-ui, -apple-system, 'Segoe UI', Roboto, 'DejaVu Sans', Helvetica, Arial, sans-serif";
export const MONO_STACK = "ui-monospace, 'DejaVu Sans Mono', Menlo, Consolas, monospace";

export const FONT = {
  caption: 15,
  label: 15,
  sublabel: 12,
  title: 30,
  heading: 20,
  small: 11,
} as const;
