import { usePalette } from '../theme/theme';
import { bodyFill, NodeFrame, type NodeProps } from './node-base';
import { DB, STROKE } from './tokens';

/** Durable storage. A cylinder, always purple. */
export function Database({ width = DB.width, height = DB.height, ...props }: NodeProps) {
  const palette = usePalette();
  const accent = props.color ?? palette.data;
  const w = width;
  const h = height;
  const rx = w / 2;
  const ry = DB.ellipseRy;
  const top = -h / 2 + ry;
  const bottom = h / 2 - ry;

  return (
    <NodeFrame
      {...props}
      width={w}
      height={h}
      accent={accent}
      ring={
        <rect
          x={-w / 2 - 8}
          y={-h / 2 - 8}
          width={w + 16}
          height={h + 16}
          rx={16}
          fill="none"
          stroke={accent}
          strokeWidth={STROKE.base}
          opacity={0.85}
        />
      }
    >
      <path
        d={`M ${-rx} ${top} L ${-rx} ${bottom} A ${rx} ${ry} 0 0 0 ${rx} ${bottom} L ${rx} ${top} Z`}
        fill={bodyFill(palette, accent)}
        stroke={accent}
        strokeWidth={STROKE.base}
      />
      <ellipse
        cx={0}
        cy={top}
        rx={rx}
        ry={ry}
        fill={bodyFill(palette, accent)}
        stroke={accent}
        strokeWidth={STROKE.base}
      />
      {[0, 1].map((i) => (
        <ellipse
          key={i}
          cx={0}
          cy={top + 20 + i * 20}
          rx={rx}
          ry={ry}
          fill="none"
          stroke={accent}
          strokeWidth={STROKE.thin}
          opacity={0.4}
        />
      ))}
    </NodeFrame>
  );
}
