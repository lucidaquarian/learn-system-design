import type { ReactNode } from 'react';
import { withAlpha } from '../theme/palette';
import { usePalette } from '../theme/theme';
import { FONT, STROKE } from './tokens';

export interface RegionProps {
  x: number;
  y: number;
  width: number;
  height: number;
  label?: string;
  color?: string;
  opacity?: number;
  /** Solid border reads as a hard boundary (a datacentre, a tenant). */
  solid?: boolean;
  children?: ReactNode;
}

/** A boundary: availability zone, region, tenant, team, trust boundary.
 *  `x`/`y` are the top-left corner, unlike node primitives. */
export function Region({
  x,
  y,
  width,
  height,
  label,
  color,
  opacity = 1,
  solid = false,
  children,
}: RegionProps) {
  const palette = usePalette();
  const stroke = color ?? palette.border;
  return (
    <g opacity={opacity}>
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        rx={14}
        fill={withAlpha(stroke, 0.07)}
        stroke={stroke}
        strokeWidth={STROKE.thin}
        strokeDasharray={solid ? undefined : '8 7'}
      />
      {/* The label renders as the caller wrote it. Sentence case is the house
          rule for every label and heading, boundary captions included, so this
          must not re-case what it is handed. */}
      {label ? (
        <text x={x + 16} y={y + 22} fontSize={FONT.sublabel} fontWeight={600} fill={stroke}>
          {label}
        </text>
      ) : null}
      {children}
    </g>
  );
}
