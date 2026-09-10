/**
 * The course's visual vocabulary. Every diagram in every video and every widget
 * draws its colours from here, so "cache" is the same amber in lesson 3 and in
 * lesson 97. Values are concrete hex strings rather than CSS variables because
 * Remotion renders these components outside the web app's stylesheet.
 */
export interface Palette {
  bg: string;
  surface: string;
  surfaceAlt: string;
  border: string;
  text: string;
  textMuted: string;
  /** Semantic node colours — one hue per concept, used course-wide. */
  client: string;
  compute: string;
  data: string;
  cache: string;
  queue: string;
  route: string;
  edge: string;
  /** State colours. */
  accent: string;
  ok: string;
  warn: string;
  danger: string;
  packet: string;
  grid: string;
}

export const darkPalette: Palette = {
  bg: '#0b1020',
  surface: '#151c30',
  surfaceAlt: '#1f2942',
  border: '#313d5c',
  text: '#e8ecf7',
  textMuted: '#96a1bd',
  client: '#5aa9ff',
  compute: '#4ade80',
  data: '#c084fc',
  cache: '#fbbf24',
  queue: '#2dd4bf',
  route: '#818cf8',
  edge: '#f472b6',
  accent: '#38bdf8',
  ok: '#4ade80',
  warn: '#fbbf24',
  danger: '#f87171',
  packet: '#38bdf8',
  grid: '#1c2740',
};

export const lightPalette: Palette = {
  bg: '#ffffff',
  surface: '#f6f8fc',
  surfaceAlt: '#eaeff8',
  border: '#cbd5e6',
  text: '#111827',
  textMuted: '#586179',
  client: '#1d6fd6',
  compute: '#15803d',
  data: '#7c3aed',
  cache: '#b45309',
  queue: '#0d9488',
  route: '#4f46e5',
  edge: '#be185d',
  accent: '#0369a1',
  ok: '#15803d',
  warn: '#b45309',
  danger: '#dc2626',
  packet: '#0369a1',
  grid: '#e5eaf3',
};

export type ThemeMode = 'light' | 'dark';

export const paletteFor = (mode: ThemeMode): Palette =>
  mode === 'dark' ? darkPalette : lightPalette;

/** Node kinds share a colour token so shapes stay semantically colour-coded. */
export const NODE_KINDS = ['client', 'compute', 'data', 'cache', 'queue', 'route', 'edge'] as const;
export type NodeKind = (typeof NODE_KINDS)[number];

export const colorForKind = (palette: Palette, kind: NodeKind): string => palette[kind];

/** Adds an alpha channel to a #rrggbb token. */
export const withAlpha = (hex: string, alpha: number): string => {
  const a = Math.round(Math.max(0, Math.min(1, alpha)) * 255)
    .toString(16)
    .padStart(2, '0');
  return `${hex}${a}`;
};
