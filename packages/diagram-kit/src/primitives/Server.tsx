import { usePalette } from '../theme/theme';
import { bodyFill, NodeFrame, type NodeProps } from './node-base';
import { NODE, STROKE } from './tokens';

/** Compute. A rack unit: header stripe plus vent lines. Always green. */
export function Server({ width = NODE.width, height = NODE.height, ...props }: NodeProps) {
  const palette = usePalette();
  const accent = props.color ?? palette.compute;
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
      <rect
        x={-w / 2}
        y={-h / 2}
        width={w}
        height={16}
        rx={NODE.radius}
        fill={accent}
        opacity={0.32}
      />
      <rect x={-w / 2} y={-h / 2 + 10} width={w} height={6} fill={bodyFill(palette, accent)} />
      {[0, 1, 2].map((i) => (
        <rect
          key={i}
          x={-w / 2 + 16}
          y={-h / 2 + 30 + i * 11}
          width={w - 32}
          height={3}
          rx={1.5}
          fill={accent}
          opacity={0.55}
        />
      ))}
    </NodeFrame>
  );
}
