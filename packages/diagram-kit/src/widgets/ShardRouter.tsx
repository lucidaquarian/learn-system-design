'use client';

import { useState } from 'react';
import type { StaticFrameProps } from '../anim/clock';
import { useFrame } from '../anim/clock';
import { progress } from '../anim/interpolate';
import { easeOutCubic } from '../anim/easing';
import { withAlpha } from '../theme/palette';
import { usePalette } from '../theme/theme';
import { Stage } from '../primitives/Stage';
import { Caption, Label } from '../primitives/Label';
import { Arrow } from '../primitives/Arrow';
import { LoadBalancer } from '../primitives/LoadBalancer';
import { MONO_STACK } from '../primitives/tokens';
import { WidgetButton, WidgetFrame, type WidgetLayout } from './WidgetFrame';

type KeyId = 'user' | 'time' | 'country';

const KEYS: readonly { id: KeyId; label: string; expression: string }[] = [
  { id: 'user', label: 'Hash of user', expression: 'hash(user_id) % 6' },
  { id: 'time', label: 'Range of date', expression: 'range(created_at)' },
  { id: 'country', label: 'Range of country', expression: 'range(country)' },
];

/** The three queries the service actually has to serve. */
const QUERIES = [
  'One user, last 50 tickets',
  'Everything created yesterday',
  'Count by status, all tenants',
] as const;

interface KeyPlan {
  /** Share of rows on each of the six shards, as percentages summing to 100. */
  shares: number[];
  /** Shards each query must touch. 1 means single-shard. */
  fanOut: [number, number, number];
  /** Appears beside the query when it is single-shard but conditional. */
  caveat?: string;
  /** Pre-split: the compact stage is 560 wide and SVG does not wrap. */
  note: string[];
}

const PLANS: Record<KeyId, KeyPlan> = {
  user: {
    shares: [17, 16, 17, 17, 16, 17],
    fanOut: [1, 6, 6],
    note: ['Even rows and even traffic — until one user', 'is far larger than the rest.'],
  },
  time: {
    shares: [4, 6, 9, 14, 22, 45],
    fanOut: [6, 1, 6],
    note: ['Every new write lands on the newest shard,', 'and the old shards go idle.'],
  },
  country: {
    shares: [46, 21, 13, 10, 7, 3],
    fanOut: [1, 6, 6],
    caveat: 'only if the request carries the country',
    note: ['Rows sit near the users who read them,', 'and one country is nearly half the data.'],
  },
};

const SHARDS = 6;

const WIDE = {
  width: 920,
  height: 480,
  scale: 1,
  queryX: 24,
  queryW: 318,
  queryY: 96,
  queryGap: 76,
  router: { x: 420, y: 216 },
  chartX: 512,
  chartW: 384,
  baseline: 352,
  barMax: 196,
  footerY: 438,
  stacked: false,
} as const;

const COMPACT = {
  width: 560,
  height: 980,
  scale: 1.25,
  queryX: 36,
  queryW: 488,
  queryY: 96,
  queryGap: 92,
  router: { x: 280, y: 430 },
  chartX: 60,
  chartW: 440,
  baseline: 800,
  barMax: 250,
  footerY: 886,
  stacked: true,
} as const;

export type ShardRouterProps = StaticFrameProps;

/**
 * One dataset, six shards, and three partition keys to choose between.
 *
 * Changing the key changes two things at once — which queries can be answered
 * from a single shard, and how evenly the rows land — and no key is good at
 * both for every query. That is the lesson; the widget exists so the reader
 * makes the trade themselves rather than reading about it.
 */
export function ShardRouter({ staticFrame, presentation = false }: ShardRouterProps) {
  const palette = usePalette();
  const [key, setKey] = useState<KeyId>('user');
  const [run, setRun] = useState(0);
  const frame = useFrame(staticFrame, {
    durationInFrames: 60,
    loop: false,
    settledFrame: 60,
    restartKey: run,
  });

  const plan = PLANS[key];
  const chosen = KEYS.find((k) => k.id === key) as (typeof KEYS)[number];
  const largest = Math.max(...plan.shares);
  const grow = progress(frame, 4, 22, easeOutCubic);

  const drawing = ({ compact }: WidgetLayout) => {
    const L = compact ? COMPACT : WIDE;
    const fs = (size: number) => Math.round(size * L.scale);

    const barW = (L.chartW - (SHARDS - 1) * fs(16)) / SHARDS;
    const barX = (i: number) => L.chartX + i * (barW + fs(16));
    const barH = (share: number) => (share / largest) * L.barMax * grow;

    // The first query's route, drawn from the router to the shards it touches.
    const touched = plan.fanOut[0] === 1 ? [2] : [0, 1, 2, 3, 4, 5];

    return (
      <Stage
        width={L.width}
        height={L.height}
        background={!presentation}
        title="One dataset, six shards, three partition keys"
      >
        <text x={L.queryX} y={fs(40)} fontSize={fs(16)} fontWeight={650} fill={palette.text}>
          Partition key
        </text>
        <text
          x={L.queryX}
          y={fs(66)}
          fontSize={fs(17)}
          fill={palette.route}
          style={{ fontFamily: MONO_STACK }}
        >
          {chosen.expression}
        </text>

        {QUERIES.map((query, i) => {
          const fan = plan.fanOut[i] as number;
          const single = fan === 1;
          const colour = single ? palette.ok : palette.danger;
          const y = L.queryY + i * L.queryGap;
          return (
            <g key={query}>
              <rect
                x={L.queryX}
                y={y}
                width={L.queryW}
                height={fs(58)}
                rx={8}
                fill={palette.surface}
                stroke={colour}
                strokeWidth={1.6}
              />
              <text x={L.queryX + fs(16)} y={y + fs(24)} fontSize={fs(14)} fill={palette.text}>
                {query}
              </text>
              <text
                x={L.queryX + fs(16)}
                y={y + fs(45)}
                fontSize={fs(13)}
                fontWeight={650}
                fill={colour}
              >
                {single
                  ? `1 shard${i === 0 && plan.caveat ? ' *' : ''}`
                  : `${fan} shards, then merge`}
              </text>
            </g>
          );
        })}

        {plan.caveat && plan.fanOut[0] === 1 && !compact ? (
          <text
            x={L.queryX}
            y={L.queryY + 3 * L.queryGap + fs(2)}
            fontSize={fs(12)}
            fill={palette.textMuted}
          >
            {`* ${plan.caveat}`}
          </text>
        ) : null}

        <LoadBalancer x={L.router.x} y={L.router.y} width={fs(84)} height={fs(62)} label="router" />
        <Arrow
          from={
            compact
              ? { x: L.router.x, y: L.queryY + 3 * L.queryGap - fs(16) }
              : { x: L.queryX + L.queryW + fs(6), y: L.queryY + fs(29) }
          }
          to={
            compact
              ? { x: L.router.x, y: L.router.y - fs(40) }
              : { x: L.router.x - fs(44), y: L.router.y - fs(6) }
          }
          color={palette.client}
          width={1.8}
        />

        {touched.map((i) => (
          <Arrow
            key={i}
            from={
              compact
                ? { x: L.router.x, y: L.router.y + fs(38) }
                : { x: L.router.x + fs(44), y: L.router.y }
            }
            to={{ x: barX(i) + barW / 2, y: L.baseline - barH(plan.shares[i] as number) - fs(30) }}
            color={touched.length === 1 ? palette.ok : palette.danger}
            width={1.6}
            opacity={0.75}
          />
        ))}

        {/* the distribution itself */}
        <line
          x1={L.chartX - fs(10)}
          y1={L.baseline}
          x2={L.chartX + L.chartW + fs(10)}
          y2={L.baseline}
          stroke={palette.border}
          strokeWidth={1.6}
        />
        {plan.shares.map((share, i) => {
          const h = barH(share);
          const hot = share === largest && largest > 20;
          return (
            <g key={i}>
              <rect
                x={barX(i)}
                y={L.baseline - h}
                width={barW}
                height={Math.max(2, h)}
                rx={4}
                fill={withAlpha(hot ? palette.danger : palette.data, 0.75)}
                stroke={hot ? palette.danger : palette.data}
                strokeWidth={1.4}
              />
              <text
                x={barX(i) + barW / 2}
                y={L.baseline - h - fs(8)}
                textAnchor="middle"
                fontSize={fs(13)}
                fontWeight={600}
                fill={hot ? palette.danger : palette.textMuted}
                style={{ fontFamily: MONO_STACK }}
              >
                {`${share}%`}
              </text>
              <text
                x={barX(i) + barW / 2}
                y={L.baseline + fs(20)}
                textAnchor="middle"
                fontSize={fs(12)}
                fill={palette.textMuted}
              >
                {i + 1}
              </text>
            </g>
          );
        })}
        <Label
          x={L.chartX + L.chartW / 2}
          y={L.baseline + fs(44)}
          size={fs(13)}
          color={palette.textMuted}
        >
          {`share of rows per shard — largest holds ${largest}%`}
        </Label>

        <Caption
          x={L.width / 2}
          y={L.footerY}
          lines={
            compact && plan.caveat && plan.fanOut[0] === 1
              ? [...plan.note, `* ${plan.caveat}`]
              : [...plan.note]
          }
          size={fs(14)}
          color={palette.text}
          lineHeight={1.45}
        />
      </Stage>
    );
  };

  return (
    <WidgetFrame
      id="ShardRouter"
      title="Choosing a partition key"
      presentation={presentation}
      ratio={WIDE.width / WIDE.height}
      compactRatio={COMPACT.width / COMPACT.height}
      caption="Six shards, three partition keys, and the same three queries each time. No key makes every query single-shard, which is why the choice is made by the query you cannot afford to be slow."
      controls={KEYS.map((k) => (
        <WidgetButton
          key={k.id}
          active={key === k.id}
          onClick={() => {
            setKey(k.id);
            setRun((n) => n + 1);
          }}
        >
          {k.label}
        </WidgetButton>
      ))}
    >
      {drawing}
    </WidgetFrame>
  );
}
