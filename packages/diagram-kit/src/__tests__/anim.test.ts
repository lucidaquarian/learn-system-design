import { describe, expect, it } from 'vitest';
import { interpolate, progress } from '../anim/interpolate';
import { easeInOut, easeOut, linear } from '../anim/easing';
import {
  arcPath,
  clockwiseDelta,
  pointOnCircle,
  pointOnPolyline,
  polylineUpTo,
  pointOnCubic,
} from '../anim/geometry';
import { fadeIn, fadeInOut, packetTravel, sequence, stagger, typewriter } from '../anim/helpers';

describe('interpolate', () => {
  it('maps the input range onto the output range', () => {
    expect(interpolate(5, [0, 10], [0, 100])).toBe(50);
  });

  it('clamps outside the input range by default', () => {
    expect(interpolate(-5, [0, 10], [0, 100])).toBe(0);
    expect(interpolate(15, [0, 10], [0, 100])).toBe(100);
  });

  it('extrapolates when clamping is off', () => {
    expect(interpolate(15, [0, 10], [0, 100], { clamp: false })).toBe(150);
  });

  it('returns the output minimum for a zero-width input range', () => {
    expect(interpolate(7, [3, 3], [42, 99])).toBe(42);
  });

  it('applies easing between the endpoints but not at them', () => {
    expect(interpolate(0, [0, 10], [0, 1], { easing: easeOut })).toBe(0);
    expect(interpolate(10, [0, 10], [0, 1], { easing: easeOut })).toBe(1);
    expect(interpolate(5, [0, 10], [0, 1], { easing: easeOut })).toBeGreaterThan(0.5);
  });
});

describe('easings', () => {
  it.each([
    ['linear', linear],
    ['easeOut', easeOut],
    ['easeInOut', easeInOut],
  ])('%s is pinned at both ends', (_name, easing) => {
    expect(easing(0)).toBeCloseTo(0, 6);
    expect(easing(1)).toBeCloseTo(1, 6);
  });

  it('easeInOut is symmetric around the midpoint', () => {
    for (const t of [0.1, 0.25, 0.4]) {
      expect(easeInOut(t) + easeInOut(1 - t)).toBeCloseTo(1, 6);
    }
  });
});

describe('progress', () => {
  it('is 0 before the window and 1 after it', () => {
    expect(progress(0, 10, 20)).toBe(0);
    expect(progress(40, 10, 20)).toBe(1);
    expect(progress(20, 10, 20)).toBeCloseTo(0.5, 6);
  });
});

describe('geometry', () => {
  it('walks a polyline by arc length, not by segment count', () => {
    // Two segments of very different lengths: halfway must land inside the long one.
    const path = [
      { x: 0, y: 0 },
      { x: 10, y: 0 },
      { x: 110, y: 0 },
    ];
    expect(pointOnPolyline(path, 0.5).x).toBeCloseTo(55, 6);
  });

  it('returns the endpoints exactly', () => {
    const path = [
      { x: 0, y: 0 },
      { x: 3, y: 4 },
    ];
    expect(pointOnPolyline(path, 0)).toEqual({ x: 0, y: 0 });
    expect(pointOnPolyline(path, 1)).toEqual({ x: 3, y: 4 });
  });

  it('survives a degenerate path of identical points', () => {
    const path = [
      { x: 5, y: 5 },
      { x: 5, y: 5 },
    ];
    expect(pointOnPolyline(path, 0.5)).toEqual({ x: 5, y: 5 });
  });

  it('places 0 degrees at twelve o clock and 90 at three o clock', () => {
    const top = pointOnCircle(0, 0, 10, 0);
    expect(top.x).toBeCloseTo(0, 6);
    expect(top.y).toBeCloseTo(-10, 6);

    const right = pointOnCircle(0, 0, 10, 90);
    expect(right.x).toBeCloseTo(10, 6);
    expect(right.y).toBeCloseTo(0, 6);
  });

  it('measures clockwise distance, wrapping past 360', () => {
    expect(clockwiseDelta(350, 10)).toBe(20);
    expect(clockwiseDelta(10, 350)).toBe(340);
  });

  it('marks arcs over 180 degrees as large', () => {
    expect(arcPath(0, 0, 10, 0, 200)).toContain(' 1 1 ');
    expect(arcPath(0, 0, 10, 0, 90)).toContain(' 0 1 ');
  });

  it('evaluates a cubic bezier at its endpoints', () => {
    const p0 = { x: 0, y: 0 };
    const p3 = { x: 10, y: 10 };
    expect(pointOnCubic(p0, { x: 0, y: 10 }, { x: 10, y: 0 }, p3, 0)).toEqual(p0);
    expect(pointOnCubic(p0, { x: 0, y: 10 }, { x: 10, y: 0 }, p3, 1)).toEqual(p3);
  });
});

describe('polylineUpTo — a dashed line is trimmed by its path, not its dashoffset', () => {
  const path = [
    { x: 0, y: 0 },
    { x: 10, y: 0 },
    { x: 10, y: 10 },
  ];

  it('returns the whole polyline at or past 1', () => {
    expect(polylineUpTo(path, 1)).toEqual(path);
    expect(polylineUpTo(path, 2)).toEqual(path);
  });

  it('returns only the first point at or below 0', () => {
    expect(polylineUpTo(path, 0)).toEqual([{ x: 0, y: 0 }]);
    expect(polylineUpTo(path, -1)).toEqual([{ x: 0, y: 0 }]);
  });

  it('cuts mid-segment at the right point', () => {
    // Half of this 20-unit path is the corner itself.
    expect(polylineUpTo(path, 0.5)).toEqual([
      { x: 0, y: 0 },
      { x: 10, y: 0 },
    ]);
    // Three quarters is the corner plus half of the second segment.
    expect(polylineUpTo(path, 0.75)).toEqual([
      { x: 0, y: 0 },
      { x: 10, y: 0 },
      { x: 10, y: 5 },
    ]);
  });

  it('ends where pointOnPolyline says it should', () => {
    for (const t of [0.1, 0.33, 0.56, 0.9]) {
      const cut = polylineUpTo(path, t);
      const end = cut[cut.length - 1] as { x: number; y: number };
      const expected = pointOnPolyline(path, t);
      expect(end.x).toBeCloseTo(expected.x, 6);
      expect(end.y).toBeCloseTo(expected.y, 6);
    }
  });

  it('survives degenerate input', () => {
    expect(polylineUpTo([], 0.5)).toEqual([]);
    expect(polylineUpTo([{ x: 3, y: 4 }], 0.5)).toEqual([{ x: 3, y: 4 }]);
    expect(
      polylineUpTo(
        [
          { x: 1, y: 1 },
          { x: 1, y: 1 },
        ],
        0.5
      )
    ).toEqual([{ x: 1, y: 1 }]);
  });
});

describe('animation helpers', () => {
  it('fades in over the given window', () => {
    expect(fadeIn(0, 0, 10)).toBe(0);
    expect(fadeIn(10, 0, 10)).toBe(1);
    expect(fadeIn(50, 0, 10)).toBe(1);
  });

  it('fadeInOut is dark before the start and after the end', () => {
    expect(fadeInOut(0, 10, 30)).toBe(0);
    expect(fadeInOut(25, 10, 30)).toBeGreaterThan(0.9);
    expect(fadeInOut(200, 10, 30)).toBe(0);
  });

  it('rebases frames into a sub-timeline and closes the window', () => {
    expect(sequence(5, 10)).toBeNull();
    expect(sequence(15, 10)).toBe(5);
    expect(sequence(25, 10, 10)).toBeNull();
  });

  it('staggers items evenly', () => {
    expect(stagger(3, 5)).toBe(15);
  });

  it('hides a packet outside its travel window and lands it on the endpoint', () => {
    const path = [
      { x: 0, y: 0 },
      { x: 100, y: 0 },
    ];
    expect(packetTravel(5, 10, 20, path).visible).toBe(false);
    expect(packetTravel(30, 10, 20, path).point.x).toBeCloseTo(100, 6);
    expect(packetTravel(30, 10, 20, path).visible).toBe(true);
  });

  it('reveals text one character at a time and never over-runs', () => {
    expect(typewriter(0, 0, 1, 'hash ring')).toBe('');
    expect(typewriter(4, 0, 1, 'hash ring')).toBe('hash');
    expect(typewriter(500, 0, 1, 'hash ring')).toBe('hash ring');
  });
});
