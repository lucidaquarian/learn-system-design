'use client';

import { useState } from 'react';
import type { StaticFrameProps } from '../anim/clock';
import { useFrame } from '../anim/clock';
import { fadeIn } from '../anim/helpers';
import { usePalette } from '../theme/theme';
import { Stage } from '../primitives/Stage';
import { Label } from '../primitives/Label';
import { Arrow } from '../primitives/Arrow';
import { Client } from '../primitives/Client';
import { Server } from '../primitives/Server';
import { Database } from '../primitives/Database';
import { FONT, MONO_STACK } from '../primitives/tokens';
import { WidgetButton, WidgetFrame, type WidgetLayout } from './WidgetFrame';

export type CdnMapProps = StaticFrameProps;

type Mode = 'none' | 'hit' | 'miss';

const MODES: { id: Mode; label: string; blurb: string }[] = [
  {
    id: 'none',
    label: 'No CDN',
    blurb:
      'Every user reaches the origin, so everybody pays for the distance to it. The further away they live, the worse their experience, and nothing about the server explains it.',
  },
  {
    id: 'hit',
    label: 'Edge hit',
    blurb:
      'The point of presence already has the object, so the round trip is to the city rather than to the continent. This is the case a CDN exists to produce.',
  },
  {
    id: 'miss',
    label: 'Edge miss',
    blurb:
      'The edge has to fetch from the origin first, so a miss on a warm connection costs slightly more than no CDN at all. Which is why hit rate, not presence, is the number that matters.',
  },
];

/**
 * Three users, their nearest point of presence, and one origin. Figures are
 * representative round trips; the ratios are the point, not the exact numbers.
 */
const USERS = [
  { id: 'lis', city: 'Lisbon', pop: 'lis-edge', edge: 8, popToOrigin: 88, origin: 95 },
  { id: 'gru', city: 'São Paulo', pop: 'gru-edge', edge: 10, popToOrigin: 122, origin: 130 },
  { id: 'sin', city: 'Singapore', pop: 'sin-edge', edge: 12, popToOrigin: 220, origin: 230 },
];

const costFor = (user: (typeof USERS)[number], mode: Mode): number =>
  mode === 'none' ? user.origin : mode === 'hit' ? user.edge : user.edge + user.popToOrigin;

const WIDE = { width: 860, height: 470 } as const;
const COMPACT = { width: 560, height: 800 } as const;

/**
 * What moving the bytes closer actually buys, drawn so that the length of the
 * arrow is the latency. Distance on screen is the only thing a reader has to
 * compare, which is the whole argument for an edge in one picture.
 */
export function CdnMap({ staticFrame, presentation = false }: CdnMapProps) {
  const palette = usePalette();
  const [mode, setMode] = useState<Mode>('none');
  const [run, setRun] = useState(0);

  const frame = useFrame(staticFrame, {
    durationInFrames: 150,
    loop: false,
    settledFrame: 150,
    restartKey: `${mode}:${run}`,
  });

  const worst = Math.max(...USERS.map((u) => costFor(u, mode)));
  const blurb = MODES.find((m) => m.id === mode)?.blurb ?? '';

  const drawing = ({ compact }: WidgetLayout) => {
    const L = compact ? COMPACT : WIDE;
    const clientX = compact ? 60 : 78;
    const edgeX = compact ? 190 : 250;
    const originX = compact ? 470 : 736;
    const rowY = (i: number) => (compact ? 120 + i * 190 : 118 + i * 116);
    const draw = Math.min(1, frame / 40);

    return (
      <Stage
        width={L.width}
        height={L.height}
        background={!presentation}
        title="What the edge saves"
      >
        <Label x={edgeX} y={56} size={FONT.small} color={palette.edge}>
          {'Points of presence'}
        </Label>
        <Label x={originX} y={56} size={FONT.small} color={palette.data}>
          {'One origin'}
        </Label>

        {USERS.map((user, i) => {
          const y = rowY(i);
          const ms = costFor(user, mode);
          const servedAtEdge = mode === 'hit';
          return (
            <g key={user.id} opacity={fadeIn(frame, i * 4, 12)}>
              <Client x={clientX} y={y} width={80} height={58} label={user.city} />

              {/* The short hop to the edge, which exists in every mode. */}
              <Arrow
                from={{ x: clientX + 42, y }}
                to={{ x: edgeX - 44, y }}
                progress={draw}
                color={mode === 'none' ? palette.border : palette.edge}
                width={mode === 'none' ? 1.2 : 2.4}
                opacity={mode === 'none' ? 0.4 : 1}
              />
              <Server
                x={edgeX}
                y={y}
                width={88}
                height={58}
                label={user.pop}
                color={palette.edge}
                dimmed={mode === 'none'}
                highlight={servedAtEdge ? 1 : 0}
              />

              {/* The long one, which only a miss or a missing CDN pays for. */}
              <Arrow
                from={{
                  x: mode === 'none' ? clientX + 42 : edgeX + 46,
                  y: mode === 'none' ? y + 16 : y,
                }}
                to={{ x: originX - 70, y }}
                progress={mode === 'hit' ? 0.0001 : draw}
                color={mode === 'none' ? palette.client : palette.warn}
                width={2.4}
                opacity={mode === 'hit' ? 0 : 1}
                curve={mode === 'none' ? 26 : 0}
              />

              <text
                x={originX + 92}
                y={y + 6}
                fontSize={22}
                fontWeight={700}
                fill={ms === worst ? palette.warn : ms <= 20 ? palette.ok : palette.text}
                style={{ fontFamily: MONO_STACK }}
                opacity={Math.min(1, frame / 30)}
              >
                {`${ms} ms`}
              </text>
            </g>
          );
        })}

        <Database
          x={originX}
          y={rowY(1)}
          width={104}
          height={L.height - rowY(1) - 180 > 0 ? 120 : 110}
          label="origin"
          sublabel="us-east"
        />

        <g transform={`translate(${L.width / 2} ${L.height - (compact ? 56 : 44)})`}>
          <text
            x={0}
            y={0}
            textAnchor="middle"
            fontSize={compact ? 22 : 24}
            fontWeight={700}
            fill={mode === 'hit' ? palette.ok : palette.warn}
            style={{ fontFamily: MONO_STACK }}
          >
            {mode === 'hit'
              ? 'the round trip is to the city, not the continent'
              : mode === 'miss'
                ? 'a miss costs more than having no CDN at all'
                : 'everybody pays for the distance to one place'}
          </text>
        </g>
      </Stage>
    );
  };

  return (
    <WidgetFrame
      id="CdnMap"
      title="What the edge saves, and what a miss costs"
      presentation={presentation}
      ratio={WIDE.width / WIDE.height}
      compactRatio={COMPACT.width / COMPACT.height}
      caption={blurb}
      controls={
        <>
          {MODES.map((m) => (
            <WidgetButton
              key={m.id}
              active={m.id === mode}
              onClick={() => {
                setMode(m.id);
                setRun((n) => n + 1);
              }}
            >
              {m.label}
            </WidgetButton>
          ))}
        </>
      }
    >
      {drawing}
    </WidgetFrame>
  );
}
