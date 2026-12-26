'use client';

import { useState } from 'react';
import type { StaticFrameProps } from '../anim/clock';
import { useFrame } from '../anim/clock';
import { packetTravel } from '../anim/helpers';
import { progress } from '../anim/interpolate';
import { easeOutCubic } from '../anim/easing';
import type { Point } from '../anim/geometry';
import { usePalette } from '../theme/theme';
import { Stage } from '../primitives/Stage';
import { Caption, Label } from '../primitives/Label';
import { Arrow } from '../primitives/Arrow';
import { Packet } from '../primitives/Packet';
import { Client } from '../primitives/Client';
import { Database } from '../primitives/Database';
import { WidgetButton, WidgetFrame, type WidgetLayout } from './WidgetFrame';

type Mode = 'async' | 'semi' | 'sync';

const MODES: readonly { id: Mode; label: string }[] = [
  { id: 'async', label: 'Asynchronous' },
  { id: 'semi', label: 'Semi-synchronous' },
  { id: 'sync', label: 'Synchronous' },
];

/** Entries in each log strip. The leader always holds all of them. */
const LOG_SLOTS = 8;

interface ModeState {
  /** Entries each follower has applied, out of LOG_SLOTS. */
  applied: [number, number];
  commitMs: string[];
  lag: string[];
  lost: string[];
  /** Whether the acknowledgement waits for a follower. */
  ackWaits: boolean;
  /** Pre-split: the compact stage is 560 wide and SVG does not wrap. */
  read: string[];
}

/**
 * Figures are illustrative of one leader with two followers, one of them in
 * another region. The shape — which column moves when the mode changes — is
 * the point, and the lesson says the numbers are not benchmarks.
 */
const STATE: Record<Mode, ModeState> = {
  async: {
    applied: [6, 5],
    commitMs: ['2 ms'],
    lag: ['180 ms', 'and 420 ms'],
    lost: ['up to 3', 'acknowledged writes'],
    ackWaits: false,
    read: ['A read served by either follower may not', 'contain the write you just made.'],
  },
  semi: {
    applied: [8, 5],
    commitMs: ['9 ms'],
    lag: ['0 ms', 'and 420 ms'],
    lost: ['none, while the', 'caught-up follower lives'],
    ackWaits: true,
    read: ['The caught-up follower has your write.', 'The far one may not.'],
  },
  sync: {
    applied: [8, 8],
    commitMs: ['set by the', 'slowest follower'],
    lag: ['0 ms'],
    lost: ['none'],
    ackWaits: true,
    read: ['Every follower has the write before the', 'client is told it succeeded.'],
  },
};

interface Layout {
  width: number;
  height: number;
  scale: number;
  client: Point;
  leader: Point;
  followers: [Point, Point];
  tileY: number;
  tileW: number;
  tileH: number;
  tileGap: number;
  tileStacked: boolean;
  footerY: number;
}

const WIDE: Layout = {
  width: 920,
  height: 490,
  scale: 1,
  client: { x: 86, y: 150 },
  leader: { x: 320, y: 150 },
  followers: [
    { x: 640, y: 86 },
    { x: 640, y: 222 },
  ],
  tileY: 318,
  tileW: 286,
  tileH: 96,
  tileGap: 21,
  tileStacked: false,
  footerY: 456,
};

const COMPACT: Layout = {
  width: 560,
  height: 960,
  scale: 1.3,
  client: { x: 80, y: 90 },
  leader: { x: 290, y: 90 },
  followers: [
    { x: 170, y: 290 },
    { x: 430, y: 290 },
  ],
  tileY: 440,
  tileW: 486,
  tileH: 112,
  tileGap: 18,
  tileStacked: true,
  footerY: 880,
};

export type ReplicationLagProps = StaticFrameProps;

/**
 * One leader, two followers, and what the acknowledgement actually waits for.
 *
 * Switching the mode moves the same cost between three places — commit
 * latency, follower lag, and writes lost on failover — rather than removing
 * it, which is the thing the three words asynchronous, semi-synchronous and
 * synchronous hide.
 */
export function ReplicationLag({ staticFrame, presentation = false }: ReplicationLagProps) {
  const palette = usePalette();
  const [mode, setMode] = useState<Mode>('async');
  const [run, setRun] = useState(0);
  const frame = useFrame(staticFrame, {
    durationInFrames: 120,
    loop: false,
    settledFrame: 120,
    restartKey: run,
  });

  const state = STATE[mode];

  const drawing = ({ compact }: WidgetLayout) => {
    const L = compact ? COMPACT : WIDE;
    const fs = (size: number) => Math.round(size * L.scale);
    const nodeW = fs(96);
    const nodeH = fs(76);

    const writeTravel = packetTravel(frame, 8, 22, [L.client, L.leader]);
    const replicate = L.followers.map((f, i) => packetTravel(frame, 34 + i * 6, 26, [L.leader, f]));
    // Asynchronous acknowledges as soon as the leader has it; the other two
    // wait for a follower, which is the whole difference.
    const ackStart = state.ackWaits ? 62 : 32;
    const ack = packetTravel(frame, ackStart, 22, [L.leader, L.client]);
    const settled = progress(frame, 86, 16, easeOutCubic);

    /** A log strip: how many entries this replica has applied. */
    const logStrip = (at: Point, applied: number, colour: string) => {
      const cell = fs(16);
      const gap = fs(4);
      const total = LOG_SLOTS * cell + (LOG_SLOTS - 1) * gap;
      const x0 = at.x - total / 2;
      const y = at.y + nodeH / 2 + fs(30);
      return (
        <g>
          {Array.from({ length: LOG_SLOTS }, (_, i) => (
            <rect
              key={i}
              x={x0 + i * (cell + gap)}
              y={y}
              width={cell}
              height={cell}
              rx={2.5}
              fill={i < applied ? colour : 'none'}
              stroke={i < applied ? colour : palette.border}
              strokeWidth={1.4}
              opacity={i < applied ? 0.85 : 1}
            />
          ))}
        </g>
      );
    };

    const TILES = [
      {
        label: 'Commit latency',
        value: state.commitMs,
        tone: state.ackWaits ? palette.warn : palette.ok,
      },
      {
        label: 'Follower lag',
        value: state.lag,
        tone: mode === 'sync' ? palette.ok : palette.warn,
      },
      {
        label: 'Lost if the leader dies now',
        value: state.lost,
        tone: mode === 'async' ? palette.danger : palette.ok,
      },
    ];

    const tileX = (i: number) =>
      L.tileStacked
        ? (L.width - L.tileW) / 2
        : (L.width - (3 * L.tileW + 2 * L.tileGap)) / 2 + i * (L.tileW + L.tileGap);
    const tileY = (i: number) => (L.tileStacked ? L.tileY + i * (L.tileH + L.tileGap) : L.tileY);

    return (
      <Stage
        width={L.width}
        height={L.height}
        background={!presentation}
        title="One leader, two followers, and what the acknowledgement waits for"
      >
        <Client x={L.client.x} y={L.client.y} width={nodeW} height={nodeH} label="client" />
        <Database
          x={L.leader.x}
          y={L.leader.y}
          width={nodeW}
          height={nodeH + fs(8)}
          label="leader"
          highlight={settled}
        />
        {L.followers.map((f, i) => (
          <Database
            key={i}
            x={f.x}
            y={f.y}
            width={nodeW}
            height={nodeH + fs(8)}
            label={i === 0 ? 'follower (same zone)' : 'follower (far region)'}
            highlight={state.applied[i] === LOG_SLOTS ? settled : 0}
          />
        ))}

        <Arrow
          from={{ x: L.client.x + nodeW / 2, y: L.client.y - fs(10) }}
          to={{ x: L.leader.x - nodeW / 2, y: L.leader.y - fs(10) }}
          color={palette.client}
          width={2}
          label="write"
        />
        <Arrow
          from={{ x: L.leader.x - nodeW / 2, y: L.leader.y + fs(14) }}
          to={{ x: L.client.x + nodeW / 2, y: L.client.y + fs(14) }}
          color={ack.t > 0 ? palette.ok : palette.border}
          width={2}
          opacity={ack.t > 0 ? 1 : 0.4}
          label="ack"
          labelOffset={fs(20)}
        />
        {L.followers.map((f, i) => (
          <Arrow
            key={i}
            from={{
              x: L.leader.x + (L.tileStacked ? (i === 0 ? -nodeW / 4 : nodeW / 4) : nodeW / 2),
              y: L.leader.y + (L.tileStacked ? nodeH / 2 + fs(8) : 0),
            }}
            to={{
              x: f.x + (L.tileStacked ? (i === 0 ? nodeW / 4 : -nodeW / 4) : -nodeW / 2),
              y: f.y - (L.tileStacked ? nodeH / 2 + fs(6) : 0),
            }}
            color={palette.data}
            width={2}
            opacity={0.8}
          />
        ))}

        {writeTravel.visible ? (
          <Packet at={writeTravel.point} size={fs(13)} color={palette.client} trail={fs(14)} />
        ) : null}
        {replicate.map((travel, i) =>
          travel.visible && (state.applied[i] ?? 0) > 5 ? (
            <Packet key={i} at={travel.point} size={fs(12)} color={palette.data} trail={fs(12)} />
          ) : null,
        )}
        {ack.visible ? (
          <Packet at={ack.point} size={fs(13)} color={palette.ok} trail={fs(14)} />
        ) : null}

        {logStrip(L.leader, LOG_SLOTS, palette.data)}
        {L.followers.map((f, i) => (
          <g key={i}>{logStrip(f, state.applied[i] as number, palette.data)}</g>
        ))}

        {TILES.map((tile, i) => (
          <g key={tile.label}>
            <rect
              x={tileX(i)}
              y={tileY(i)}
              width={L.tileW}
              height={L.tileH}
              rx={9}
              fill={palette.surface}
              stroke={tile.tone}
              strokeWidth={1.6}
            />
            <Label
              x={tileX(i) + L.tileW / 2}
              y={tileY(i) + fs(26)}
              size={fs(13)}
              color={palette.textMuted}
            >
              {tile.label}
            </Label>
            {/* Pre-split, because "up to 3 acknowledged writes" does not fit a
                286-wide tile on one line and SVG will not wrap it. */}
            <Caption
              x={tileX(i) + L.tileW / 2}
              y={tileY(i) + fs(56)}
              lines={[...tile.value]}
              size={fs(19)}
              color={tile.tone}
              lineHeight={1.3}
            />
          </g>
        ))}

        <Caption
          x={L.width / 2}
          y={L.footerY}
          lines={[...state.read]}
          size={fs(15)}
          color={palette.text}
          lineHeight={1.45}
        />
      </Stage>
    );
  };

  return (
    <WidgetFrame
      id="ReplicationLag"
      title="What the acknowledgement waits for"
      presentation={presentation}
      ratio={WIDE.width / WIDE.height}
      compactRatio={COMPACT.width / COMPACT.height}
      caption="Illustrative figures for one leader and two followers, one of them in another region. The point is which column moves when the mode changes, not the absolute numbers."
      controls={MODES.map((m) => (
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
