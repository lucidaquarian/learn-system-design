export interface Point {
  x: number;
  y: number;
}

/** Position along a straight segment. */
export const lerpPoint = (a: Point, b: Point, t: number): Point => ({
  x: a.x + (b.x - a.x) * t,
  y: a.y + (b.y - a.y) * t,
});

/** Position along a multi-segment path, parameterised by arc length. */
export function pointOnPolyline(points: readonly Point[], t: number): Point {
  if (points.length === 0) return { x: 0, y: 0 };
  if (points.length === 1) return points[0] as Point;

  const lengths: number[] = [];
  let total = 0;
  for (let i = 1; i < points.length; i += 1) {
    const a = points[i - 1] as Point;
    const b = points[i] as Point;
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    lengths.push(len);
    total += len;
  }
  if (total === 0) return points[0] as Point;

  let target = Math.min(1, Math.max(0, t)) * total;
  for (let i = 0; i < lengths.length; i += 1) {
    const len = lengths[i] as number;
    if (target <= len || i === lengths.length - 1) {
      return lerpPoint(points[i] as Point, points[i + 1] as Point, len === 0 ? 0 : target / len);
    }
    target -= len;
  }
  return points[points.length - 1] as Point;
}

/** Cubic Bézier evaluation, used for curved request paths. */
/**
 * The polyline truncated at `t` (0..1 of its length).
 *
 * A solid line is drawn on with `strokeDashoffset`, but that trick does not
 * work once the line carries a dash pattern of its own: the offset shifts the
 * pattern along the line instead of hiding its tail. A partial dashed line has
 * to come from a shorter path.
 */
export function polylineUpTo(points: readonly Point[], t: number): Point[] {
  if (points.length === 0) return [];
  const first = points[0] as Point;
  if (points.length === 1) return [first];

  const clamped = Math.min(1, Math.max(0, t));
  if (clamped >= 1) return [...points];
  if (clamped <= 0) return [first];

  const lengths: number[] = [];
  let total = 0;
  for (let i = 1; i < points.length; i += 1) {
    const a = points[i - 1] as Point;
    const b = points[i] as Point;
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    lengths.push(len);
    total += len;
  }
  if (total === 0) return [first];

  let remaining = clamped * total;
  const out: Point[] = [first];
  for (let i = 0; i < lengths.length; i += 1) {
    const len = lengths[i] as number;
    const b = points[i + 1] as Point;
    if (remaining >= len) {
      out.push(b);
      remaining -= len;
      // Landing exactly on a vertex ends the path there, rather than appending
      // a zero-length segment back to the same point.
      if (remaining <= 0) break;
      continue;
    }
    const a = points[i] as Point;
    out.push(lerpPoint(a, b, len === 0 ? 0 : remaining / len));
    break;
  }
  return out;
}

export function pointOnCubic(p0: Point, p1: Point, p2: Point, p3: Point, t: number): Point {
  const u = 1 - t;
  const a = u * u * u;
  const b = 3 * u * u * t;
  const c = 3 * u * t * t;
  const d = t * t * t;
  return {
    x: a * p0.x + b * p1.x + c * p2.x + d * p3.x,
    y: a * p0.y + b * p1.y + c * p2.y + d * p3.y,
  };
}

/** A point on a circle. Angles are degrees, 0° at 12 o'clock, clockwise. */
export function pointOnCircle(cx: number, cy: number, radius: number, degrees: number): Point {
  const radians = ((degrees - 90) * Math.PI) / 180;
  return { x: cx + radius * Math.cos(radians), y: cy + radius * Math.sin(radians) };
}

/** SVG arc path between two angles on a circle, drawn clockwise. */
export function arcPath(
  cx: number,
  cy: number,
  radius: number,
  startDeg: number,
  endDeg: number,
): string {
  const sweep = (((endDeg - startDeg) % 360) + 360) % 360;
  const start = pointOnCircle(cx, cy, radius, startDeg);
  const end = pointOnCircle(cx, cy, radius, endDeg);
  const largeArc = sweep > 180 ? 1 : 0;
  return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArc} 1 ${end.x} ${end.y}`;
}

/** Angle in degrees (0° at 12 o'clock, clockwise) for a 0..1 position. */
export const degreesForFraction = (fraction: number): number => fraction * 360;

/** Clockwise distance from `from` to `to` in degrees. */
export const clockwiseDelta = (from: number, to: number): number =>
  (((to - from) % 360) + 360) % 360;
