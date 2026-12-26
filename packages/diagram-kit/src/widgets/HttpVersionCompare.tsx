'use client';

import { useState } from 'react';
import type { StaticFrameProps } from '../anim/clock';
import { useFrame } from '../anim/clock';
import { usePalette } from '../theme/theme';
import { withAlpha } from '../theme/palette';
import { Stage } from '../primitives/Stage';
import { Label } from '../primitives/Label';
import { FONT, MONO_STACK } from '../primitives/tokens';
import { WidgetButton, WidgetFrame, type WidgetLayout } from './WidgetFrame';

/** One block of time on one lane. `start` and `span` are in round trips. */
export interface WaterfallBar {
  lane: number;
  start: number;
  span: number;
  kind: 'setup' | 'request' | 'stalled';
  label?: string;
}

export interface WaterfallMode {
  id: string;
  /** Button text; several share one control strip, so keep it short. */
  short: string;
  title: string;
  /** Row labels, top to bottom. One per lane. */
  lanes: string[];
  bars: WaterfallBar[];
  /** Round trips until the last response is in. */
  totalTrips: number;
  verdict: string;
}

/** Twelve things to fetch, which is a small page or a modest screen. */
const ITEMS = 12;

/** HTTP/1.1 opens several connections and queues the rest behind them. */
const h1Bars = (): WaterfallBar[] => {
  const lanes = 6;
  const bars: WaterfallBar[] = [];
  for (let lane = 0; lane < lanes; lane += 1) {
    bars.push({ lane, start: 0, span: 2, kind: 'setup', label: lane === 0 ? 'handshake' : '' });
  }
  for (let i = 0; i < ITEMS; i += 1) {
    const lane = i % lanes;
    const wave = Math.floor(i / lanes);
    bars.push({ lane, start: 2 + wave, span: 1, kind: 'request', label: `${i + 1}` });
  }
  return bars;
};

/** HTTP/2 puts every stream on one connection — and one loss stalls them all. */
const h2Bars = (): WaterfallBar[] => {
  const bars: WaterfallBar[] = [{ lane: 0, start: 0, span: 2, kind: 'setup', label: 'handshake' }];
  for (let i = 0; i < ITEMS; i += 1) {
    bars.push({
      lane: i + 1,
      start: 2,
      span: i === 4 ? 1.9 : 1,
      kind: i === 4 ? 'stalled' : 'request',
      label: `${i + 1}`,
    });
    if (i !== 4) {
      // Every other stream waits for the lost packet to be resent, because
      // TCP will not hand over bytes out of order.
      bars.push({ lane: i + 1, start: 3, span: 0.9, kind: 'stalled', label: 'waiting' });
    }
  }
  return bars;
};

/** HTTP/3 recovers per stream, so one loss stalls one thing. */
const h3Bars = (): WaterfallBar[] => {
  const bars: WaterfallBar[] = [{ lane: 0, start: 0, span: 1, kind: 'setup', label: 'handshake' }];
  for (let i = 0; i < ITEMS; i += 1) {
    bars.push({
      lane: i + 1,
      start: 1,
      span: i === 4 ? 1.9 : 1,
      kind: i === 4 ? 'stalled' : 'request',
      label: `${i + 1}`,
    });
  }
  return bars;
};

const streamLanes = (): string[] => ['connection', ...Array.from({ length: ITEMS }, () => '')];

const VERSION_MODES: WaterfallMode[] = [
  {
    id: 'h1',
    short: 'HTTP/1.1',
    title: 'HTTP/1.1: one request at a time, per connection',
    lanes: Array.from({ length: 6 }, (_, i) => `conn ${i + 1}`),
    bars: h1Bars(),
    totalTrips: 4,
    verdict:
      'One response at a time per connection, so browsers open six and the rest queue. Sharding assets across hostnames and inlining them were workarounds for exactly this.',
  },
  {
    id: 'h2',
    short: 'HTTP/2',
    title: 'HTTP/2: every stream on one connection',
    lanes: streamLanes(),
    bars: h2Bars(),
    totalTrips: 4,
    verdict:
      'Multiplexing removes the queue above the transport. Below it, TCP still delivers bytes in order, so one lost packet holds up every stream sharing the connection.',
  },
  {
    id: 'h3',
    short: 'HTTP/3',
    title: 'HTTP/3: streams that fail independently',
    lanes: streamLanes(),
    bars: h3Bars(),
    totalTrips: 3,
    verdict:
      'QUIC tracks loss per stream, so a missing packet stalls only the stream it belonged to. The handshake is one round trip rather than two, because transport and keys are negotiated together.',
  },
];

/**
 * The same screen fetched three ways. Reused unchanged by the API-styles
 * lesson, which passes its own modes.
 */
const API_MODES: WaterfallMode[] = [
  {
    id: 'rest-naive',
    short: 'REST, one by one',
    title: 'REST: a list, then a call per item',
    lanes: ['list', ...Array.from({ length: 4 }, (_, i) => `item ${i + 1}`)],
    bars: [
      { lane: 0, start: 0, span: 1, kind: 'request', label: 'GET /orders' },
      ...Array.from({ length: 4 }, (_, i) => ({
        lane: i + 1,
        start: 1,
        span: 1,
        kind: 'request' as const,
        label: `GET /orders/${i + 1}`,
      })),
    ],
    totalTrips: 2,
    verdict:
      'Two round trips if the client can fan out, and five if it cannot. The shape is the same whichever: you cannot ask for the detail until the list tells you what to ask for.',
  },
  {
    id: 'rest-expand',
    short: 'REST, expanded',
    title: 'REST: one call that returns what the screen needs',
    lanes: ['list'],
    bars: [{ lane: 0, start: 0, span: 1, kind: 'request', label: 'GET /orders?expand=items' }],
    totalTrips: 1,
    verdict:
      'One round trip, at the cost of a parameter the server has to support and a response that is larger than some callers need.',
  },
  {
    id: 'graphql',
    short: 'GraphQL',
    title: 'GraphQL: the client states the shape it wants',
    lanes: ['query'],
    bars: [{ lane: 0, start: 0, span: 1, kind: 'request', label: 'POST /graphql' }],
    totalTrips: 1,
    verdict:
      'One round trip and no over-fetching, because the caller names the fields. The cost moves to the server, which must now bound the work an arbitrary query can ask for.',
  },
];

const WIDE = { width: 860, height: 500 } as const;
const COMPACT = { width: 560, height: 760 } as const;

export interface HttpVersionCompareProps extends StaticFrameProps {
  /**
   * Which comparison to show. `versions` is HTTP/1.1 against 2 against 3;
   * `api-styles` is the same waterfall applied to REST and GraphQL, so the
   * API-design lesson reuses this widget rather than reimplementing it.
   */
  variant?: 'versions' | 'api-styles';
  /** Starting mode id; the video drives this from its own beats. */
  initialMode?: string;
}

/**
 * A waterfall of the same work done under different protocols, measured in
 * round trips rather than milliseconds — the units that survive moving the
 * client to a different continent.
 */
export function HttpVersionCompare({
  staticFrame,
  presentation = false,
  variant = 'versions',
  initialMode,
}: HttpVersionCompareProps) {
  const palette = usePalette();
  const modes = variant === 'api-styles' ? API_MODES : VERSION_MODES;
  const fallback = modes[0] as WaterfallMode;
  const [modeId, setModeId] = useState<string>(initialMode ?? fallback.id);
  const [run, setRun] = useState(0);

  const shown = presentation ? (initialMode ?? fallback.id) : modeId;
  const mode = modes.find((m) => m.id === shown) ?? fallback;

  const frame = useFrame(staticFrame, {
    durationInFrames: 120,
    loop: false,
    settledFrame: 120,
    restartKey: `${shown}:${run}`,
  });

  const axisTrips = Math.max(...modes.map((m) => m.totalTrips));

  const drawing = ({ compact }: WidgetLayout) => {
    const L = compact ? COMPACT : WIDE;
    const labelW = compact ? 92 : 112;
    const plotLeft = labelW + 16;
    const plotRight = L.width - (compact ? 70 : 96);
    const unit = (plotRight - plotLeft) / axisTrips;
    const top = compact ? 104 : 92;
    const laneCount = mode.lanes.length;
    const rowH = Math.min(compact ? 40 : 30, (L.height - top - 120) / Math.max(1, laneCount));
    const barH = Math.max(8, rowH - 8);
    // Time runs left to right; the sweep is what makes it read as time.
    const sweep = Math.min(1, Math.max(0, frame / 70));

    const colourFor = (kind: WaterfallBar['kind']) =>
      kind === 'setup' ? palette.warn : kind === 'stalled' ? palette.danger : palette.accent;

    return (
      <Stage width={L.width} height={L.height} background={!presentation} title={mode.title}>
        <Label x={L.width / 2} y={34} size={FONT.heading} color={palette.text}>
          {mode.title}
        </Label>

        {/* One gridline per round trip, drawn before anything lands on it. */}
        {Array.from({ length: axisTrips + 1 }, (_, i) => (
          <g key={`grid-${i}`}>
            <line
              x1={plotLeft + i * unit}
              y1={top - 14}
              x2={plotLeft + i * unit}
              y2={top + laneCount * rowH + 6}
              stroke={palette.grid}
              strokeWidth={1.2}
            />
            <text
              x={plotLeft + i * unit}
              y={top - 22}
              textAnchor="middle"
              fontSize={FONT.small}
              fill={palette.textMuted}
            >
              {i === 0 ? '0' : `${i} RTT`}
            </text>
          </g>
        ))}

        {mode.lanes.map((lane, i) =>
          lane ? (
            <text
              key={`lane-${i}`}
              x={labelW}
              y={top + i * rowH + rowH / 2 + 4}
              textAnchor="end"
              fontSize={FONT.small}
              fill={palette.textMuted}
            >
              {lane}
            </text>
          ) : null,
        )}

        {mode.bars.map((bar, i) => {
          const colour = colourFor(bar.kind);
          const x = plotLeft + bar.start * unit;
          const w = Math.max(3, bar.span * unit * sweep - 3);
          const y = top + bar.lane * rowH + (rowH - barH) / 2;
          return (
            <g key={`bar-${i}`}>
              <rect
                x={x}
                y={y}
                width={w}
                height={barH}
                rx={3}
                fill={withAlpha(colour, bar.kind === 'stalled' ? 0.3 : 0.5)}
                stroke={colour}
                strokeWidth={1.2}
              />
              {bar.label && barH >= 14 && w > 60 ? (
                <text
                  x={x + 8}
                  y={y + barH / 2 + 4}
                  fontSize={FONT.small}
                  fill={palette.text}
                  style={{ fontFamily: MONO_STACK }}
                >
                  {bar.label}
                </text>
              ) : null}
            </g>
          );
        })}

        <g transform={`translate(${L.width / 2} ${L.height - (compact ? 58 : 50)})`}>
          <text
            x={0}
            y={0}
            textAnchor="middle"
            fontSize={compact ? 24 : 26}
            fontWeight={700}
            fill={mode.totalTrips <= 2 ? palette.ok : palette.warn}
            style={{ fontFamily: MONO_STACK }}
          >
            {`${mode.totalTrips} round trips to the last byte`}
          </text>
          <text x={0} y={24} textAnchor="middle" fontSize={FONT.small} fill={palette.textMuted}>
            {'amber is setup, blue is a response arriving, red is waiting on something else'}
          </text>
        </g>
      </Stage>
    );
  };

  return (
    <WidgetFrame
      id="HttpVersionCompare"
      title={
        variant === 'api-styles'
          ? 'One screen, fetched three ways'
          : 'The same page, three protocols'
      }
      presentation={presentation}
      ratio={WIDE.width / WIDE.height}
      compactRatio={COMPACT.width / COMPACT.height}
      caption={mode.verdict}
      controls={
        <>
          {modes.map((m) => (
            <WidgetButton
              key={m.id}
              active={m.id === modeId}
              onClick={() => {
                setModeId(m.id);
                setRun((n) => n + 1);
              }}
            >
              {m.short}
            </WidgetButton>
          ))}
        </>
      }
    >
      {drawing}
    </WidgetFrame>
  );
}
