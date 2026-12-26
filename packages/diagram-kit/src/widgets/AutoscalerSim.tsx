'use client';

import { useState } from 'react';
import type { StaticFrameProps } from '../anim/clock';
import { useFrame } from '../anim/clock';
import { progress } from '../anim/interpolate';
import { easeOutCubic } from '../anim/easing';
import { withAlpha } from '../theme/palette';
import { usePalette } from '../theme/theme';
import { Stage } from '../primitives/Stage';
import { Label } from '../primitives/Label';
import { FONT, MONO_STACK } from '../primitives/tokens';
import { WidgetButton, WidgetFrame, type WidgetLayout } from './WidgetFrame';

/** One simulated hour, sampled once a minute. */
const SPAN_MINUTES = 60;
/** Requests per second one instance serves at full tilt. */
const PER_INSTANCE = 150;
/** Utilisation the autoscaler aims at, so it adds before it is saturated. */
const TARGET_UTILISATION = 0.7;
/** The single machine bought up front, in requests per second. */
const BIG_BOX_CEILING = 900;
const MIN_INSTANCES = 2;
const MAX_INSTANCES = 16;
/** Top of the y axis. Above the spike, so the spike has somewhere to go. */
const Y_MAX = 1_600;

export type LoadPattern = 'ramp' | 'spike';
export type ScalingStrategy = 'up' | 'out' | 'both';

const WIDE = {
  width: 880,
  height: 470,
  plotLeft: 86,
  plotRight: 856,
  plotTop: 96,
  plotBottom: 340,
  readoutY: 378,
  readoutH: 76,
  scale: 1,
} as const;

const COMPACT = {
  width: 560,
  height: 780,
  plotLeft: 76,
  plotRight: 536,
  plotTop: 120,
  plotBottom: 440,
  readoutY: 500,
  readoutH: 230,
  scale: 1.4,
} as const;

export interface AutoscalerSimProps extends StaticFrameProps {
  /** Shape of the incoming load. Read directly in presentation. */
  pattern?: LoadPattern;
  /** Which capacity line or lines to draw. */
  strategy?: ScalingStrategy;
  /** Minutes between load changing and new capacity serving traffic. */
  warmupMinutes?: number;
}

/** Requests per second arriving at minute `t`. */
export function demandAt(pattern: LoadPattern, t: number): number {
  if (pattern === 'spike') return t >= 24 && t < 36 ? 1_450 : 150;
  return 150 + 700 * Math.sin((Math.PI * t) / SPAN_MINUTES);
}

/** Instances the autoscaler is running at minute `t`, given its warm-up lag. */
export function instancesAt(pattern: LoadPattern, t: number, warmup: number): number {
  const observed = demandAt(pattern, Math.max(0, t - warmup));
  const wanted = Math.ceil(observed / (PER_INSTANCE * TARGET_UTILISATION));
  return Math.min(MAX_INSTANCES, Math.max(MIN_INSTANCES, wanted));
}

export interface SimResult {
  /** Share of arriving requests that found no capacity, 0..1. */
  unservedShare: number;
  /** Instance-minutes paid for across the hour. */
  instanceMinutes: number;
  /** Share of paid capacity that served nothing, 0..1. */
  idleShare: number;
}

/** Runs the hour and totals what it cost and what it dropped. */
export function simulate(
  pattern: LoadPattern,
  strategy: Exclude<ScalingStrategy, 'both'>,
  warmup: number,
): SimResult {
  let demandTotal = 0;
  let unserved = 0;
  let capacityTotal = 0;
  let served = 0;

  for (let t = 0; t < SPAN_MINUTES; t += 1) {
    const demand = demandAt(pattern, t);
    const capacity =
      strategy === 'up' ? BIG_BOX_CEILING : instancesAt(pattern, t, warmup) * PER_INSTANCE;
    demandTotal += demand;
    capacityTotal += capacity;
    served += Math.min(demand, capacity);
    unserved += Math.max(0, demand - capacity);
  }

  return {
    unservedShare: demandTotal === 0 ? 0 : unserved / demandTotal,
    instanceMinutes: capacityTotal / PER_INSTANCE,
    idleShare: capacityTotal === 0 ? 0 : 1 - served / capacityTotal,
  };
}

/**
 * An hour of traffic against two ways of having capacity for it: one machine
 * bought in advance, and a fleet that follows the load a few minutes late.
 *
 * The figure the widget exists for is the pair of costs. The big box wastes
 * capacity all night and still has a ceiling; the fleet wastes almost none and
 * still drops requests for as long as a new instance takes to boot. Neither
 * column is empty, which is the lesson.
 */
export function AutoscalerSim({
  staticFrame,
  presentation = false,
  pattern = 'ramp',
  strategy = 'both',
  warmupMinutes = 3,
}: AutoscalerSimProps) {
  const palette = usePalette();
  const [patternState, setPattern] = useState<LoadPattern>(pattern);
  const [strategyState, setStrategy] = useState<ScalingStrategy>(strategy);
  const [warmupState, setWarmup] = useState(warmupMinutes);
  const [change, setChange] = useState(0);

  const frame = useFrame(staticFrame, {
    durationInFrames: 50,
    loop: false,
    settledFrame: 50,
    restartKey: change,
  });

  const activePattern = presentation ? pattern : patternState;
  const activeStrategy = presentation ? strategy : strategyState;
  const activeWarmup = presentation ? warmupMinutes : warmupState;

  const showBox = activeStrategy !== 'out';
  const showFleet = activeStrategy !== 'up';

  const boxResult = simulate(activePattern, 'up', activeWarmup);
  const fleetResult = simulate(activePattern, 'out', activeWarmup);

  const drawing = ({ compact }: WidgetLayout) => {
    const L = compact ? COMPACT : WIDE;
    const fs = (size: number) => Math.round(size * L.scale);
    const plotW = L.plotRight - L.plotLeft;
    const plotH = L.plotBottom - L.plotTop;
    const x = (t: number) => L.plotLeft + (t / SPAN_MINUTES) * plotW;
    const y = (rps: number) => L.plotBottom - (Math.min(rps, Y_MAX) / Y_MAX) * plotH;

    // The chart is complete on arrival and redraws left to right only when the
    // reader changes a control (D-027).
    const drawn = progress(frame, 0, 34, easeOutCubic);
    const lastMinute = Math.max(1, Math.round(SPAN_MINUTES * drawn));

    const samples = Array.from({ length: lastMinute + 1 }, (_, t) => t);
    const line = (value: (t: number) => number, step = false): string =>
      samples
        .map((t, i) => {
          const px = x(t);
          const py = y(value(t));
          if (i === 0) return `M ${px} ${py}`;
          if (!step) return `L ${px} ${py}`;
          const previous = samples[i - 1] as number;
          return `L ${px} ${y(value(previous))} L ${px} ${py}`;
        })
        .join(' ');

    const fleetCapacity = (t: number) => instancesAt(activePattern, t, activeWarmup) * PER_INSTANCE;

    /** Minutes where arriving load had nowhere to go, under the shown lines. */
    const shortfalls = samples.slice(0, -1).filter((t) => {
      const demand = demandAt(activePattern, t);
      const capacity = showFleet && !showBox ? fleetCapacity(t) : BIG_BOX_CEILING;
      return demand > capacity;
    });

    const gridValues = [0, 400, 800, 1_200, 1_600];

    const readout = (
      key: string,
      column: number,
      title: string,
      paid: string,
      dropped: string,
      colour: string,
    ) => {
      const w = compact ? L.plotRight - L.plotLeft : (plotW - 24) / 2;
      const rx = compact ? L.plotLeft : L.plotLeft + column * (w + 24);
      const ry = compact ? L.readoutY + column * 108 : L.readoutY;
      return (
        <g key={key}>
          <rect
            x={rx}
            y={ry}
            width={w}
            height={compact ? 96 : L.readoutH}
            rx={8}
            fill={withAlpha(colour, 0.08)}
            stroke={withAlpha(colour, 0.45)}
            strokeWidth={1.5}
          />
          <Label x={rx + 14} y={ry + fs(20)} size={fs(FONT.sublabel)} color={colour} anchor="start">
            {title}
          </Label>
          <text
            x={rx + 14}
            y={ry + fs(44)}
            fontSize={fs(FONT.label)}
            fontWeight={700}
            fill={palette.text}
            style={{ fontFamily: MONO_STACK }}
          >
            {paid}
          </text>
          <text
            x={rx + 14}
            y={ry + fs(64)}
            fontSize={fs(FONT.label)}
            fontWeight={700}
            fill={palette.text}
            style={{ fontFamily: MONO_STACK }}
          >
            {dropped}
          </text>
        </g>
      );
    };

    return (
      <Stage
        width={L.width}
        height={L.height}
        background={!presentation}
        title="An hour of traffic against two ways of having capacity"
      >
        <Label
          x={L.plotLeft - 62}
          y={compact ? 34 : 36}
          size={fs(FONT.heading)}
          color={palette.text}
          anchor="start"
        >
          {activePattern === 'spike' ? 'A spike, arriving in one minute' : 'An ordinary daily ramp'}
        </Label>
        <Label
          x={L.plotLeft - 62}
          y={compact ? 66 : 64}
          size={fs(FONT.sublabel)}
          color={palette.textMuted}
          anchor="start"
        >
          {`One hour, requests per second. New instances start serving ${activeWarmup} minutes late.`}
        </Label>

        {gridValues.map((value) => (
          <g key={`grid-${value}`}>
            <line
              x1={L.plotLeft}
              y1={y(value)}
              x2={L.plotRight}
              y2={y(value)}
              stroke={palette.grid}
              strokeWidth={1}
            />
            <text
              x={L.plotLeft - 10}
              y={y(value) + 4}
              textAnchor="end"
              fontSize={fs(FONT.small)}
              fill={palette.textMuted}
              style={{ fontFamily: MONO_STACK }}
            >
              {value === 0 ? '0' : `${value / 1_000 >= 1 ? `${value / 1_000}k` : value}`}
            </text>
          </g>
        ))}

        {/* Where demand had no capacity. One band per minute, so a run of them
            reads as an outage with a width. */}
        {shortfalls.map((t) => {
          const demand = demandAt(activePattern, t);
          const capacity = showFleet && !showBox ? fleetCapacity(t) : BIG_BOX_CEILING;
          return (
            <rect
              key={`short-${t}`}
              x={x(t)}
              y={y(demand)}
              width={x(t + 1) - x(t) + 0.5}
              height={Math.max(1, y(capacity) - y(demand))}
              fill={palette.danger}
              fillOpacity={0.28}
            />
          );
        })}

        {showBox ? (
          <>
            <line
              x1={L.plotLeft}
              y1={y(BIG_BOX_CEILING)}
              x2={x(lastMinute)}
              y2={y(BIG_BOX_CEILING)}
              stroke={palette.warn}
              strokeWidth={3}
            />
            <Label
              x={L.plotRight - 6}
              y={y(BIG_BOX_CEILING) - 12}
              size={fs(FONT.sublabel)}
              color={palette.warn}
              anchor="end"
            >
              {'the ceiling you bought'}
            </Label>
          </>
        ) : null}

        {showFleet ? (
          <path
            d={line(fleetCapacity, true)}
            fill="none"
            stroke={palette.compute}
            strokeWidth={3}
            strokeLinejoin="round"
          />
        ) : null}

        <path
          d={line((t) => demandAt(activePattern, t))}
          fill="none"
          stroke={palette.client}
          strokeWidth={3.5}
          strokeLinecap="round"
        />

        <line
          x1={L.plotLeft}
          y1={L.plotBottom}
          x2={L.plotRight}
          y2={L.plotBottom}
          stroke={palette.border}
          strokeWidth={1.5}
        />
        {[0, 15, 30, 45, 60].map((t) => (
          <text
            key={`tick-${t}`}
            x={x(t)}
            y={L.plotBottom + fs(20)}
            textAnchor="middle"
            fontSize={fs(FONT.small)}
            fill={palette.textMuted}
            style={{ fontFamily: MONO_STACK }}
          >
            {`${t}m`}
          </text>
        ))}

        {/* Right-aligned on the subtitle's line: starting at plotLeft put the
            legend directly under the subtitle, which is longer than it looks. */}
        <g>
          <rect
            x={L.plotRight - 240}
            y={L.plotTop - 24}
            width={14}
            height={4}
            fill={palette.client}
          />
          <Label
            x={L.plotRight - 218}
            y={L.plotTop - 20}
            size={fs(FONT.small)}
            color={palette.textMuted}
            anchor="start"
          >
            {'arriving load'}
          </Label>
          {showFleet ? (
            <>
              <rect
                x={L.plotRight - 112}
                y={L.plotTop - 24}
                width={14}
                height={4}
                fill={palette.compute}
              />
              <Label
                x={L.plotRight - 90}
                y={L.plotTop - 20}
                size={fs(FONT.small)}
                color={palette.textMuted}
                anchor="start"
              >
                {'fleet capacity'}
              </Label>
            </>
          ) : null}
        </g>

        {showBox
          ? readout(
              'box',
              0,
              'One bigger machine',
              `paid for ${Math.round(boxResult.instanceMinutes)} instance-minutes`,
              `${(boxResult.unservedShare * 100).toFixed(1)}% of requests above capacity`,
              palette.warn,
            )
          : null}
        {showFleet
          ? readout(
              'fleet',
              showBox ? 1 : 0,
              'An autoscaled fleet',
              `paid for ${Math.round(fleetResult.instanceMinutes)} instance-minutes`,
              `${(fleetResult.unservedShare * 100).toFixed(1)}% of requests above capacity`,
              palette.compute,
            )
          : null}
      </Stage>
    );
  };

  return (
    <WidgetFrame
      id="AutoscalerSim"
      title="An hour of traffic against two ways of having capacity"
      presentation={presentation}
      ratio={WIDE.width / WIDE.height}
      compactRatio={COMPACT.width / COMPACT.height}
      caption="One instance serves 150 requests per second and the autoscaler aims at 70% of that. Instance-minutes are capacity paid for, whether or not anything used it."
      controls={
        <>
          <WidgetButton
            active={patternState === 'ramp'}
            onClick={() => {
              setPattern('ramp');
              setChange((n) => n + 1);
            }}
          >
            Daily ramp
          </WidgetButton>
          <WidgetButton
            active={patternState === 'spike'}
            onClick={() => {
              setPattern('spike');
              setChange((n) => n + 1);
            }}
          >
            Spike
          </WidgetButton>
          <WidgetButton
            active={strategyState === 'up'}
            onClick={() => {
              setStrategy('up');
              setChange((n) => n + 1);
            }}
          >
            Bigger machine
          </WidgetButton>
          <WidgetButton
            active={strategyState === 'out'}
            onClick={() => {
              setStrategy('out');
              setChange((n) => n + 1);
            }}
          >
            Autoscaled fleet
          </WidgetButton>
          <WidgetButton
            active={strategyState === 'both'}
            onClick={() => {
              setStrategy('both');
              setChange((n) => n + 1);
            }}
          >
            Both
          </WidgetButton>
          <WidgetButton
            active={warmupState === 3}
            onClick={() => {
              setWarmup(3);
              setChange((n) => n + 1);
            }}
          >
            3 min warm-up
          </WidgetButton>
          <WidgetButton
            active={warmupState === 8}
            onClick={() => {
              setWarmup(8);
              setChange((n) => n + 1);
            }}
          >
            8 min warm-up
          </WidgetButton>
        </>
      }
    >
      {drawing}
    </WidgetFrame>
  );
}
