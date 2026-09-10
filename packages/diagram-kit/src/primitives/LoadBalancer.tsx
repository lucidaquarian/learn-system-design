import { usePalette } from '../theme/theme';
import { bodyFill, NodeFrame, type NodeProps } from './node-base';
import { STROKE } from './tokens';

/** Anything that chooses a downstream target. Hexagon, always indigo. */
export function LoadBalancer({ width = 116, height = 80, ...props }: NodeProps) {
  const palette = usePalette();
  const accent = props.color ?? palette.route;
  const w = width;
  const h = height;
  const inset = w * 0.22;
  const points = [
    [-w / 2 + inset, -h / 2],
    [w / 2 - inset, -h / 2],
    [w / 2, 0],
    [w / 2 - inset, h / 2],
    [-w / 2 + inset, h / 2],
    [-w / 2, 0],
  ]
    .map(([px, py]) => `${px},${py}`)
    .join(' ');

  return (
    <NodeFrame
      {...props}
      width={w}
      height={h}
      accent={accent}
      ring={
        <polygon
          points={points}
          fill="none"
          stroke={accent}
          strokeWidth={STROKE.base}
          transform="scale(1.16)"
          opacity={0.85}
        />
      }
    >
      <polygon
        points={points}
        fill={bodyFill(palette, accent)}
        stroke={accent}
        strokeWidth={STROKE.base}
      />
      <path
        d={`M ${-22} 0 L ${10} 0 M ${-4} -14 L ${10} 0 L ${-4} 14`}
        fill="none"
        stroke={accent}
        strokeWidth={STROKE.base}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={0.9}
      />
    </NodeFrame>
  );
}
