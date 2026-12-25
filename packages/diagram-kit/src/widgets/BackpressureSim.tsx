'use client';

import { useState } from 'react';
import type { StaticFrameProps } from '../anim/clock';
import { useFrame } from '../anim/clock';
import { withAlpha } from '../theme/palette';
import { usePalette } from '../theme/theme';
import { Stage } from '../primitives/Stage';
import { Label } from '../primitives/Label';
import { Arrow } from '../primitives/Arrow';
import { FONT, MONO_STACK } from '../primitives/tokens';
import { WidgetButton, WidgetFrame, type WidgetLayout } from './WidgetFrame';

export type BackpressurePolicy = 'buffer' | 'block' | 'drop';

/** 0.1s a tick, twelve seconds of run. */
const BP_TICKS = 120;
const TICK_SECONDS = 0.1;
/** Messages a second. The consumer is deliberately the slower of the two. */
export const BP_PRODUCE_RATE = 100;
export const BP_CONSUME_RATE = 60;
/** Messages a bounded queue will hold. */
export const BP_QUEUE_CAPACITY = 200;
/** Top of the chart. The unbounded series runs past it, which is the point. */
const BP_DEPTH_AXIS = 560;

export interface BackpressureSeries {
  depth: number[];
  dropped: number[];
  blocked: boolean[];
}

/**
 * Twelve seconds of a producer running 40 messages a second faster than its
 * consumer, under each of the three things a system can do about it.
 */
export function simulateBackpressure(
  policy: BackpressurePolicy,
  ticks = BP_TICKS,
): BackpressureSeries {
  const perTick = BP_PRODUCE_RATE * TICK_SECONDS;
  const drainPerTick = BP_CONSUME_RATE * TICK_SECONDS;
  const depth: number[] = [];
  const dropped: number[] = [];
  const blocked: boolean[] = [];

  let current = 0;
  let shed = 0;
  for (let t = 0; t < ticks; t += 1) {
    if (policy === 'buffer') {
      current = Math.max(0, current + perTick - drainPerTick);
      blocked.push(false);
    } else {
      const room = BP_QUEUE_CAPACITY - current + drainPerTick;
      const accepted = Math.max(0, Math.min(perTick, room));
      current = Math.max(0, Math.min(BP_QUEUE_CAPACITY, current + accepted - drainPerTick));
      if (policy === 'drop') shed += perTick - accepted;
      blocked.push(policy === 'block' && accepted < perTick);
    }
    depth.push(current);
    dropped.push(shed);
  }
  return { depth, dropped, blocked };
}

interface PolicyCopy {
  /** Sentence case. 28 characters is the ceiling at the wide layout. */
  title: string;
  /** 70-character ceiling. */
  rule: string;
  /** What the third readout is called under this policy. */
  costLabel: string;
  button: string;
}

const POLICIES: Record<BackpressurePolicy, PolicyCopy> = {
  buffer: {
    title: 'Buffer it',
    rule: 'An unbounded queue absorbs the gap, and keeps absorbing it',
    costLabel: 'ceiling',
    button: 'Buffer',
  },
  block: {
    title: 'Slow the producer',
    rule: 'A bounded queue that blocks pushes the constraint back upstream',
    costLabel: 'who waits',
    button: 'Block',
  },
  drop: {
    title: 'Shed the excess',
    rule: 'A bounded queue that rejects keeps the survivors fast',
    costLabel: 'shed so far',
    button: 'Drop',
  },
};

interface Layout {
  width: number;
  height: number;
  marginX: number;
  /** Producer, queue and consumer side by side, or stacked. */
  stacked: boolean;
  stripY: number;
  chartTop: number;
  chartHeight: number;
  statsY: number;
  scale: number;
}

const WIDE: Layout = {
  width: 960,
  height: 470,
  marginX: 36,
  stacked: false,
  stripY: 112,
  chartTop: 166,
  chartHeight: 188,
  statsY: 404,
  scale: 1,
};

const COMPACT: Layout = {
  width: 560,
  height: 720,
  marginX: 26,
  stacked: true,
  stripY: 120,
  chartTop: 300,
  chartHeight: 190,
  statsY: 556,
  scale: 1.25,
};

export interface BackpressureSimProps extends StaticFrameProps {
  policy?: BackpressurePolicy;
}

/**
 * A producer faster than its consumer, and the three options.
 *
 * The chart is the argument: both bounded policies flatten on the capacity
 * line and the unbounded one sails past it, climbing for as long as the gap
 * lasts. What the three readouts under it say is that the queue depth you are
 * holding is also the wait you are promising.
 */
export function BackpressureSim({
  staticFrame,
  presentation = false,
  policy: initialPolicy = 'buffer',
}: BackpressureSimProps) {
  const palette = usePalette();
  const [policy, setPolicy] = useState<BackpressurePolicy>(initialPolicy);
  const [run, setRun] = useState(0);

  const DURATION = BP_TICKS;
  const frame = useFrame(staticFrame, {
    durationInFrames: DURATION,
    loop: false,
    settledFrame: DURATION,
    restartKey: run,
  });

  const series = simulateBackpressure(policy);
  const tick = Math.max(0, Math.min(BP_TICKS - 1, Math.floor(frame)));
  const depth = series.depth[tick] as number;
  const shed = series.dropped[tick] as number;
  const blocked = series.blocked[tick] as boolean;
  const copy = POLICIES[policy];

  /* The real cost of a deep queue: everything at the back of it is late by the
     time it takes to drain what is in front. */
  const waitSeconds = depth / BP_CONSUME_RATE;

  const costValue =
    policy === 'buffer'
      ? 'none'
      : policy === 'block'
        ? blocked
          ? 'the producer'
          : 'nobody yet'
        : `${Math.round(shed)} msgs`;

  const drawing = ({ compact }: WidgetLayout) => {
    const L = compact ? COMPACT : WIDE;
    const fs = (size: number) => Math.round(size * L.scale);
    const chartX = L.marginX + fs(40);
    const chartRight = L.width - L.marginX;
    const chartW = chartRight - chartX;
    const chartBottom = L.chartTop + L.chartHeight;
    const yFor = (d: number) =>
      chartBottom - (Math.min(d, BP_DEPTH_AXIS) / BP_DEPTH_AXIS) * L.chartHeight;
    const capacityY = yFor(BP_QUEUE_CAPACITY);

    const points = series.depth
      .slice(0, tick + 1)
      .map((d, t) => `${chartX + (t / (BP_TICKS - 1)) * chartW},${yFor(d)}`)
      .join(' ');

    // Producer, queue and consumer. Drawn complete from the first frame; only
    // the fill level and the chart move.
    const boxH = fs(44);
    const strip = L.stacked
      ? {
          producer: { x: L.marginX, y: L.stripY, w: fs(150) },
          queue: { x: L.marginX, y: L.stripY + fs(66), w: L.width - 2 * L.marginX },
          consumer: { x: L.marginX, y: L.stripY + fs(132), w: fs(150) },
        }
      : {
          producer: { x: L.marginX, y: L.stripY, w: 170 },
          queue: { x: L.marginX + 198, y: L.stripY, w: 442 },
          consumer: { x: L.marginX + 668, y: L.stripY, w: 184 },
        };

    const fill = Math.min(1, depth / BP_QUEUE_CAPACITY);
    const over = policy === 'buffer' && depth > BP_QUEUE_CAPACITY;
    const queueColour = over ? palette.danger : fill > 0.98 ? palette.warn : palette.queue;

    return (
      <Stage
        width={L.width}
        height={L.height}
        background={!presentation}
        title={`${copy.title}: a producer 40 messages a second faster than its consumer`}
      >
        <Label
          x={L.marginX}
          y={fs(30)}
          size={fs(FONT.heading)}
          weight={700}
          color={palette.text}
          anchor="start"
        >
          {copy.title}
        </Label>
        <Label x={L.marginX} y={fs(56)} size={fs(13)} color={palette.textMuted} anchor="start">
          {copy.rule}
        </Label>

        {/* Producer */}
        <rect
          x={strip.producer.x}
          y={strip.producer.y - boxH / 2}
          width={strip.producer.w}
          height={boxH}
          rx={7}
          fill={withAlpha(palette.compute, 0.16)}
          stroke={blocked ? palette.warn : palette.compute}
          strokeWidth={blocked ? 2.4 : 1.8}
        />
        <Label
          x={strip.producer.x + strip.producer.w / 2}
          y={strip.producer.y - fs(7)}
          size={fs(13)}
          weight={700}
          color={palette.text}
        >
          Producer
        </Label>
        <Label
          x={strip.producer.x + strip.producer.w / 2}
          y={strip.producer.y + fs(11)}
          size={fs(11)}
          color={blocked ? palette.warn : palette.textMuted}
          mono
        >
          {blocked ? `held at ${BP_CONSUME_RATE}/s` : `${BP_PRODUCE_RATE}/s`}
        </Label>

        {/* Queue, as a bar that fills */}
        <rect
          x={strip.queue.x}
          y={strip.queue.y - boxH / 2}
          width={strip.queue.w}
          height={boxH}
          rx={7}
          fill="none"
          stroke={queueColour}
          strokeWidth={1.8}
        />
        <rect
          x={strip.queue.x + 2}
          y={strip.queue.y - boxH / 2 + 2}
          width={Math.max(0, (strip.queue.w - 4) * fill)}
          height={boxH - 4}
          rx={5}
          fill={withAlpha(queueColour, 0.45)}
        />
        <Label
          x={strip.queue.x + strip.queue.w / 2}
          y={strip.queue.y}
          size={fs(13)}
          weight={700}
          color={palette.text}
          mono
        >
          {policy === 'buffer'
            ? `${Math.round(depth)} queued · no limit`
            : `${Math.round(depth)} / ${BP_QUEUE_CAPACITY} queued`}
        </Label>

        {/* Consumer */}
        <rect
          x={strip.consumer.x}
          y={strip.consumer.y - boxH / 2}
          width={strip.consumer.w}
          height={boxH}
          rx={7}
          fill={withAlpha(palette.compute, 0.16)}
          stroke={palette.compute}
          strokeWidth={1.8}
        />
        <Label
          x={strip.consumer.x + strip.consumer.w / 2}
          y={strip.consumer.y - fs(7)}
          size={fs(13)}
          weight={700}
          color={palette.text}
        >
          Consumer
        </Label>
        <Label
          x={strip.consumer.x + strip.consumer.w / 2}
          y={strip.consumer.y + fs(11)}
          size={fs(11)}
          color={palette.textMuted}
          mono
        >
          {`${BP_CONSUME_RATE}/s`}
        </Label>

        {L.stacked ? null : (
          <>
            <Arrow
              from={{ x: strip.producer.x + strip.producer.w + 8, y: strip.producer.y }}
              to={{ x: strip.queue.x - 8, y: strip.queue.y }}
              color={blocked ? palette.warn : palette.compute}
              width={2}
            />
            <Arrow
              from={{ x: strip.queue.x + strip.queue.w + 8, y: strip.queue.y }}
              to={{ x: strip.consumer.x - 8, y: strip.consumer.y }}
              color={palette.compute}
              width={2}
            />
          </>
        )}

        {/* The chart. Grid, capacity line and axis are there from frame 0; only
            the series grows. */}
        <rect
          x={chartX}
          y={L.chartTop}
          width={chartW}
          height={L.chartHeight}
          rx={6}
          fill={withAlpha(palette.grid, 0.5)}
          stroke={palette.border}
          strokeWidth={1}
        />
        <line
          x1={chartX}
          y1={capacityY}
          x2={chartRight}
          y2={capacityY}
          stroke={palette.warn}
          strokeWidth={1.6}
          strokeDasharray="8 7"
        />
        <Label
          x={chartRight - fs(6)}
          y={capacityY - fs(11)}
          size={fs(11)}
          color={palette.warn}
          anchor="end"
        >
          {`bounded capacity (${BP_QUEUE_CAPACITY})`}
        </Label>
        <Label
          x={chartX - fs(8)}
          y={L.chartTop + fs(8)}
          size={fs(11)}
          color={palette.textMuted}
          anchor="end"
          mono
        >
          {String(BP_DEPTH_AXIS)}
        </Label>
        <Label
          x={chartX - fs(8)}
          y={chartBottom - fs(4)}
          size={fs(11)}
          color={palette.textMuted}
          anchor="end"
          mono
        >
          0
        </Label>
        <Label
          x={chartX}
          y={chartBottom + fs(16)}
          size={fs(11)}
          color={palette.textMuted}
          anchor="start"
        >
          {'queue depth over 12 seconds'}
        </Label>
        {points ? (
          <polyline
            points={points}
            fill="none"
            stroke={over ? palette.danger : palette.accent}
            strokeWidth={2.6}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        ) : null}
        {over ? (
          <Label
            x={chartRight - fs(6)}
            y={L.chartTop + fs(18)}
            size={fs(12)}
            weight={700}
            color={palette.danger}
            anchor="end"
          >
            {'still climbing when the run ends'}
          </Label>
        ) : null}

        {(
          [
            { label: 'queue depth', value: `${Math.round(depth)}`, colour: queueColour },
            {
              label: 'wait at the back',
              value: `${waitSeconds.toFixed(1)} s`,
              colour: waitSeconds > 4 ? palette.danger : palette.text,
            },
            {
              label: copy.costLabel,
              value: costValue,
              colour:
                policy === 'buffer'
                  ? palette.danger
                  : policy === 'drop'
                    ? palette.warn
                    : palette.ok,
            },
          ] as const
        ).map((stat, i) => (
          <g
            key={stat.label}
            transform={
              compact
                ? `translate(${L.marginX} ${L.statsY + i * fs(44)})`
                : `translate(${L.marginX + i * 310} ${L.statsY})`
            }
          >
            <rect x={0} y={fs(-16)} width={3} height={fs(38)} rx={2} fill={palette.border} />
            <Label x={fs(14)} y={fs(-2)} size={fs(12)} color={palette.textMuted} anchor="start">
              {stat.label}
            </Label>
            <text
              x={fs(14)}
              y={fs(22)}
              fontSize={fs(17)}
              fontWeight={700}
              fill={stat.colour}
              style={{ fontFamily: MONO_STACK }}
            >
              {stat.value}
            </text>
          </g>
        ))}
      </Stage>
    );
  };

  return (
    <WidgetFrame
      id="BackpressureSim"
      title="One producer, one slower consumer, three things you can do about it"
      presentation={presentation}
      ratio={WIDE.width / WIDE.height}
      compactRatio={COMPACT.width / COMPACT.height}
      caption="The producer runs 100 messages a second into a consumer that drains 60. Both bounded policies flatten on the capacity line; the unbounded one is still climbing when the run ends, and the wait at the back of the queue climbs with it."
      controls={
        <>
          {(Object.keys(POLICIES) as BackpressurePolicy[]).map((id) => (
            <WidgetButton
              key={id}
              active={policy === id}
              onClick={() => {
                setPolicy(id);
                setRun((n) => n + 1);
              }}
            >
              {POLICIES[id].button}
            </WidgetButton>
          ))}
          <WidgetButton onClick={() => setRun((n) => n + 1)} title="Replay the twelve seconds">
            Replay
          </WidgetButton>
        </>
      }
    >
      {drawing}
    </WidgetFrame>
  );
}
