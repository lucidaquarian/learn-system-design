'use client';

import { useState } from 'react';
import type { StaticFrameProps } from '../anim/clock';
import { useFrame } from '../anim/clock';
import { progress } from '../anim/interpolate';
import { easeOutCubic } from '../anim/easing';
import { usePalette } from '../theme/theme';
import { withAlpha } from '../theme/palette';
import { Stage } from '../primitives/Stage';
import { Caption, Label } from '../primitives/Label';
import { Arrow } from '../primitives/Arrow';
import { Client } from '../primitives/Client';
import { Database } from '../primitives/Database';
import { MONO_STACK } from '../primitives/tokens';
import { WidgetButton, WidgetFrame, type WidgetLayout } from './WidgetFrame';

/** The two independent choices PACELC names. */
export type CapNetwork = 'healthy' | 'partitioned';
export type CapPriority = 'consistency' | 'speed';

export interface CapCorner {
  /** PACELC letters for this corner. */
  letters: string;
  /** What the east client's read returns. */
  returns: string;
  /** The same, as the client's own line. */
  readLine: string;
  returnsTone: 'ok' | 'warn' | 'danger';
  /** How long that read waits. */
  waits: string;
  /** The cost the corner pays, in one line. */
  cost: string;
  /** Two lines of consequence. SVG does not wrap; these are pre-split. */
  consequence: readonly [string, string];
  /** Systems usually described as sitting here. */
  examples: string;
}

/**
 * The four corners PACELC actually names. The read is always issued in the
 * east region against a value last written in the west, which is the only
 * situation in which any of the four differ.
 *
 * Latency figures are illustrative of two regions roughly 70 ms apart; the
 * point is which column moves, not the absolute number.
 */
export const CAP_CORNERS: Record<`${CapNetwork}:${CapPriority}`, CapCorner> = {
  'healthy:consistency': {
    letters: 'EC — else, consistency',
    returns: 'x = 2',
    readLine: 'read x -> 2',
    returnsTone: 'ok',
    waits: '71 ms',
    cost: 'a cross-region round trip',
    consequence: [
      'The read is confirmed against the west before it answers,',
      'so it cannot be stale. You pay the distance to find out.',
    ],
    examples: 'Spanner strong reads, etcd linearizable reads',
  },
  'healthy:speed': {
    letters: 'EL — else, latency',
    returns: 'x = 1',
    readLine: 'read x -> 1',
    returnsTone: 'warn',
    waits: '2 ms',
    cost: 'a read behind the leader',
    consequence: [
      'The local copy answers immediately. Nothing is broken and',
      'nothing is partitioned — the value is simply older.',
    ],
    examples: 'Cassandra at ONE, a read replica, most cached reads',
  },
  'partitioned:consistency': {
    letters: 'PC — on partition, consistency',
    returns: 'error',
    readLine: 'read x -> error',
    returnsTone: 'danger',
    waits: 'refused',
    cost: 'the minority side refuses',
    consequence: [
      'East cannot confirm anything with west, so it refuses rather',
      'than guess. West keeps serving: it still holds a majority.',
    ],
    examples: 'etcd, ZooKeeper, HBase, Spanner',
  },
  'partitioned:speed': {
    letters: 'PA — on partition, availability',
    returns: 'x = 1',
    readLine: 'read x -> 1',
    returnsTone: 'warn',
    waits: '2 ms',
    cost: 'two sides to reconcile later',
    consequence: [
      'East answers from its own copy and accepts writes into it.',
      'Both sides are up, and they now disagree about x.',
    ],
    examples: 'Dynamo-lineage stores: Cassandra, Riak, DynamoDB',
  },
};

interface Corner {
  x: number;
  y: number;
}

interface Geometry {
  width: number;
  height: number;
  scale: number;
  /** Top-left of each region box. */
  west: Corner;
  east: Corner;
  regionW: number;
  regionH: number;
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
  west: { x: 40, y: 50 },
  east: { x: 530, y: 50 },
  regionW: 350,
  regionH: 220,
  tileY: 294,
  tileW: 280,
  tileH: 100,
  tileGap: 20,
  stacked: false,
  footerY: 424,
};

const COMPACT: Geometry = {
  width: 560,
  height: 1000,
  scale: 1.25,
  west: { x: 30, y: 50 },
  east: { x: 30, y: 300 },
  regionW: 500,
  regionH: 230,
  tileY: 560,
  tileW: 470,
  tileH: 100,
  tileGap: 14,
  stacked: true,
  footerY: 908,
};

export type CapTriangleProps = StaticFrameProps & {
  /** Initial corner, so a composition can open on a chosen one. */
  initialNetwork?: CapNetwork;
  initialPriority?: CapPriority;
  /** Drives the corner from outside — used by the lesson video. */
  network?: CapNetwork;
  priority?: CapPriority;
};

/**
 * Two regions, one value, and the four things that can happen to a read of it.
 *
 * The CAP triangle this is named after is the picture everyone draws and the
 * one that misleads: it suggests a standing choice between three properties,
 * when the choice only exists while the link between the two halves is down.
 * The partition is a toggle here instead, so the "pick two" corner and the
 * no-partition corner are visibly different questions — which is PACELC's
 * whole point.
 */
export function CapTriangle({
  staticFrame,
  presentation = false,
  initialNetwork = 'healthy',
  initialPriority = 'consistency',
  network: networkProp,
  priority: priorityProp,
}: CapTriangleProps) {
  const palette = usePalette();
  const [networkState, setNetwork] = useState<CapNetwork>(initialNetwork);
  const [priorityState, setPriority] = useState<CapPriority>(initialPriority);
  const [run, setRun] = useState(0);

  const network = networkProp ?? networkState;
  const priority = priorityProp ?? priorityState;

  const frame = useFrame(staticFrame, {
    durationInFrames: 90,
    loop: false,
    settledFrame: 90,
    restartKey: run,
  });

  const corner = CAP_CORNERS[`${network}:${priority}`];
  const partitioned = network === 'partitioned';

  const toneOf = (tone: CapCorner['returnsTone']) =>
    tone === 'ok' ? palette.ok : tone === 'warn' ? palette.warn : palette.danger;

  const drawing = ({ compact }: WidgetLayout) => {
    const G = compact ? COMPACT : WIDE;
    const fs = (size: number) => Math.round(size * G.scale);

    // The read resolves over the first second; the panel settles with it.
    const settle = progress(frame, 10, 20, easeOutCubic);

    const nodeW = fs(96);
    const nodeH = fs(74);
    const clientY = (r: Corner) => r.y + fs(64);
    const dbY = (r: Corner) => r.y + fs(142);

    const regionBox = (r: Corner, name: string, tint: string, lead: boolean, action: string) => (
      <g>
        <rect
          x={r.x}
          y={r.y}
          width={G.regionW}
          height={G.regionH}
          rx={14}
          fill={withAlpha(tint, 0.07)}
          stroke={tint}
          strokeWidth={1.5}
        />
        {/* A 14px caption rather than Region's own 12px corner one: these two
            names are the widget's subject, not an annotation on it. */}
        <Label x={r.x + 16} y={r.y + fs(22)} size={fs(14)} weight={650} color={tint} anchor="start">
          {name}
        </Label>
        <Client
          x={r.x + G.regionW * 0.27}
          y={clientY(r)}
          width={nodeW}
          height={nodeH}
          label="client"
        />
        <Database
          x={r.x + G.regionW * 0.73}
          y={dbY(r)}
          width={nodeW}
          height={nodeH + fs(6)}
          label={lead ? 'holds x = 2' : 'holds x = 1'}
          highlight={lead ? 0 : settle}
        />
        {/* 16 characters is the ceiling at this size inside a 350-wide box. */}
        <text
          x={r.x + G.regionW * 0.27}
          y={clientY(r) + fs(84)}
          textAnchor="middle"
          fontSize={fs(16)}
          fontWeight={600}
          fill={lead ? palette.textMuted : toneOf(corner.returnsTone)}
          style={{ fontFamily: MONO_STACK }}
        >
          {action}
        </text>
      </g>
    );

    /** The link between the regions, and the break in it. */
    const linkPath = G.stacked
      ? {
          from: { x: G.west.x + G.regionW * 0.73, y: G.west.y + G.regionH - fs(6) },
          to: { x: G.east.x + G.regionW * 0.73, y: G.east.y + fs(112) },
        }
      : {
          from: { x: G.west.x + G.regionW, y: dbY(G.west) },
          to: { x: G.east.x, y: dbY(G.east) },
        };
    const linkMid = {
      x: (linkPath.from.x + linkPath.to.x) / 2,
      y: (linkPath.from.y + linkPath.to.y) / 2,
    };
    /** The two ends of the gap the break sits in. */
    const along = (t: number) => ({
      x: linkPath.from.x + (linkPath.to.x - linkPath.from.x) * t,
      y: linkPath.from.y + (linkPath.to.y - linkPath.from.y) * t,
    });
    const stubFrom = along(0.38);
    const stubTo = along(0.62);

    const TILES: readonly { label: string; value: string; tone: string; small?: boolean }[] = [
      { label: 'East read returns', value: corner.returns, tone: toneOf(corner.returnsTone) },
      {
        label: 'And waits',
        value: corner.waits,
        tone: corner.waits === 'refused' ? palette.danger : palette.text,
      },
      { label: 'Paid for with', value: corner.cost, tone: palette.textMuted, small: true },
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
        title="Two regions, one value, and what a read of it does in each of PACELC's four corners"
      >
        <Label
          x={G.width / 2}
          y={fs(28)}
          size={fs(18)}
          weight={650}
          color={partitioned ? palette.danger : palette.ok}
        >
          {corner.letters}
        </Label>

        {regionBox(G.west, 'Region west', palette.route, true, 'write x = 2')}
        {regionBox(G.east, 'Region east', palette.edge, false, corner.readLine)}

        {partitioned ? null : (
          <Arrow
            from={linkPath.from}
            to={linkPath.to}
            color={palette.data}
            width={2.2}
            bidirectional
            opacity={0.95}
          />
        )}
        {partitioned ? (
          <g>
            {/* Two stubs rather than one half-drawn line, so the break reads
                as a break in the middle rather than a line from one side. */}
            <line
              x1={linkPath.from.x}
              y1={linkPath.from.y}
              x2={stubFrom.x}
              y2={stubFrom.y}
              stroke={palette.danger}
              strokeWidth={2.2}
              opacity={0.6}
            />
            <line
              x1={stubTo.x}
              y1={stubTo.y}
              x2={linkPath.to.x}
              y2={linkPath.to.y}
              stroke={palette.danger}
              strokeWidth={2.2}
              opacity={0.6}
            />
            {/* A cross on the link, not a dash: a dashed line means nothing. */}
            <line
              x1={linkMid.x - fs(13)}
              y1={linkMid.y - fs(13)}
              x2={linkMid.x + fs(13)}
              y2={linkMid.y + fs(13)}
              stroke={palette.danger}
              strokeWidth={3.4}
              strokeLinecap="round"
            />
            <line
              x1={linkMid.x + fs(13)}
              y1={linkMid.y - fs(13)}
              x2={linkMid.x - fs(13)}
              y2={linkMid.y + fs(13)}
              stroke={palette.danger}
              strokeWidth={3.4}
              strokeLinecap="round"
            />
            <Label
              x={linkMid.x}
              y={linkMid.y - fs(26)}
              size={fs(14)}
              weight={600}
              color={palette.danger}
            >
              {'link down'}
            </Label>
          </g>
        ) : (
          <Label x={linkMid.x} y={linkMid.y - fs(22)} size={fs(14)} color={palette.textMuted}>
            {'replication'}
          </Label>
        )}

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
            {/* The third tile's line runs to 34 characters, which is the
                ceiling for a 280-wide tile at 15px. */}
            <Caption
              x={tileX(i) + G.tileW / 2}
              y={tileTop(i) + fs(60)}
              lines={[tile.value]}
              size={tile.small ? fs(15) : fs(24)}
              color={tile.tone}
              lineHeight={1.3}
            />
          </g>
        ))}

        <Caption
          x={G.width / 2}
          y={G.footerY}
          lines={[...corner.consequence, corner.examples]}
          size={fs(15)}
          color={palette.text}
          lineHeight={1.55}
        />
      </Stage>
    );
  };

  return (
    <WidgetFrame
      id="CapTriangle"
      title="The choice only exists in one of these four corners at a time"
      presentation={presentation}
      ratio={WIDE.width / WIDE.height}
      compactRatio={COMPACT.width / COMPACT.height}
      caption="Illustrative latencies for two regions about 70 ms apart. The system placements are the ones usually quoted for each corner; most of these databases are tunable per request, so a corner is a configuration rather than a property of the product."
      controls={[
        <WidgetButton
          key="healthy"
          active={network === 'healthy'}
          onClick={() => {
            setNetwork('healthy');
            setRun((n) => n + 1);
          }}
        >
          Network healthy
        </WidgetButton>,
        <WidgetButton
          key="partitioned"
          active={network === 'partitioned'}
          onClick={() => {
            setNetwork('partitioned');
            setRun((n) => n + 1);
          }}
        >
          Network partitioned
        </WidgetButton>,
        <WidgetButton
          key="consistency"
          active={priority === 'consistency'}
          onClick={() => {
            setPriority('consistency');
            setRun((n) => n + 1);
          }}
        >
          Prefer consistency
        </WidgetButton>,
        <WidgetButton
          key="speed"
          active={priority === 'speed'}
          onClick={() => {
            setPriority('speed');
            setRun((n) => n + 1);
          }}
        >
          {partitioned ? 'Prefer availability' : 'Prefer latency'}
        </WidgetButton>,
      ]}
    >
      {drawing}
    </WidgetFrame>
  );
}
