'use client';

import { useState } from 'react';
import type { StaticFrameProps } from '../anim/clock';
import { useFrame } from '../anim/clock';
import { progress } from '../anim/interpolate';
import { easeOutCubic } from '../anim/easing';
import { usePalette } from '../theme/theme';
import { Stage } from '../primitives/Stage';
import { Caption, Label } from '../primitives/Label';
import { Arrow } from '../primitives/Arrow';
import { MONO_STACK } from '../primitives/tokens';
import { WidgetButton, WidgetFrame, type WidgetLayout } from './WidgetFrame';

export type ClockMode = 'wall' | 'lamport' | 'vector';

export const CLOCK_MODES: readonly { id: ClockMode; label: string }[] = [
  { id: 'wall', label: 'Wall clock' },
  { id: 'lamport', label: 'Lamport' },
  { id: 'vector', label: 'Vector' },
];

interface ClockEvent {
  id: string;
  /** 0 = A, 1 = B, 2 = C. */
  process: 0 | 1 | 2;
  /** Real time, in the seconds the diagram is laid out on. */
  at: number;
  /** What this process's own clock reads at that instant. */
  wall: string;
  lamport: number;
  vector: readonly [number, number, number];
  note?: string;
}

/**
 * One execution across three processes, with the three stamps each event would
 * carry.
 *
 * Lamport values follow the standard rule — increment on every event, and on
 * receive take max(local, message) + 1. Vector values increment this process's
 * own component and take the element-wise maximum on receive.
 *
 * C's clock is 1.4 s ahead and is corrected by NTP between c2 and c3, which is
 * why c3's wall-clock reading is *earlier* than c2's despite happening after
 * it. That is not a contrived case; it is what a clock correction looks like
 * from inside the process.
 */
export const CLOCK_EVENTS: readonly ClockEvent[] = [
  { id: 'a1', process: 0, at: 1.0, wall: '01.000', lamport: 1, vector: [1, 0, 0] },
  { id: 'a2', process: 0, at: 2.4, wall: '02.400', lamport: 2, vector: [2, 0, 0] },
  { id: 'a3', process: 0, at: 5.8, wall: '05.800', lamport: 6, vector: [3, 2, 3] },
  { id: 'b1', process: 1, at: 1.5, wall: '01.800', lamport: 2, vector: [1, 1, 0] },
  { id: 'b2', process: 1, at: 3.0, wall: '03.300', lamport: 3, vector: [1, 2, 0] },
  { id: 'b3', process: 1, at: 3.8, wall: '04.100', lamport: 4, vector: [1, 3, 0] },
  { id: 'c1', process: 2, at: 1.6, wall: '03.000', lamport: 1, vector: [0, 0, 1] },
  { id: 'c2', process: 2, at: 4.2, wall: '05.600', lamport: 4, vector: [1, 2, 2] },
  {
    id: 'c3',
    process: 2,
    at: 4.9,
    wall: '04.900',
    lamport: 5,
    vector: [1, 2, 3],
    note: 'clock stepped back',
  },
];

/** Messages, as pairs of event ids. */
const MESSAGES: readonly [string, string][] = [
  ['a1', 'b1'],
  ['b2', 'c2'],
  ['c3', 'a3'],
];

/** The pair the readout judges. They are genuinely concurrent. */
const COMPARED: readonly [string, string] = ['a2', 'c1'];

const PROCESS_LABELS: readonly { name: string; wall: string }[] = [
  { name: 'Process A', wall: 'clock correct' },
  { name: 'Process B', wall: 'clock 0.3 s fast' },
  { name: 'Process C', wall: 'clock 1.4 s fast' },
];

interface ModeCopy {
  verdict: string;
  verdictTone: 'ok' | 'danger';
  right: string;
  rightTone: 'ok' | 'danger';
  size: string;
  footer: readonly [string, string];
}

export const CLOCK_COPY: Record<ClockMode, ModeCopy> = {
  wall: {
    verdict: 'a2 first, then c1',
    verdictTone: 'danger',
    right: 'no — and backwards',
    rightTone: 'danger',
    size: '8 bytes',
    footer: [
      'c1 is stamped 03.000 and a2 02.400, yet c1 happened first.',
      'And c3 reads earlier than c2, because NTP corrected it in between.',
    ],
  },
  lamport: {
    verdict: 'c1 first, then a2',
    verdictTone: 'danger',
    right: 'no — invented an order',
    rightTone: 'danger',
    size: '8 bytes',
    footer: [
      'Lamport gives a total order, and a total order has no gaps:',
      'c1 = 1 and a2 = 2, so it says c1 came first. Nothing caused anything.',
    ],
  },
  vector: {
    verdict: 'concurrent',
    verdictTone: 'ok',
    right: 'yes',
    rightTone: 'ok',
    size: 'one counter per node',
    footer: [
      '[2,0,0] against [0,0,1]: neither is greater in every position.',
      'That is exactly what \u201cneither caused the other\u201d looks like.',
    ],
  },
};

interface Geometry {
  width: number;
  height: number;
  scale: number;
  lineY: readonly [number, number, number];
  x0: number;
  x1: number;
  labelX: number;
  tileY: number;
  tileW: number;
  tileH: number;
  tileGap: number;
  stacked: boolean;
  footerY: number;
}

const WIDE: Geometry = {
  width: 920,
  height: 500,
  scale: 1,
  lineY: [112, 196, 280],
  x0: 196,
  x1: 886,
  labelX: 36,
  tileY: 336,
  tileW: 280,
  tileH: 94,
  tileGap: 20,
  stacked: false,
  footerY: 462,
};

const COMPACT: Geometry = {
  width: 560,
  height: 820,
  scale: 0.84,
  lineY: [120, 196, 272],
  x0: 136,
  x1: 540,
  labelX: 16,
  tileY: 330,
  tileW: 470,
  tileH: 90,
  tileGap: 14,
  stacked: true,
  footerY: 672,
};

export type VectorClocksProps = StaticFrameProps & {
  initialMode?: ClockMode;
  /** Drives the mode from outside — used by the lesson video. */
  mode?: ClockMode;
};

/**
 * One execution, three ways of stamping it.
 *
 * The pair under judgement is chosen so that each stamp gives a different
 * answer: the wall clock says a2 came first, Lamport says c1 came first, and
 * only the vector clock says what is true, which is that neither caused the
 * other. Nothing about the execution changes between the three modes — only
 * what you wrote down about it.
 */
export function VectorClocks({
  staticFrame,
  presentation = false,
  initialMode = 'wall',
  mode: modeProp,
}: VectorClocksProps) {
  const palette = usePalette();
  const [modeState, setMode] = useState<ClockMode>(initialMode);
  const [run, setRun] = useState(0);
  const mode = modeProp ?? modeState;

  const frame = useFrame(staticFrame, {
    durationInFrames: 70,
    loop: false,
    settledFrame: 70,
    restartKey: run,
  });

  const copy = CLOCK_COPY[mode];
  const toneColour = (tone: 'ok' | 'danger') => (tone === 'ok' ? palette.ok : palette.danger);

  const stampOf = (event: ClockEvent) =>
    mode === 'wall'
      ? event.wall
      : mode === 'lamport'
        ? String(event.lamport)
        : `[${event.vector.join(',')}]`;

  const drawing = ({ compact }: WidgetLayout) => {
    const G = compact ? COMPACT : WIDE;
    const fs = (size: number) => Math.max(9, Math.round(size * G.scale));
    const settle = progress(frame, 8, 20, easeOutCubic);

    const span = G.x1 - G.x0;
    const xOf = (at: number) => G.x0 + (at / 6.2) * span;
    const yOf = (p: 0 | 1 | 2) => G.lineY[p];

    const byId = (id: string) => CLOCK_EVENTS.find((e) => e.id === id) as ClockEvent;

    const TILES: readonly { label: string; value: string; tone: string }[] = [
      { label: 'a2 against c1', value: copy.verdict, tone: toneColour(copy.verdictTone) },
      { label: 'Is that the truth?', value: copy.right, tone: toneColour(copy.rightTone) },
      { label: 'Stamp size', value: copy.size, tone: palette.textMuted },
    ];

    const tileX = (i: number) =>
      G.stacked
        ? (G.width - G.tileW) / 2
        : (G.width - (3 * G.tileW + 2 * G.tileGap)) / 2 + i * (G.tileW + G.tileGap);
    const tileTop = (i: number) => (G.stacked ? G.tileY + i * (G.tileH + G.tileGap) : G.tileY);

    return (
      <Stage
        width={G.width}
        height={G.height}
        background={!presentation}
        title="Three processes, nine events, and the three ways of stamping them"
      >
        <Label x={G.width / 2} y={fs(30)} size={fs(18)} weight={650} color={palette.text}>
          {mode === 'wall'
            ? 'Wall clock: each process writes down what its own clock says'
            : mode === 'lamport'
              ? 'Lamport: one counter per process, carried on every message'
              : 'Vector: one counter per process, all of them carried'}
        </Label>

        {PROCESS_LABELS.map((proc, p) => (
          <g key={proc.name}>
            <line
              x1={G.x0 - fs(26)}
              y1={yOf(p as 0 | 1 | 2)}
              x2={G.x1}
              y2={yOf(p as 0 | 1 | 2)}
              stroke={palette.border}
              strokeWidth={1.6}
            />
            <Label
              x={G.labelX}
              y={yOf(p as 0 | 1 | 2) - fs(9)}
              size={fs(15)}
              weight={650}
              anchor="start"
              color={palette.route}
            >
              {proc.name}
            </Label>
            {/* The offset only means anything in wall-clock mode. */}
            <Label
              x={G.labelX}
              y={yOf(p as 0 | 1 | 2) + fs(12)}
              size={fs(12)}
              anchor="start"
              color={mode === 'wall' ? palette.warn : palette.textMuted}
              opacity={mode === 'wall' ? 1 : 0.35}
            >
              {proc.wall}
            </Label>
          </g>
        ))}

        {MESSAGES.map(([fromId, toId]) => {
          const from = byId(fromId);
          const to = byId(toId);
          return (
            <Arrow
              key={`${fromId}-${toId}`}
              from={{ x: xOf(from.at), y: yOf(from.process) }}
              to={{ x: xOf(to.at), y: yOf(to.process) }}
              color={palette.data}
              width={1.8}
              opacity={0.9}
            />
          );
        })}

        {CLOCK_EVENTS.map((event) => {
          const x = xOf(event.at);
          const y = yOf(event.process);
          const compared = COMPARED.includes(event.id);
          const tone = compared ? palette.accent : palette.text;
          const stepBack = mode === 'wall' && event.note !== undefined;
          // The stamp below the dot is centred on x, and SVG lays nothing out for
          // us, so a note beside it has to clear the stamp's own half-width or it
          // is drawn straight through the last glyphs. MONO_STACK advances about
          // 0.6em per character, so "04.900" at fs(14) is roughly 50 units wide.
          const noteX = x + (stampOf(event).length * fs(14) * 0.6) / 2 + fs(8);
          return (
            <g key={event.id}>
              {compared ? (
                <circle
                  cx={x}
                  cy={y}
                  r={fs(15)}
                  fill="none"
                  stroke={palette.accent}
                  strokeWidth={2}
                  opacity={0.4 + 0.6 * settle}
                />
              ) : null}
              <circle cx={x} cy={y} r={fs(7)} fill={tone} />
              <Label x={x} y={y - fs(24)} size={fs(14)} weight={650} color={tone} mono>
                {event.id}
              </Label>
              <text
                x={x}
                y={y + fs(32)}
                textAnchor="middle"
                fontSize={fs(14)}
                fontWeight={600}
                fill={stepBack ? palette.danger : compared ? palette.accent : palette.textMuted}
                style={{ fontFamily: MONO_STACK }}
              >
                {stampOf(event)}
              </text>
              {/* Beside the stamp rather than under it: a second line here
                  would land on the tile row below. */}
              {stepBack ? (
                <Label
                  x={noteX}
                  y={y + fs(28)}
                  size={fs(12)}
                  weight={600}
                  color={palette.danger}
                  anchor="start"
                >
                  {event.note as string}
                </Label>
              ) : null}
            </g>
          );
        })}

        {TILES.map((tile, i) => (
          <g key={tile.label}>
            <rect
              x={tileX(i)}
              y={tileTop(i)}
              width={G.tileW}
              height={G.tileH}
              rx={9}
              fill={palette.surface}
              stroke={tile.tone}
              strokeWidth={1.6}
            />
            <Label
              x={tileX(i) + G.tileW / 2}
              y={tileTop(i) + fs(26)}
              size={fs(13)}
              color={palette.textMuted}
            >
              {tile.label}
            </Label>
            {/* 24 characters is the ceiling for a 280-wide tile at 19px. */}
            <Caption
              x={tileX(i) + G.tileW / 2}
              y={tileTop(i) + fs(60)}
              lines={[tile.value]}
              size={fs(19)}
              color={tile.tone}
              lineHeight={1.3}
            />
          </g>
        ))}

        <Caption
          x={G.width / 2}
          y={G.footerY}
          lines={[...copy.footer]}
          size={fs(15)}
          color={palette.text}
          lineHeight={1.5}
        />
      </Stage>
    );
  };

  return (
    <WidgetFrame
      id="VectorClocks"
      title="The same execution, stamped three ways"
      presentation={presentation}
      ratio={WIDE.width / WIDE.height}
      compactRatio={COMPACT.width / COMPACT.height}
      caption="Lamport values follow the usual rule: increment on every event, and on receive take max(local, message) + 1. Vector values increment this process's own component and take the element-wise maximum on receive. a2 and c1 are concurrent: no chain of messages connects them in either direction."
      controls={CLOCK_MODES.map((m) => (
        <WidgetButton
          key={m.id}
          active={mode === m.id}
          onClick={() => {
            setMode(m.id);
            setRun((n) => n + 1);
          }}
        >
          {m.label}
        </WidgetButton>
      ))}
    >
      {drawing}
    </WidgetFrame>
  );
}
