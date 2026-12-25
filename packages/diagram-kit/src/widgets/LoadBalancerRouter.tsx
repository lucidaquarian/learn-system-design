'use client';

import { useMemo, useState } from 'react';
import type { StaticFrameProps } from '../anim/clock';
import { useFrame } from '../anim/clock';
import { fadeIn } from '../anim/helpers';
import { hash32 } from '../lib/hash-ring';
import type { Point } from '../anim/geometry';
import { usePalette } from '../theme/theme';
import { Stage } from '../primitives/Stage';
import { Label } from '../primitives/Label';
import { Arrow } from '../primitives/Arrow';
import { Packet } from '../primitives/Packet';
import { Client } from '../primitives/Client';
import { Server } from '../primitives/Server';
import { LoadBalancer } from '../primitives/LoadBalancer';
import { FONT, MONO_STACK } from '../primitives/tokens';
import { WidgetButton, WidgetFrame, type WidgetLayout } from './WidgetFrame';

export type LoadBalancerRouterProps = StaticFrameProps;

type Algorithm = 'round-robin' | 'least-connections' | 'hash';

const ALGORITHMS: { id: Algorithm; label: string; blurb: string }[] = [
  {
    id: 'round-robin',
    label: 'Round robin',
    blurb:
      'Each instance in turn, regardless of what it is already doing. Even counts, uneven load whenever requests differ in cost.',
  },
  {
    id: 'least-connections',
    label: 'Least connections',
    blurb:
      'Whichever instance is handling fewest requests right now. Follows real load, which is why a slow instance stops being sent more work.',
  },
  {
    id: 'hash',
    label: 'Hash the client',
    blurb:
      'The same client lands on the same instance while the pool is unchanged. Useful for cache locality; it is also how sticky sessions are built, with all that costs.',
  },
];

/** Eight requests, four of them from one noisy client, so the algorithms differ. */
const REQUESTS = [
  { id: 'r1', client: 'alice', cost: 1 },
  { id: 'r2', client: 'bob', cost: 4 },
  { id: 'r3', client: 'alice', cost: 1 },
  { id: 'r4', client: 'carol', cost: 1 },
  { id: 'r5', client: 'bob', cost: 4 },
  { id: 'r6', client: 'alice', cost: 1 },
  { id: 'r7', client: 'dave', cost: 1 },
  { id: 'r8', client: 'alice', cost: 1 },
];

const INSTANCES = ['app-1', 'app-2', 'app-3'];

interface Placement {
  /** Instance index per request, in order. */
  target: number[];
  /** Total cost landing on each instance. */
  load: number[];
}

/** Where each request goes, and what that leaves each instance holding. */
function place(algorithm: Algorithm, downIndex: number): Placement {
  const healthy = INSTANCES.map((_, i) => i).filter((i) => i !== downIndex);
  const load = INSTANCES.map(() => 0);
  const target: number[] = [];
  let cursor = 0;

  for (const request of REQUESTS) {
    let chosen: number;
    if (algorithm === 'round-robin') {
      chosen = healthy[cursor % healthy.length] as number;
      cursor += 1;
    } else if (algorithm === 'least-connections') {
      chosen = healthy.reduce((best, i) =>
        (load[i] as number) < (load[best] as number) ? i : best,
      );
    } else {
      chosen = healthy[hash32(request.client) % healthy.length] as number;
    }
    target.push(chosen);
    load[chosen] = (load[chosen] as number) + request.cost;
  }
  return { target, load };
}

const WIDE = { width: 820, height: 470 } as const;
const COMPACT = { width: 560, height: 820 } as const;

/**
 * Where each request lands, under three algorithms and with one instance
 * removed.
 *
 * The requests are deliberately uneven in cost — one client sends four times
 * the work — because on equal-cost requests all three algorithms agree and the
 * widget would teach nothing.
 */
export function LoadBalancerRouter({ staticFrame, presentation = false }: LoadBalancerRouterProps) {
  const palette = usePalette();
  const [algorithm, setAlgorithm] = useState<Algorithm>('round-robin');
  const [down, setDown] = useState(false);
  const [run, setRun] = useState(0);

  const downIndex = down ? 1 : -1;
  const { target, load } = useMemo(() => place(algorithm, downIndex), [algorithm, downIndex]);
  const spread = Math.max(...load) - Math.min(...load.filter((_, i) => i !== downIndex));

  const frame = useFrame(staticFrame, {
    durationInFrames: 170,
    loop: false,
    settledFrame: 170,
    restartKey: `${algorithm}:${down}:${run}`,
  });

  const blurb = ALGORITHMS.find((a) => a.id === algorithm)?.blurb ?? '';

  const drawing = ({ compact }: WidgetLayout) => {
    const L = compact ? COMPACT : WIDE;
    const clientX = compact ? 70 : 92;
    const lbAt: Point = compact ? { x: 280, y: 330 } : { x: 360, y: 250 };
    const instX = compact ? 460 : 630;
    const instY = (i: number) => (compact ? 500 + i * 100 : 120 + i * 130);
    const reqY = (i: number) => (compact ? 90 + i * 26 : 80 + i * 44);

    return (
      <Stage
        width={L.width}
        height={L.height}
        background={!presentation}
        title="Where each request lands"
      >
        <Label x={clientX + 40} y={44} size={FONT.small} color={palette.textMuted} anchor="middle">
          {'Requests, in order'}
        </Label>

        {REQUESTS.map((request, i) => {
          const landing = target[i] as number;
          const y = reqY(i);
          const arrive = i / REQUESTS.length;
          const seen = frame / 150 >= arrive;
          return (
            <g key={request.id} opacity={fadeIn(frame, i * 2, 10)}>
              <Packet
                at={{ x: clientX, y }}
                size={request.cost > 1 ? 16 : 11}
                color={seen ? palette.client : palette.border}
              />
              <text
                x={clientX + 16}
                y={y + 4}
                fontSize={FONT.small}
                fill={seen ? palette.text : palette.textMuted}
                style={{ fontFamily: MONO_STACK }}
              >
                {`${request.client}${request.cost > 1 ? ' (heavy)' : ''}`}
              </text>
              <Arrow
                from={{ x: clientX + 112, y }}
                to={{ x: lbAt.x - 60, y: lbAt.y + (y - lbAt.y) * 0.12 }}
                progress={seen ? 1 : 0.0001}
                color={palette.border}
                width={1.2}
                head={false}
                opacity={0.6}
              />
              <Arrow
                from={{ x: lbAt.x + 60, y: lbAt.y + (y - lbAt.y) * 0.12 }}
                to={{ x: instX - 68, y: instY(landing) + (i - 3.5) * 5 }}
                progress={seen ? 1 : 0.0001}
                color={request.cost > 1 ? palette.warn : palette.accent}
                width={request.cost > 1 ? 2.4 : 1.4}
                opacity={seen ? 0.9 : 0}
              />
            </g>
          );
        })}

        <Client
          x={clientX + 56}
          y={L.height - (compact ? 250 : 74)}
          width={92}
          height={60}
          label="Clients"
        />

        <LoadBalancer
          x={lbAt.x}
          y={lbAt.y}
          width={118}
          height={86}
          label="Balancer"
          sublabel={ALGORITHMS.find((a) => a.id === algorithm)?.label}
        />

        {INSTANCES.map((instance, i) => {
          const isDown = i === downIndex;
          const share = load[i] as number;
          const max = Math.max(1, ...load);
          return (
            <g key={instance}>
              <Server
                x={instX}
                y={instY(i)}
                width={116}
                height={62}
                label={instance}
                color={isDown ? palette.danger : palette.compute}
                {...(isDown ? { status: 'danger' as const } : { status: 'ok' as const })}
                dimmed={isDown}
              />
              <rect
                x={instX + 66}
                y={instY(i) - 10}
                width={92}
                height={20}
                rx={5}
                fill={palette.surfaceAlt}
                stroke={palette.border}
                strokeWidth={1}
              />
              <rect
                x={instX + 66}
                y={instY(i) - 10}
                width={Math.max(2, 92 * (share / max)) * Math.min(1, frame / 60)}
                height={20}
                rx={5}
                fill={isDown ? palette.danger : share === max ? palette.warn : palette.ok}
                opacity={0.8}
              />
              <text
                x={instX + 166}
                y={instY(i) + 5}
                fontSize={FONT.small}
                fill={palette.textMuted}
                style={{ fontFamily: MONO_STACK }}
              >
                {isDown ? 'drained' : `${share} units`}
              </text>
            </g>
          );
        })}

        <g transform={`translate(${L.width / 2} ${L.height - 28})`}>
          <text
            x={0}
            y={0}
            textAnchor="middle"
            fontSize={20}
            fontWeight={700}
            fill={spread <= 2 ? palette.ok : palette.warn}
            style={{ fontFamily: MONO_STACK }}
          >
            {`busiest minus quietest: ${spread} units`}
          </text>
        </g>
      </Stage>
    );
  };

  return (
    <WidgetFrame
      id="LoadBalancerRouter"
      title="Where each request lands"
      presentation={presentation}
      ratio={WIDE.width / WIDE.height}
      compactRatio={COMPACT.width / COMPACT.height}
      caption={`${blurb} Requests marked heavy cost four times what the others do, which is why the three algorithms disagree.`}
      controls={
        <>
          {ALGORITHMS.map((a) => (
            <WidgetButton
              key={a.id}
              active={a.id === algorithm}
              onClick={() => {
                setAlgorithm(a.id);
                setRun((n) => n + 1);
              }}
            >
              {a.label}
            </WidgetButton>
          ))}
          <WidgetButton
            active={down}
            onClick={() => {
              setDown((d) => !d);
              setRun((n) => n + 1);
            }}
            title="Fail a health check on app-2 and drain it"
          >
            Fail app-2
          </WidgetButton>
        </>
      }
    >
      {drawing}
    </WidgetFrame>
  );
}
