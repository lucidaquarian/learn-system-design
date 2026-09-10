import { usePalette } from '../theme/theme';
import { bodyFill, NodeFrame, type NodeProps } from './node-base';
import { NODE, STROKE } from './tokens';

/** Fast, losable storage. Rounded rect with a bolt, always amber. */
export function Cache({ width = 104, height = 70, ...props }: NodeProps) {
  const palette = usePalette();
  const accent = props.color ?? palette.cache;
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
      <path d="M 4 -20 L -11 2 L -1 2 L -4 20 L 11 -3 L 1 -3 Z" fill={accent} opacity={0.9} />
    </NodeFrame>
  );
}
