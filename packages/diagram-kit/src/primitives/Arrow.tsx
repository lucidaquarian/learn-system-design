import { pointOnPolyline, polylineUpTo, type Point } from '../anim/geometry';
import { usePalette } from '../theme/theme';
import { FONT, STROKE } from './tokens';

export interface ArrowProps {
  from: Point;
  to: Point;
  /** Extra waypoints, for right-angle routing between rows. */
  via?: readonly Point[];
  /** Perpendicular bend, in units. Positive bows toward the path's right. */
  curve?: number;
  /** 0..1. Draws the line on and moves the head with it. */
  progress?: number;
  color?: string;
  width?: number;
  /**
   * Draws the line down relative to the solid ones around it. It carries no
   * meaning of its own — not async, not failure — so whatever is being said
   * has to come from the label, the colour, or a mark beside it. See
   * DECISIONS.md D-030.
   */
  dashed?: boolean;
  label?: string;
  labelOffset?: number;
  opacity?: number;
  /** Draw a head at the `from` end too. */
  bidirectional?: boolean;
  head?: boolean;
}

const HEAD = 9;

/** Samples a bow between two points so `curve` and `via` share one code path. */
function buildPoints(props: Pick<ArrowProps, 'from' | 'to' | 'via' | 'curve'>): Point[] {
  const { from, to, via, curve } = props;
  if (via?.length) return [from, ...via, to];
  if (!curve) return [from, to];

  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const samples = 24;
  return Array.from({ length: samples + 1 }, (_, i) => {
    const t = i / samples;
    // Quadratic bow: peaks at the midpoint, zero at both ends.
    const bow = 4 * t * (1 - t) * curve;
    return { x: from.x + dx * t + nx * bow, y: from.y + dy * t + ny * bow };
  });
}

const polylineLength = (points: readonly Point[]): number =>
  points.reduce(
    (total, p, i) =>
      i === 0
        ? 0
        : total + Math.hypot(p.x - (points[i - 1] as Point).x, p.y - (points[i - 1] as Point).y),
    0,
  );

function headMarker(tip: Point, prev: Point, color: string, opacity: number, key?: string) {
  const angle = Math.atan2(tip.y - prev.y, tip.x - prev.x);
  const left = {
    x: tip.x - HEAD * Math.cos(angle - 0.42),
    y: tip.y - HEAD * Math.sin(angle - 0.42),
  };
  const right = {
    x: tip.x - HEAD * Math.cos(angle + 0.42),
    y: tip.y - HEAD * Math.sin(angle + 0.42),
  };
  return (
    <polygon
      key={key}
      points={`${tip.x},${tip.y} ${left.x},${left.y} ${right.x},${right.y}`}
      fill={color}
      opacity={opacity}
    />
  );
}

/**
 * A directed edge. `progress` drives the stroke dash *and* the arrowhead
 * together, so a half-drawn arrow has its head halfway along — the detail that
 * makes request paths read as motion rather than as a line appearing.
 */
export function Arrow({
  from,
  to,
  via,
  curve,
  progress = 1,
  color,
  width = STROKE.base,
  dashed = false,
  label,
  labelOffset = -12,
  opacity = 1,
  bidirectional = false,
  head = true,
}: ArrowProps) {
  const palette = usePalette();
  const stroke = color ?? palette.textMuted;
  const points = buildPoints({ from, to, via, curve });
  const d = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const total = polylineLength(points);
  const t = Math.min(1, Math.max(0, progress));

  if (t <= 0) return null;

  /*
   * A dashed line cannot be drawn on with `strokeDashoffset`, because the
   * offset shifts its dash pattern rather than hiding its tail — so before
   * this, a dashed arrow ignored `progress` and spanned the full distance
   * however low it was set, while only the head stopped partway. Four scenes
   * cap progress precisely to show a request that did not arrive; all four
   * drew a line that plainly did. Truncating the path is what `progress` means
   * for a dashed arrow.
   */
  const dashedD = dashed
    ? polylineUpTo(points, t)
        .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`)
        .join(' ')
    : d;

  const tip = pointOnPolyline(points, t);
  const justBefore = pointOnPolyline(points, Math.max(0, t - 0.02));
  const mid = pointOnPolyline(points, 0.5);

  return (
    <g opacity={opacity}>
      <path
        d={dashed ? dashedD : d}
        fill="none"
        stroke={stroke}
        strokeWidth={width}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={dashed ? undefined : total}
        strokeDashoffset={dashed ? undefined : total * (1 - t)}
        style={dashed ? { strokeDasharray: '7 6' } : undefined}
      />
      {head ? headMarker(tip, justBefore, stroke, 1, 'head') : null}
      {bidirectional
        ? headMarker(points[0] as Point, pointOnPolyline(points, 0.02), stroke, 1, 'tail')
        : null}
      {label && t > 0.5 ? (
        <text
          x={mid.x}
          y={mid.y + labelOffset}
          textAnchor="middle"
          fontSize={FONT.sublabel}
          fill={palette.textMuted}
          opacity={Math.min(1, (t - 0.5) * 4)}
        >
          {label}
        </text>
      ) : null}
    </g>
  );
}
