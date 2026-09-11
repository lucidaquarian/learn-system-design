'use client';

import { createContext, useContext, useMemo, useRef, type ReactNode } from 'react';
import { usePalette } from '../theme/theme';
import { FONT_STACK } from '../primitives/tokens';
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

  return (
    <figure
      ref={frameRef}
      data-widget={id}
      data-compact={compact ? 'true' : 'false'}
      style={{
        fontFamily: FONT_STACK,
        margin: '2rem 0',
        border: `1px solid ${palette.border}`,
        borderRadius: 14,
        background: palette.surface,
        overflow: 'hidden',
      }}
    >
      <figcaption
        style={{
          padding: '0.75rem 1rem',
          borderBottom: `1px solid ${palette.border}`,
          fontSize: 13,
          fontWeight: 600,
          letterSpacing: 0.3,
          color: palette.textMuted,
          textTransform: 'uppercase',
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
            padding: '0.75rem 1rem',
            borderTop: `1px solid ${palette.border}`,
            fontSize: 14,
            lineHeight: 1.55,
            color: palette.textMuted,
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
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      style={{
        font: 'inherit',
        fontSize: 13,
        fontWeight: 600,
        padding: '0.4rem 0.8rem',
        borderRadius: 8,
        cursor: 'pointer',
        border: `1px solid ${active ? palette.accent : palette.border}`,
        background: active ? palette.accent : palette.surfaceAlt,
        color: active ? palette.bg : palette.text,
      }}
    >
      {children}
    </button>
  );
}
