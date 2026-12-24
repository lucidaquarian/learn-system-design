'use client';

import { useEffect, useState, type RefObject } from 'react';

/**
 * The rendered width of an element, or null before it has been measured.
 *
 * Null on the server and on the first client render, so server and client agree
 * and hydration never sees a different layout. The real width arrives in an
 * effect, after which a widget may switch to its compact form.
 */
export function useElementWidth(ref: RefObject<HTMLElement | null>): number | null {
  const [width, setWidth] = useState<number | null>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (typeof ResizeObserver === 'undefined') {
      setWidth(element.getBoundingClientRect().width);
      return;
    }
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry) setWidth(entry.contentRect.width);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);

  return width;
}

/**
 * Below this, a widget's side panel becomes unreadable next to its drawing and
 * the widget should stack instead. Measured against the widget's own container
 * rather than the viewport, so a widget in a narrow column behaves correctly on
 * a wide screen.
 */
export const COMPACT_WIDTH = 560;
