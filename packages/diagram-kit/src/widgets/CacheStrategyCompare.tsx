'use client';

import { useState } from 'react';
import type { StaticFrameProps } from '../anim/clock';
import { useFrame } from '../anim/clock';
import { packetTravel } from '../anim/helpers';
import type { Point } from '../anim/geometry';
import { withAlpha } from '../theme/palette';
import { usePalette } from '../theme/theme';
import { Stage } from '../primitives/Stage';
import { Caption, Label } from '../primitives/Label';
import { Arrow } from '../primitives/Arrow';
import { Packet } from '../primitives/Packet';
import { Server } from '../primitives/Server';
import { Cache } from '../primitives/Cache';
import { Database } from '../primitives/Database';
import { FONT } from '../primitives/tokens';
import { WidgetButton, WidgetFrame, type WidgetLayout } from './WidgetFrame';

type NodeId = 'app' | 'cache' | 'db';

interface Step {
  from: NodeId;
  to: NodeId;
  /** Kept to about 34 characters: the step column is 360 units wide at 13px. */
  text: string;
}

export interface Strategy {
  id: string;
  name: string;
  /** The read path, as it goes on a miss — a hit is one step everywhere. */
  read: Step[];
  write: Step[];
  /** What can be lost, and under exactly what failure. */
  risk: string;
  fits: string;
}

export const STRATEGIES: readonly Strategy[] = [
  {
    id: 'cache-aside',
    name: 'Cache-aside',
    read: [
      { from: 'app', to: 'cache', text: 'look in the cache' },
      { from: 'cache', to: 'app', text: 'miss: nothing there' },
      { from: 'app', to: 'db', text: 'read the origin' },
      { from: 'app', to: 'cache', text: 'store it for next time' },
    ],
    write: [
      { from: 'app', to: 'db', text: 'write the origin' },
      { from: 'app', to: 'cache', text: 'delete the cached key' },
    ],
    risk: 'Races: a reader can store a value it fetched before a concurrent write deleted the key.',
    fits: 'The default. Read-heavy work that tolerates a bounded window of staleness.',
  },
  {
    id: 'read-through',
    name: 'Read-through',
    read: [
      { from: 'app', to: 'cache', text: 'read from the cache' },
      { from: 'cache', to: 'db', text: 'the cache fetches on a miss' },
      { from: 'cache', to: 'app', text: 'cache returns and keeps it' },
    ],
    write: [{ from: 'app', to: 'db', text: 'writes are a separate policy' }],
    risk: 'None of its own. The cache must reach the origin, so it is now on the critical path.',
    fits: 'When you want one read path in one place rather than in every caller.',
  },
  {
    id: 'write-through',
    name: 'Write-through',
    read: [
      { from: 'app', to: 'cache', text: 'read from the cache' },
      { from: 'cache', to: 'db', text: 'the cache fetches on a miss' },
      { from: 'cache', to: 'app', text: 'cache returns and keeps it' },
    ],
    write: [
      { from: 'app', to: 'cache', text: 'write to the cache' },
      { from: 'cache', to: 'db', text: 'cache writes the origin' },
      { from: 'cache', to: 'app', text: 'acknowledge after both' },
    ],
    risk: 'Loses nothing. Every write pays the origin latency, and cold entries stay cold.',
    fits: 'Writes that must be durable and are read again almost immediately.',
  },
  {
    id: 'write-back',
    name: 'Write-back',
    read: [
      { from: 'app', to: 'cache', text: 'read from the cache' },
      { from: 'cache', to: 'db', text: 'the cache fetches on a miss' },
      { from: 'cache', to: 'app', text: 'cache returns and keeps it' },
    ],
    write: [
      { from: 'app', to: 'cache', text: 'write to the cache' },
      { from: 'cache', to: 'app', text: 'acknowledge immediately' },
      { from: 'cache', to: 'db', text: 'flush to the origin later' },
    ],
    risk: 'Acknowledged writes exist only in the cache until the flush. Lose the cache, lose them.',
    fits: 'Write-heavy counters and metrics where losing the last few seconds is survivable.',
  },
  {
    id: 'write-around',
    name: 'Write-around',
    read: [
      { from: 'app', to: 'cache', text: 'look in the cache' },
      { from: 'cache', to: 'app', text: 'miss: nothing there' },
      { from: 'app', to: 'db', text: 'read the origin' },
      { from: 'app', to: 'cache', text: 'store it for next time' },
    ],
    write: [{ from: 'app', to: 'db', text: 'write the origin only' }],
    risk: 'A just-written key is not cached; if it was already cached, that copy is now stale.',
    fits: 'Write-heavy data that is rarely read back, so caching writes would only evict.',
  },
];

const WIDE = {
  width: 820,
  height: 470,
  nodeY: 84,
  nodeW: 124,
  nodeH: 58,
  x: { app: 132, cache: 410, db: 688 },
  readTop: 178,
  writeTop: 178,
  readX: 34,
  writeX: 424,
  colW: 362,
  footY: 404,
  fs: 1,
  stacked: false,
} as const;

const COMPACT = {
  width: 560,
  height: 760,
  nodeY: 96,
  nodeW: 150,
  nodeH: 70,
  x: { app: 98, cache: 280, db: 462 },
  readTop: 200,
  writeTop: 420,
  readX: 24,
  writeX: 24,
  colW: 512,
  footY: 660,
  fs: 1.3,
  stacked: true,
} as const;

type Geometry = typeof WIDE | typeof COMPACT;

/** Frames one step of a traced sequence takes. Exported so a composition can
 *  loop a trace for as long as its narration beat lasts. */
export const STEP_FRAMES = 26;

/**
 * The five placements, side by side: what each does on a read miss and on a
 * write, what it can lose, and what it fits.
 *
 * The read and write columns are both on screen for every strategy, because
 * the thing worth comparing is the pair — write-back and write-through differ
 * only in where the acknowledgement comes from, and that is invisible unless
 * both sequences are in view at once.
 */
export interface CacheStrategyCompareProps extends StaticFrameProps {
  /** Selects a strategy in a video; the browser uses its own buttons. */
  strategy?: string;
  /** Which sequence the packet traces. */
  path?: 'read' | 'write';
}

export function CacheStrategyCompare({
  staticFrame,
  presentation = false,
  strategy: fixedStrategy,
  path: fixedPath,
}: CacheStrategyCompareProps) {
  const palette = usePalette();
  const [chosen, setChosen] = useState(STRATEGIES[0]?.id as string);
  const [path, setPath] = useState<'read' | 'write'>('read');
  const [run, setRun] = useState(0);

  const strategy =
    STRATEGIES.find((s) => s.id === (fixedStrategy ?? chosen)) ?? (STRATEGIES[0] as Strategy);
  const active = (fixedPath ?? path) === 'write' ? strategy.write : strategy.read;
  const total = active.length * STEP_FRAMES;

  const frame = useFrame(staticFrame, {
    durationInFrames: total,
    loop: false,
    // Settled: the whole sequence drawn, nothing mid-flight. A widget on a page
    // is read, not watched, so it moves only when the reader asks it to.
    settledFrame: total,
    restartKey: `${strategy.id}-${fixedPath ?? path}-${run}`,
  });

  const stepIndex = Math.min(active.length - 1, Math.floor(frame / STEP_FRAMES));
  const running = frame < total;

  const drawing = ({ compact }: WidgetLayout) => {
    const g: Geometry = compact ? COMPACT : WIDE;
    const fs = (n: number) => Math.round(n * g.fs);
    const centre = (id: NodeId): Point => ({ x: g.x[id], y: g.nodeY });

    const step = active[stepIndex] as Step;
    const from = centre(step.from);
    const to = centre(step.to);
    // app <-> db does not touch the cache, so it bows under the row rather than
    // passing through the middle box.
    const direct =
      (step.from === 'app' && step.to === 'db') || (step.from === 'db' && step.to === 'app');
    const waypoint: Point = { x: (from.x + to.x) / 2, y: g.nodeY + g.nodeH / 2 + 34 };
    const travelPath = direct ? [from, waypoint, to] : [from, to];
    const packet = packetTravel(frame, stepIndex * STEP_FRAMES + 3, STEP_FRAMES - 8, travelPath);

    const edge = (a: NodeId, b: NodeId, lit: boolean, bow: boolean) => {
      const p = centre(a);
      const q = centre(b);
      const half = g.nodeW / 2 + 8;
      const left = p.x < q.x ? p : q;
      const right = p.x < q.x ? q : p;
      return (
        <Arrow
          key={`${a}-${b}`}
          from={{ x: left.x + half, y: left.y }}
          to={{ x: right.x - half, y: right.y }}
          {...(bow ? { via: [{ x: (p.x + q.x) / 2, y: g.nodeY + g.nodeH / 2 + 34 }] } : {})}
          color={lit ? palette.accent : palette.border}
          width={lit ? 2.6 : 1.8}
          head={false}
        />
      );
    };

    const column = (title: string, steps: Step[], x: number, top: number, isActive: boolean) => (
      <g opacity={isActive ? 1 : 0.55}>
        <rect
          x={x}
          y={top}
          width={g.colW}
          height={fs(34) * Math.max(steps.length, 2) + fs(44)}
          rx={10}
          fill={isActive ? withAlpha(palette.accent, 0.06) : 'none'}
          stroke={isActive ? palette.accent : palette.border}
          strokeWidth={1.5}
        />
        <Label
          x={x + fs(16)}
          y={top + fs(24)}
          size={fs(FONT.sublabel)}
          weight={700}
          color={isActive ? palette.accent : palette.textMuted}
          anchor="start"
        >
          {title}
        </Label>
        {steps.map((s, i) => {
          const y = top + fs(50) + i * fs(34);
          const lit = isActive && running && i === stepIndex;
          return (
            <g key={`${s.text}-${i}`}>
              <circle
                cx={x + fs(26)}
                cy={y}
                r={fs(11)}
                fill={lit ? palette.accent : 'none'}
                stroke={lit ? palette.accent : palette.border}
                strokeWidth={1.5}
              />
              <text
                x={x + fs(26)}
                y={y + fs(4)}
                textAnchor="middle"
                fontSize={fs(12)}
                fontWeight={700}
                fill={lit ? palette.bg : palette.textMuted}
              >
                {i + 1}
              </text>
              <Label
                x={x + fs(46)}
                y={y}
                size={fs(14)}
                color={lit ? palette.text : palette.textMuted}
                anchor="start"
                weight={lit ? 600 : 400}
              >
                {s.text}
              </Label>
            </g>
          );
        })}
      </g>
    );

    const readActive = (fixedPath ?? path) === 'read';

    return (
      <Stage
        width={g.width}
        height={g.height}
        background={!presentation}
        title={`${strategy.name}: read and write paths`}
      >
        <Label x={g.width / 2} y={fs(30)} size={fs(FONT.heading)} weight={700} color={palette.text}>
          {strategy.name}
        </Label>

        {edge('app', 'cache', !direct && step.from !== 'db' && step.to !== 'db', false)}
        {edge('cache', 'db', !direct && step.from !== 'app' && step.to !== 'app', false)}
        {edge('app', 'db', direct, true)}

        <Server
          x={g.x.app}
          y={g.nodeY}
          width={g.nodeW}
          height={g.nodeH}
          label="Application"
          highlight={step.from === 'app' && running ? 1 : 0}
        />
        <Cache
          x={g.x.cache}
          y={g.nodeY}
          width={g.nodeW}
          height={g.nodeH}
          label="Cache"
          highlight={step.from === 'cache' && running ? 1 : 0}
        />
        <Database
          x={g.x.db}
          y={g.nodeY}
          width={g.nodeW - 14}
          height={g.nodeH + 16}
          label="Origin"
          highlight={step.from === 'db' && running ? 1 : 0}
        />

        {packet.visible ? (
          <Packet at={packet.point} size={fs(12)} color={palette.packet} trail={fs(16)} />
        ) : null}

        {column('Read, on a miss', strategy.read, g.readX, g.readTop, readActive)}
        {column('Write', strategy.write, g.stacked ? g.writeX : g.writeX, g.writeTop, !readActive)}

        <Label
          x={g.readX}
          y={g.footY}
          size={fs(13)}
          weight={700}
          color={palette.warn}
          anchor="start"
        >
          {'What it can cost you'}
        </Label>
        <Caption
          x={g.readX}
          y={g.footY + fs(22)}
          lines={[strategy.risk]}
          size={fs(13)}
          anchor="start"
        />
        <Caption
          x={g.readX}
          y={g.footY + fs(46)}
          lines={[`Fits: ${strategy.fits}`]}
          size={fs(13)}
          anchor="start"
          color={palette.textMuted}
        />
      </Stage>
    );
  };

  return (
    <WidgetFrame
      id="CacheStrategyCompare"
      title="Five ways to put a cache beside an origin"
      presentation={presentation}
      ratio={WIDE.width / WIDE.height}
      compactRatio={COMPACT.width / COMPACT.height}
      caption="Read paths are shown on a miss; a hit is one step in every strategy. The sequences are what differ, not the boxes."
      controls={
        <>
          {STRATEGIES.map((s) => (
            <WidgetButton
              key={s.id}
              active={s.id === strategy.id}
              onClick={() => {
                setChosen(s.id);
                setRun((n) => n + 1);
              }}
            >
              {s.name}
            </WidgetButton>
          ))}
          <WidgetButton
            active={path === 'read'}
            onClick={() => {
              setPath('read');
              setRun((n) => n + 1);
            }}
            title="Trace the read path"
          >
            Trace a read
          </WidgetButton>
          <WidgetButton
            active={path === 'write'}
            onClick={() => {
              setPath('write');
              setRun((n) => n + 1);
            }}
            title="Trace the write path"
          >
            Trace a write
          </WidgetButton>
        </>
      }
    >
      {drawing}
    </WidgetFrame>
  );
}
