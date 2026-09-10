import { usePalette } from '../theme/theme';
import { bodyFill, NodeFrame, type NodeProps } from './node-base';
import { STROKE } from './tokens';

export interface QueueProps extends NodeProps {
  /** How many of the slots are occupied — used to show depth and backlog. */
  filled?: number;
  slots?: number;
}

/** A buffer between producers and consumers. Slotted rect, always teal. */
export function Queue({ width = 150, height = 60, filled = 0, slots = 5, ...props }: QueueProps) {
  const palette = usePalette();
  const accent = props.color ?? palette.queue;
  const w = width;
  const h = height;
  const slotW = (w - 12) / slots;

  return (
    <NodeFrame {...props} width={w} height={h} accent={accent}>
      <rect
        x={-w / 2}
        y={-h / 2}
        width={w}
        height={h}
        rx={8}
        fill={bodyFill(palette, accent)}
        stroke={accent}
        strokeWidth={STROKE.base}
      />
      {Array.from({ length: slots }, (_, i) => (
        <rect
          key={i}
          x={-w / 2 + 6 + i * slotW + 2}
          y={-h / 2 + 8}
          width={slotW - 4}
          height={h - 16}
          rx={4}
          fill={i < filled ? accent : 'none'}
          opacity={i < filled ? 0.75 : 1}
          stroke={accent}
          strokeWidth={STROKE.thin}
          strokeOpacity={0.45}
        />
      ))}
    </NodeFrame>
  );
}
