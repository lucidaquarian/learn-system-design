'use client';

import { useState } from 'react';
import type { StaticFrameProps } from '../anim/clock';
import { useFrame } from '../anim/clock';
import { fadeIn, packetTravel } from '../anim/helpers';
import type { Point } from '../anim/geometry';
import { withAlpha } from '../theme/palette';
import { usePalette } from '../theme/theme';
import { Stage } from '../primitives/Stage';
import { Caption, Label } from '../primitives/Label';
import { Arrow } from '../primitives/Arrow';
import { Packet } from '../primitives/Packet';
import { Client } from '../primitives/Client';
import { Server } from '../primitives/Server';
import { Database } from '../primitives/Database';
import { Cache } from '../primitives/Cache';
import { LoadBalancer } from '../primitives/LoadBalancer';
import { FONT, MONO_STACK } from '../primitives/tokens';
import { WidgetButton, WidgetFrame, type WidgetLayout } from './WidgetFrame';

/**
 * One hop of a request. `ms` figures are representative of a warm service in
 * one region — the point is the relative size of each bar, not the absolute
 * numbers, and the lesson says so.
 */
interface Hop {
  id: string;
  label: string;
  detail: string;
  ms: number;
  kind: 'client' | 'route' | 'compute' | 'cache' | 'data';
  /** Skipped on a cache hit. */
  onMissOnly?: boolean;
  /**
   * Paid to reach the service at all, before any of its own work starts — and
   * paid once per connection, not once per request. No cache removes these.
   */
  connectionSetup?: boolean;
}

const HOPS: Hop[] = [
  {
    id: 'dns',
    label: 'DNS',
    detail: 'resolve the name',
    ms: 20,
    kind: 'route',
    connectionSetup: true,
  },
  {
    id: 'tcp',
    label: 'TCP + TLS',
    detail: 'handshake',
    ms: 60,
    kind: 'route',
    connectionSetup: true,
  },
  { id: 'lb', label: 'Load balancer', detail: 'pick an instance', ms: 2, kind: 'route' },
  { id: 'app', label: 'Application', detail: 'run the handler', ms: 8, kind: 'compute' },
  { id: 'cache', label: 'Cache', detail: 'look for the answer', ms: 1, kind: 'cache' },
  {
    id: 'db',
    label: 'Database',
    detail: 'query and return',
    ms: 30,
    kind: 'data',
    onMissOnly: true,
  },
];

/** Every figure in the readout is derived, so the prose cannot drift off the bars. */
const SETUP_MS = HOPS.filter((hop) => hop.connectionSetup).reduce((sum, hop) => sum + hop.ms, 0);
const DB_MS = (HOPS.find((hop) => hop.id === 'db') as Hop).ms;

const WIDE = { width: 800, height: 450, scale: 1, panelX: 470, panelY: 62, chainY: 150 } as const;
const COMPACT = {
  width: 560,
  height: 900,
  scale: 1.2,
  panelX: 40,
  panelY: 430,
  chainY: 150,
} as const;

const NODE_FOR = {
  client: Client,
  route: LoadBalancer,
  compute: Server,
  cache: Cache,
  data: Database,
} as const;

/**
 * The life of a request, hop by hop, with where the time actually goes.
 *
 * The readout under the total makes two claims and the bars carry both. A cold
 * request spends most of itself getting connected — DNS and the handshake are
 * the two tallest bars and no cache touches either. Of the work the service
 * then does, the database is far and away the largest part, and that part is
 * exactly what the cache-hit toggle removes. Calling the database the largest
 * hop on the path, which this widget used to do, is false by its own figures:
 * a reader who adds the bars up can see it pointing at the third-tallest one.
 */
export function RequestLifecycle({ staticFrame, presentation = false }: StaticFrameProps) {
  const palette = usePalette();
  const [cacheHit, setCacheHit] = useState(false);
  // Nothing on a lesson page moves unprompted. The trace holds its finished
  // state until the reader sends a request, and then plays once.
  const [run, setRun] = useState(0);
  const frame = useFrame(staticFrame, {
    durationInFrames: 150,
    loop: false,
    settledFrame: 150,
    restartKey: run,
  });

  const active = HOPS.filter((hop) => !(cacheHit && hop.onMissOnly));
  const total = active.reduce((sum, hop) => sum + hop.ms, 0);

  const drawing = ({ compact }: WidgetLayout) => {
    const L = compact ? COMPACT : WIDE;
    const fs = (size: number) => Math.round(size * L.scale);

    // Wide lays the chain out horizontally; compact runs it down the left.
    const chainWidth = compact ? 240 : 400;
    const step = chainWidth / Math.max(1, active.length - 1);
    const positionOf = (index: number): Point =>
      compact
        ? { x: 130, y: 70 + index * (280 / Math.max(1, active.length - 1)) }
        : { x: 60 + index * (step * 0.0 + 70), y: L.chainY };

    const path = active.map((_, i) => positionOf(i));
    const travel = packetTravel(frame, 12, 110, path);

    return (
      <Stage
        width={L.width}
        height={L.height}
        background={!presentation}
        title="The life of a request"
      >
        <Label
          x={compact ? 130 : 60}
          y={compact ? 34 : 74}
          size={fs(FONT.small)}
          color={palette.textMuted}
          anchor={compact ? 'middle' : 'start'}
        >
          {cacheHit ? 'Cache hit' : 'Cache miss'}
        </Label>

        {path.map((point, i) => {
          const next = path[i + 1];
          return next ? (
            <Arrow
              key={`edge-${i}`}
              from={point}
              to={next}
              color={palette.border}
              width={2}
              opacity={fadeIn(frame, 0, 10)}
              head={false}
            />
          ) : null;
        })}

        {active.map((hop, i) => {
          const Node = NODE_FOR[hop.kind];
          const at = path[i] as Point;
          const reached = travel.t >= i / Math.max(1, active.length - 1);
          return (
            <g key={hop.id} opacity={fadeIn(frame, i * 3, 12)}>
              <Node
                x={at.x}
                y={at.y}
                width={fs(compact ? 92 : 58)}
                height={fs(compact ? 56 : 42)}
                label={hop.label}
                highlight={reached ? 1 : 0}
              />
            </g>
          );
        })}

        {travel.visible ? (
          <Packet at={travel.point} size={fs(13)} color={palette.packet} trail={fs(16)} />
        ) : null}

        {/* ---- where the time goes ---- */}
        <g opacity={fadeIn(frame, 16, 14)} transform={`translate(${L.panelX} ${L.panelY})`}>
          <Label x={0} y={0} size={fs(FONT.small)} color={palette.textMuted} anchor="start">
            Where the time goes
          </Label>
          {active.map((hop, i) => {
            const barWidth = compact ? 300 : 240;
            const y = fs(26) + i * fs(30);
            return (
              <g key={hop.id}>
                <Label
                  x={0}
                  y={y + fs(9)}
                  size={fs(FONT.sublabel)}
                  color={palette.text}
                  anchor="start"
                >
                  {hop.label}
                </Label>
                <rect
                  x={fs(compact ? 150 : 110)}
                  y={y}
                  width={Math.max(2, (hop.ms / 60) * barWidth * 0.5)}
                  height={fs(14)}
                  rx={3}
                  fill={hop.ms >= 20 ? palette.warn : palette.accent}
                  opacity={0.85}
                />
                <text
                  x={fs(compact ? 460 : 350)}
                  y={y + fs(12)}
                  textAnchor="end"
                  fontSize={fs(FONT.sublabel)}
                  fill={palette.textMuted}
                  style={{ fontFamily: MONO_STACK }}
                >
                  {`${hop.ms} ms`}
                </text>
              </g>
            );
          })}
          <line
            x1={0}
            y1={fs(26) + active.length * fs(30) + fs(6)}
            x2={fs(compact ? 460 : 350)}
            y2={fs(26) + active.length * fs(30) + fs(6)}
            stroke={palette.border}
            strokeWidth={1}
          />
          <text
            x={0}
            y={fs(26) + active.length * fs(30) + fs(32)}
            fontSize={fs(24)}
            fontWeight={700}
            fill={palette.text}
            style={{ fontFamily: MONO_STACK }}
          >
            {`${total} ms total`}
          </text>
          {/* Two lines, because the honest reading of these bars takes two: what
              dominates a cold request, and what a cache can actually remove.
              The wide layout gives this column about 330px; the longest line
              here is 44 characters and measured about 275px, so 52 is the
              ceiling. Checked on a rendered frame, not counted in the source. */}
          <Caption
            x={0}
            y={fs(26) + active.length * fs(30) + fs(54)}
            size={fs(FONT.small)}
            color={palette.textMuted}
            anchor="start"
            lines={
              cacheHit
                ? [
                    'the database hop is skipped entirely',
                    'a cache cannot touch DNS or the handshake',
                  ]
                : [
                    `DNS and the handshake are ${SETUP_MS} of these ${total} ms`,
                    `the database is ${DB_MS} of the remaining ${total - SETUP_MS} ms`,
                  ]
            }
          />
        </g>

        {presentation ? null : (
          <rect
            x={0}
            y={0}
            width={L.width}
            height={L.height}
            fill={withAlpha(palette.bg, 0)}
            pointerEvents="none"
          />
        )}
      </Stage>
    );
  };

  return (
    <WidgetFrame
      id="RequestLifecycle"
      title="The life of a request"
      presentation={presentation}
      ratio={WIDE.width / WIDE.height}
      compactRatio={COMPACT.width / COMPACT.height}
      caption="Representative figures for a warm service in one region. The relative size of each hop is the point, not the absolute numbers."
      controls={
        <>
          <WidgetButton
            onClick={() => setRun((n) => n + 1)}
            title="Replay the request from the client"
          >
            Send a request
          </WidgetButton>
          <WidgetButton
            active={!cacheHit}
            onClick={() => {
              setCacheHit(false);
              setRun((n) => n + 1);
            }}
          >
            Cache miss
          </WidgetButton>
          <WidgetButton
            active={cacheHit}
            onClick={() => {
              setCacheHit(true);
              setRun((n) => n + 1);
            }}
          >
            Cache hit
          </WidgetButton>
        </>
      }
    >
      {drawing}
    </WidgetFrame>
  );
}
