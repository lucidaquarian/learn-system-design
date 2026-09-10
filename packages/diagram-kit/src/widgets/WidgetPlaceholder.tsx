'use client';

import { usePalette } from '../theme/theme';
import { Stage } from '../primitives/Stage';
import { Caption, Label } from '../primitives/Label';
import { WidgetFrame } from './WidgetFrame';
import type { StaticFrameProps } from '../anim/clock';

export interface WidgetPlaceholderProps extends StaticFrameProps {
  name: string;
}

/**
 * Every catalog entry resolves to a component from day one, so a lesson can
 * reference a widget before it is built and `pnpm validate` still passes the
 * "widget exists" check while reporting it as unimplemented. Replacing this
 * call with a real implementation is what "implementing a widget" means.
 */
export function WidgetPlaceholder({ name, presentation }: WidgetPlaceholderProps) {
  const palette = usePalette();
  return (
    <WidgetFrame id={name} title={name} presentation={presentation}>
      <Stage width={800} height={450} title={`${name} (not yet implemented)`}>
        <rect
          x={40}
          y={40}
          width={720}
          height={370}
          rx={16}
          fill="none"
          stroke={palette.border}
          strokeWidth={2}
          strokeDasharray="10 8"
        />
        <Label x={400} y={205} size={26} color={palette.textMuted}>
          {name}
        </Label>
        <Caption x={400} y={245} lines={['Widget stub — implementation pending.']} />
      </Stage>
    </WidgetFrame>
  );
}
