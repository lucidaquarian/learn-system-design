'use client';

import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { paletteFor, type Palette, type ThemeMode } from './palette';

interface DiagramTheme {
  mode: ThemeMode;
  palette: Palette;
  /** Canonical video canvas. Widgets use their own viewBox but share the ratio. */
  fps: number;
}

const DEFAULT_MODE: ThemeMode = 'dark';

const ThemeContext = createContext<DiagramTheme>({
  mode: DEFAULT_MODE,
  palette: paletteFor(DEFAULT_MODE),
  fps: 30,
});

export interface DiagramThemeProviderProps {
  mode?: ThemeMode;
  fps?: number;
  children: ReactNode;
}

/**
 * Supplies concrete colours to every diagram primitive. `mode` is passed in
 * explicitly (from a cookie on the web, from the composition in Remotion) so
 * server and client always agree and hydration never flips a fill colour.
 */
export function DiagramThemeProvider({
  mode = DEFAULT_MODE,
  fps = 30,
  children,
}: DiagramThemeProviderProps) {
  const value = useMemo(() => ({ mode, palette: paletteFor(mode), fps }), [mode, fps]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export const useDiagramTheme = (): DiagramTheme => useContext(ThemeContext);
export const usePalette = (): Palette => useContext(ThemeContext).palette;
