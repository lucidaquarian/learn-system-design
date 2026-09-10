'use client';

import type { ReactNode } from 'react';
import { DiagramThemeProvider, type ThemeMode } from '@course/diagram-kit';

/** Bridges the server-read theme cookie into diagram-kit's colour context. */
export function ThemeRoot({ mode, children }: { mode: ThemeMode; children: ReactNode }) {
  return <DiagramThemeProvider mode={mode}>{children}</DiagramThemeProvider>;
}
