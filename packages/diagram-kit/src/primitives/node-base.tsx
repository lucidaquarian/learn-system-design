import type { ReactNode } from 'react';
import { withAlpha, type Palette } from '../theme/palette';
import { usePalette } from '../theme/theme';
import { FONT, NODE, STROKE } from './tokens';

export type NodeStatus = 'idle' | 'ok' | 'warn' | 'danger';

/** Every node primitive takes the same props, so swapping one shape for
 *  another in a diagram never means rewriting the surrounding call site.
 *  `x`/`y` are the shape's centre. */
export interface NodeProps {
  x: number;
  y: number;
  label?: string;
  sublabel?: string;
  width?: number;
  height?: number;
  opacity?: number;
  /** 0..1 emphasis, or `true` for full. Draws the course's standard focus ring. */
  highlight?: boolean | number;
  dimmed?: boolean;
  /** Overrides the kind's semantic colour. Use sparingly. */
  color?: string;
  status?: NodeStatus;
}

export const statusColor = (palette: Palette, status: NodeStatus | undefined): string | null => {
  switch (status) {
    case 'ok':
      return palette.ok;
    case 'warn':
      return palette.warn;
    case 'danger':
      return palette.danger;
    default:
      return null;
  }
};

export const highlightAmount = (highlight: NodeProps['highlight']): number =>
  highlight === true ? 1 : typeof highlight === 'number' ? Math.min(1, Math.max(0, highlight)) : 0;

interface NodeFrameProps extends NodeProps {
  accent: string;
  /** The shape itself, drawn in local coordinates around (0,0). */
  children: ReactNode;
  /** Where the label sits relative to centre. */
  labelDy?: number;
  /** Outline used for the focus ring; defaults to a rounded rect. */
  ring?: ReactNode;
}

/**
 * Shared chrome for node primitives: opacity, dimming, the focus ring, the
 * status dot, and the label block. Shapes only draw their own silhouette.
 */
export function NodeFrame({
  x,
  y,
  label,
  sublabel,
  opacity = 1,
  highlight,
  dimmed,
  status,
  accent,
  children,
  labelDy,
  ring,
  width = NODE.width,
  height = NODE.height,
}: NodeFrameProps) {
  const palette = usePalette();
  const emphasis = highlightAmount(highlight);
  const effectiveOpacity = opacity * (dimmed ? 0.32 : 1);
  const dot = statusColor(palette, status);
  /**
   * The label clears the focus ring; it does not sit tight under the box.
   *
   * The ring is stroked `STROKE.base` wide around a rect inset 7px (`Database`
   * passes its own at 8), so its bottom stroke reaches `height / 2 + 9` at the
   * deepest. Ascenders and capitals at `FONT.label` reach 12px above the
   * baseline — measured in the render browser, not estimated — so the old
   * `+ 18` put the tops of "links", "database" and "cache" inside that stroke,
   * and the ring struck through them on every highlighted node. `+ 24` leaves
   * 3px of background between the two.
   *
   * Tightening the ring instead cannot work: clearing a 12px ascender needs an
   * inset of 3px or less, which leaves 1px between the ring and the node's own
   * 2px border and reads as a second border rather than a focus ring.
   */
  const textDy = labelDy ?? height / 2 + 24;

  return (
    <g transform={`translate(${x} ${y})`} opacity={effectiveOpacity}>
      {emphasis > 0 ? (
        <g opacity={emphasis}>
          {ring ?? (
            <rect
              x={-width / 2 - 7}
              y={-height / 2 - 7}
              width={width + 14}
              height={height + 14}
              rx={NODE.radius + 6}
              fill="none"
              stroke={accent}
              strokeWidth={STROKE.base}
              opacity={0.85}
            />
          )}
        </g>
      ) : null}

      {children}

      {dot ? <circle cx={width / 2 - 10} cy={-height / 2 + 10} r={5} fill={dot} /> : null}

      {label ? (
        <text
          x={0}
          y={textDy}
          textAnchor="middle"
          fontSize={FONT.label}
          fontWeight={600}
          fill={palette.text}
        >
          {label}
        </text>
      ) : null}
      {sublabel ? (
        <text
          x={0}
          y={textDy + 17}
          textAnchor="middle"
          fontSize={FONT.sublabel}
          fill={palette.textMuted}
        >
          {sublabel}
        </text>
      ) : null}
    </g>
  );
}

/** Standard fill for a node body: a translucent wash of its semantic colour. */
export const bodyFill = (palette: Palette, accent: string): string =>
  palette.bg === '#ffffff' ? withAlpha(accent, 0.1) : withAlpha(accent, 0.16);
