import type { Point } from '../anim/geometry';
import { usePalette } from '../theme/theme';
import { FONT } from './tokens';

export interface PacketProps {
  at: Point;
  size?: number;
  color?: string;
  opacity?: number;
  label?: string;
  /** A short motion trail. Set 0 for stationary packets. */
  trail?: number;
  /** Trail direction in degrees; 0 points right. */
  heading?: number;
  shape?: 'square' | 'dot';
}

/** A unit of work in flight: a request, a message, a replicated write. */
export function Packet({
  at,
  size = 13,
  color,
  opacity = 1,
  label,
  trail = 0,
  heading = 0,
  shape = 'square',
}: PacketProps) {
  const palette = usePalette();
  const fill = color ?? palette.packet;
  const rad = (heading * Math.PI) / 180;

  return (
    <g opacity={opacity}>
      {trail > 0 ? (
        <line
          x1={at.x - Math.cos(rad) * trail}
          y1={at.y - Math.sin(rad) * trail}
          x2={at.x}
          y2={at.y}
          stroke={fill}
          strokeWidth={size * 0.55}
          strokeLinecap="round"
          opacity={0.28}
        />
      ) : null}
      {shape === 'dot' ? (
        <circle cx={at.x} cy={at.y} r={size / 2} fill={fill} />
      ) : (
        <rect
          x={at.x - size / 2}
          y={at.y - size / 2}
          width={size}
          height={size}
          rx={3.5}
          fill={fill}
        />
      )}
      {label ? (
        <text
          x={at.x}
          y={at.y - size}
          textAnchor="middle"
          fontSize={FONT.small}
          fontWeight={600}
          fill={fill}
        >
          {label}
        </text>
      ) : null}
    </g>
  );
}
