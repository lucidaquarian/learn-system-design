import { usePalette } from '../theme/theme';
import { FONT, MONO_STACK } from './tokens';

export interface LabelProps {
  x: number;
  y: number;
  children: string;
  size?: number;
  color?: string;
  anchor?: 'start' | 'middle' | 'end';
  weight?: number;
  opacity?: number;
  mono?: boolean;
  baseline?: 'auto' | 'middle' | 'hanging';
}

export function Label({
  x,
  y,
  children,
  size = FONT.label,
  color,
  anchor = 'middle',
  weight = 500,
  opacity = 1,
  mono = false,
  baseline = 'middle',
}: LabelProps) {
  const palette = usePalette();
  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      dominantBaseline={baseline}
      fontSize={size}
      fontWeight={weight}
      fill={color ?? palette.text}
      opacity={opacity}
      style={mono ? { fontFamily: MONO_STACK } : undefined}
    >
      {children}
    </text>
  );
}

export interface CaptionProps {
  x: number;
  y: number;
  lines: string[];
  size?: number;
  color?: string;
  opacity?: number;
  lineHeight?: number;
  anchor?: 'start' | 'middle' | 'end';
}

/** Multi-line text; SVG has no wrapping, so callers pass pre-split lines. */
export function Caption({
  x,
  y,
  lines,
  size = FONT.caption,
  color,
  opacity = 1,
  lineHeight = 1.45,
  anchor = 'middle',
}: CaptionProps) {
  const palette = usePalette();
  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      fontSize={size}
      fill={color ?? palette.textMuted}
      opacity={opacity}
    >
      {lines.map((line, i) => (
        <tspan key={i} x={x} dy={i === 0 ? 0 : size * lineHeight}>
          {line}
        </tspan>
      ))}
    </text>
  );
}
