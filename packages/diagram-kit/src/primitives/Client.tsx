import { usePalette } from '../theme/theme';
import { bodyFill, NodeFrame, type NodeProps } from './node-base';
import { NODE, STROKE } from './tokens';

/** Anything that originates a request: browser, phone, another service. Blue. */
export function Client({ width = 108, height = 78, ...props }: NodeProps) {
  const palette = usePalette();
  const accent = props.color ?? palette.client;
  const w = width;
  const h = height;
  return (
    <NodeFrame {...props} width={w} height={h} accent={accent}>
      <rect
        x={-w / 2}
        y={-h / 2}
        width={w}
        height={h}
        rx={NODE.radius}
        fill={bodyFill(palette, accent)}
        stroke={accent}
        strokeWidth={STROKE.base}
      />
      <line
        x1={-w / 2}
        y1={-h / 2 + 18}
        x2={w / 2}
        y2={-h / 2 + 18}
        stroke={accent}
        strokeWidth={STROKE.thin}
        opacity={0.7}
      />
      {[0, 1, 2].map((i) => (
        <circle
          key={i}
          cx={-w / 2 + 14 + i * 12}
          cy={-h / 2 + 9}
          r={3.2}
          fill={accent}
          opacity={0.75}
        />
      ))}
      <rect
        x={-w / 2 + 16}
        y={-h / 2 + 32}
        width={w - 46}
        height={5}
        rx={2.5}
        fill={accent}
        opacity={0.5}
      />
      <rect
        x={-w / 2 + 16}
        y={-h / 2 + 45}
        width={w - 32}
        height={5}
        rx={2.5}
        fill={accent}
        opacity={0.35}
      />
    </NodeFrame>
  );
}
