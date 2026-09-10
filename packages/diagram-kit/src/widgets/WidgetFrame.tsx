'use client';

import type { ReactNode } from 'react';
import { usePalette } from '../theme/theme';
import { FONT_STACK } from '../primitives/tokens';

export interface WidgetFrameProps {
  /** The catalog id. Rendered as `data-widget` so the smoke test can assert a
   *  lesson's declared widgets actually mounted. */
  id: string;
  title: string;
  caption?: string;
  /** Interactive chrome — hidden when the widget is rendered into a video. */
  controls?: ReactNode;
  presentation?: boolean;
  children: ReactNode;
  /** Aspect ratio of the drawing area, width / height. */
  ratio?: number;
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
}: WidgetFrameProps) {
  const palette = usePalette();

  if (presentation) return <>{children}</>;

  return (
    <figure
      data-widget={id}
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
      <div style={{ width: '100%', aspectRatio: String(ratio), background: palette.bg }}>
        {children}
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
