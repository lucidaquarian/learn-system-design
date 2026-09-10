import type { ReactNode } from 'react';
import { usePalette } from '../theme/theme';
import { FONT_STACK } from './tokens';

export interface StageProps {
  width?: number;
  height?: number;
  children: ReactNode;
  /** Draws the themed background rect. Off when composited over another layer. */
  background?: boolean;
  className?: string;
  title?: string;
}

/**
 * The root SVG for any diagram. Fixed viewBox so a composition and a web widget
 * that share a layout are pixel-identical apart from scale.
 */
export function Stage({
  width = 1280,
  height = 720,
  children,
  background = true,
  className,
  title,
}: StageProps) {
  const palette = usePalette();
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width="100%"
      height="100%"
      role="img"
      aria-label={title}
      className={className}
      style={{ fontFamily: FONT_STACK, display: 'block' }}
      xmlns="http://www.w3.org/2000/svg"
    >
      {title ? <title>{title}</title> : null}
      {background ? <rect x={0} y={0} width={width} height={height} fill={palette.bg} /> : null}
      {children}
    </svg>
  );
}
