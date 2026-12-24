'use client';

import { createContext, useContext, useMemo, useRef, type ReactNode } from 'react';
import { usePalette } from '../theme/theme';
import { COMPACT_WIDTH, useElementWidth } from '../anim/measure';

export interface WidgetLayout {
  /** Measured container width, or null before first measurement. */
  width: number | null;
  /** True when the container is too narrow for a drawing-beside-panel layout. */
  compact: boolean;
}

const LayoutContext = createContext<WidgetLayout>({ width: null, compact: false });

/**
 * How much room the widget actually has. Widgets that place a stats panel
 * beside their drawing read `compact` and stack instead — without it, a 16:9
 * SVG scaled into a phone viewport renders its panel text at about five pixels.
 *
 * Always non-compact in presentation mode: a video frame is 1280 wide.
 */
export const useWidgetLayout = (): WidgetLayout => useContext(LayoutContext);

export interface WidgetFrameProps {
  /** The catalog id. Rendered as `data-widget` so the smoke test can assert a
   *  lesson's declared widgets actually mounted. */
  id: string;
  title: string;
  caption?: string;
  /** Interactive chrome — hidden when the widget is rendered into a video. */
  controls?: ReactNode;
  presentation?: boolean;
  /**
   * Either plain content, or a function of the measured layout.
   *
   * The function form exists because a widget builds its drawing in its *own*
   * render, which is outside this component's context provider — so reading the
   * layout through a hook there would always see the default. Taking it as an
   * argument closes that gap without every widget needing an inner component.
   */
  children: ReactNode | ((layout: WidgetLayout) => ReactNode);
  /** Aspect ratio of the drawing area, width / height. */
  ratio?: number;
  /** Aspect ratio to use once the container is compact. Taller, since a
   *  stacked widget needs vertical room. */
  compactRatio?: number;
}

/**
 * Consistent chrome around every widget: title, the SVG stage, an optional
 * control strip, and a caption. In `presentation` mode (i.e. inside a Remotion
 * composition) the controls and border are dropped so the widget composites
 * cleanly onto a video frame.
 */
export function WidgetFrame({
  id,
  title,
  caption,
  controls,
  presentation = false,
  children,
  ratio = 16 / 9,
  compactRatio = 3 / 4,
}: WidgetFrameProps) {
  const palette = usePalette();
  const frameRef = useRef<HTMLElement>(null);
  // Measured on the figure, not the drawing area, so the measurement does not
  // depend on the ratio it is about to decide.
  const width = useElementWidth(frameRef);
  const compact = width !== null && width < COMPACT_WIDTH;
  const layout = useMemo<WidgetLayout>(() => ({ width, compact }), [width, compact]);

  const render = (value: WidgetLayout): ReactNode =>
    typeof children === 'function' ? children(value) : children;

  // A video frame is 1280 wide, so presentation is never compact.
  if (presentation) return <>{render({ width: null, compact: false })}</>;

  /*
   * Chrome, not diagram. It takes the host page's ink and surfaces where they
   * exist and falls back to the palette when the kit is used on its own, so a
   * widget sits on a lesson page without looking pasted onto it. The drawing
   * area below keeps `palette.bg`, which has to match the diagram exactly.
   */
  const chrome = {
    border: `var(--app-border, ${palette.border})`,
    plate: `var(--app-plate, ${palette.surface})`,
    ink: `var(--app-ink, ${palette.text})`,
    inkMuted: `var(--app-ink-muted, ${palette.textMuted})`,
  };

  return (
    <figure
      ref={frameRef}
      data-widget={id}
      data-compact={compact ? 'true' : 'false'}
      style={{
        // Inherit the page's face; only the drawing inside needs the
        // render-deterministic stack.
        font: 'inherit',
        margin: '2rem 0',
        border: `1px solid ${chrome.border}`,
        borderRadius: 4,
        background: chrome.plate,
        overflow: 'hidden',
      }}
    >
      <figcaption
        style={{
          padding: '0.7rem 0.9rem',
          borderBottom: `1px solid ${chrome.border}`,
          fontSize: 13,
          fontWeight: 600,
          lineHeight: 1.45,
          color: chrome.ink,
        }}
      >
        {title}
      </figcaption>
      <div
        style={{
          width: '100%',
          aspectRatio: String(compact ? compactRatio : ratio),
          background: palette.bg,
        }}
      >
        <LayoutContext.Provider value={layout}>{render(layout)}</LayoutContext.Provider>
      </div>
      {controls ? (
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '0.6rem',
            alignItems: 'center',
            padding: '0.75rem 1rem',
            borderTop: `1px solid ${palette.border}`,
          }}
        >
          {controls}
        </div>
      ) : null}
      {caption ? (
        <p
          style={{
            margin: 0,
            padding: '0.7rem 0.9rem',
            borderTop: `1px solid ${chrome.border}`,
            fontSize: 13,
            lineHeight: 1.45,
            color: chrome.inkMuted,
          }}
        >
          {caption}
        </p>
      ) : null}
    </figure>
  );
}

export interface WidgetButtonProps {
  onClick: () => void;
  active?: boolean;
  children: ReactNode;
  title?: string;
}

export function WidgetButton({ onClick, active = false, children, title }: WidgetButtonProps) {
  const palette = usePalette();
  // The selected state is ink, not a hue — a coloured control beside a diagram
  // reads as part of the diagram.
  const ink = `var(--app-accent, ${palette.text})`;
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      style={{
        font: 'inherit',
        fontSize: 13,
        fontWeight: 500,
        lineHeight: 1.45,
        padding: '0.45rem 0.75rem',
        borderRadius: 3,
        cursor: 'pointer',
        border: `1px solid ${active ? ink : `var(--app-border-strong, ${palette.border})`}`,
        background: active ? ink : 'transparent',
        color: active ? `var(--app-on-accent, ${palette.bg})` : ink,
      }}
    >
      {children}
    </button>
  );
}
