'use client';

import { useState } from 'react';
import type { StaticFrameProps } from '../anim/clock';
import { useFrame } from '../anim/clock';
import { easeOutCubic } from '../anim/easing';
import { clamp01, progress } from '../anim/interpolate';
import { withAlpha } from '../theme/palette';
import { usePalette } from '../theme/theme';
import { Stage } from '../primitives/Stage';
import { Label } from '../primitives/Label';
import { FONT, MONO_STACK } from '../primitives/tokens';
import { WidgetButton, WidgetFrame, type WidgetLayout } from './WidgetFrame';

/** Simulated span and resolution. */
export const RETRY_SPAN_SECONDS = 30;
const DT = 0.25;
const TICKS = Math.round(RETRY_SPAN_SECONDS / DT);

/** Requests a second the clients are actually trying to make. */
export const RETRY_DEMAND_RPS = 1_000;
/** What the dependency can serve when it is healthy. */
export const RETRY_CAPACITY_RPS = 2_000;
/** The dependency serves nothing across this span, in seconds. */
export const RETRY_OUTAGE = { from: 2, to: 7 } as const;
/** Attempts after the first. */
export const RETRIES_PER_REQUEST = 3;
/** First backoff step; each retry doubles it. */
const BASE_BACKOFF = 1;
/** Retries allowed as a share of successful requests, for the budget policy. */
const RETRY_BUDGET = 0.1;

export type RetryPolicy = 'none' | 'immediate' | 'backoff' | 'jitter' | 'budget';

export interface RetryTick {
  /** Seconds from the start. */
  at: number;
  /** Requests a second arriving at the dependency, first tries and retries. */
  attempts: number;
  /** Of those, the ones that are retries rather than first tries. */
  retries: number;
  /** Requests a second the dependency actually served. */
  served: number;
  capacity: number;
}

export interface RetryResult {
  ticks: RetryTick[];
  /** Highest attempt rate reached, as a multiple of healthy capacity. */
  peakMultiple: number;
  /** Total attempts per original request. */
  amplification: number;
  /** Share of original requests that succeeded on some attempt, 0..1. */
  eventualSuccess: number;
  /** Seconds from the end of the outage until attempts fall under capacity. */
  clearedAfter: number | null;
}

const capacityAt = (seconds: number): number =>
  seconds >= RETRY_OUTAGE.from && seconds < RETRY_OUTAGE.to ? 0 : RETRY_CAPACITY_RPS;

/** Ticks a retry on attempt `k` is spread across, and where it starts. */
function retrySchedule(policy: RetryPolicy, attempt: number): { offset: number; spread: number } {
  if (policy === 'immediate') return { offset: 1, spread: 1 };
  const windowSeconds = BASE_BACKOFF * 2 ** attempt;
  const windowTicks = Math.max(1, Math.round(windowSeconds / DT));
  // Backoff alone sends the whole cohort at one instant. Full jitter — sleep
  // for a random part of the wait rather than all of it — spreads it across
  // that wait, which also means it retries sooner on average.
  if (policy === 'backoff') return { offset: windowTicks, spread: 1 };
  return { offset: 1, spread: windowTicks };
}

/**
 * Where one cohort's retries land, as a share of the cohort, tick by tick.
 *
 * The main plot cannot show this. Its failures arrive in a continuous stream,
 * so nothing in it was ever synchronised, and backoff with and without jitter
 * end up in much the same place. Real storms start from a cohort that failed
 * together — a dependency that dropped every connection at one instant — and
 * that is the case jitter exists for. Computed by propagating the delay
 * distribution through each attempt, so it is the model's own arithmetic
 * rather than a picture of it.
 */
export function cohortProfile(policy: RetryPolicy, seconds = 9): number[] {
  const length = Math.round(seconds / DT);
  const landing = Array.from({ length }, () => 0);
  if (policy === 'none') return landing;

  // Mass of the cohort sitting at each tick, waiting to make its next attempt.
  let waiting: number[] = Array.from({ length }, (_, i) => (i === 0 ? 1 : 0));
  const budget = policy === 'budget' ? RETRY_BUDGET : 1;

  for (let attempt = 0; attempt < RETRIES_PER_REQUEST; attempt += 1) {
    const { offset, spread } = retrySchedule(policy, attempt);
    const next = Array.from({ length }, () => 0);
    for (let t = 0; t < length; t += 1) {
      const mass = (waiting[t] ?? 0) * (attempt === 0 ? budget : 1);
      if (mass <= 0) continue;
      for (let i = 0; i < spread; i += 1) {
        const target = t + offset + i;
        if (target >= length) break;
        next[target] = (next[target] ?? 0) + mass / spread;
        landing[target] = (landing[target] ?? 0) + mass / spread;
      }
    }
    waiting = next;
  }

  return landing;
}

/**
 * Five retry policies against one five-second outage.
 *
 * Requests are carried as rates rather than as individuals, with each tick
 * holding the rate arriving on each attempt number, so a retry can be capped at
 * `RETRIES_PER_REQUEST` without simulating every request. Failure is applied in
 * proportion across attempt numbers, which is what happens when a dependency is
 * refusing work rather than choosing whom to refuse.
 */
export function simulateRetries(policy: RetryPolicy): RetryResult {
  // scheduled[tick][attempt] = requests a second arriving then, on that attempt.
  const scheduled: number[][] = Array.from({ length: TICKS + 1 }, () =>
    Array.from({ length: RETRIES_PER_REQUEST + 1 }, () => 0),
  );
  for (let t = 0; t < TICKS; t += 1) (scheduled[t] as number[])[0] = RETRY_DEMAND_RPS;

  const ticks: RetryTick[] = [];
  let servedTotal = 0;
  let attemptsTotal = 0;
  /** Retries handed out so far. Counted at issue, not at arrival, because a
   *  budget that only notices a retry when it lands is a budget you overrun. */
  let retriesIssued = 0;

  for (let t = 0; t < TICKS; t += 1) {
    const at = t * DT;
    const row = scheduled[t] as number[];
    const attempts = row.reduce((n, r) => n + r, 0);
    const capacity = capacityAt(at);
    const served = Math.min(attempts, capacity);
    const servedShare = attempts === 0 ? 0 : served / attempts;
    const retries = attempts - (row[0] ?? 0);

    attemptsTotal += attempts * DT;
    servedTotal += served * DT;

    if (policy !== 'none') {
      for (let k = 0; k < RETRIES_PER_REQUEST; k += 1) {
        const failed = (row[k] ?? 0) * (1 - servedShare);
        if (failed <= 0) continue;

        let allowed = failed;
        if (policy === 'budget') {
          // A retry budget is a rate limit on retries, priced against the
          // successes: ten retries for every hundred requests that worked.
          const headroom = Math.max(0, servedTotal * RETRY_BUDGET - retriesIssued);
          allowed = Math.min(failed, headroom / DT);
        }
        if (allowed <= 0) continue;
        retriesIssued += allowed * DT;

        const { offset, spread } = retrySchedule(policy, k);
        const perTick = allowed / spread;
        for (let i = 0; i < spread; i += 1) {
          const target = t + offset + i;
          if (target > TICKS) break;
          (scheduled[target] as number[])[k + 1] =
            ((scheduled[target] as number[])[k + 1] ?? 0) + perTick;
        }
      }
    }

    ticks.push({ at, attempts, retries, served, capacity });
  }

  const originals = RETRY_DEMAND_RPS * RETRY_SPAN_SECONDS;
  const peak = Math.max(...ticks.map((tick) => tick.attempts));

  // When the dependency stops being asked for more than it can do.
  let clearedAfter: number | null = null;
  for (const tick of ticks) {
    if (tick.at < RETRY_OUTAGE.to) continue;
    if (tick.attempts <= RETRY_CAPACITY_RPS) {
      clearedAfter = Number((tick.at - RETRY_OUTAGE.to).toFixed(2));
      break;
    }
  }

  return {
    ticks,
    peakMultiple: peak / RETRY_CAPACITY_RPS,
    amplification: attemptsTotal / originals,
    eventualSuccess: Math.min(1, servedTotal / originals),
    clearedAfter,
  };
}

const POLICIES: readonly { id: RetryPolicy; label: string; note: string }[] = [
  {
    id: 'none',
    label: 'No retries',
    note: 'Every request that meets the outage fails for good. The dependency is never asked for more than clients want.',
  },
  {
    id: 'immediate',
    label: 'Retry at once',
    note: 'Three retries, a quarter-second apart. All of them land inside the outage, so they cost load and buy almost nothing.',
  },
  {
    id: 'backoff',
    label: 'Exponential backoff',
    note: 'Waits 1 s, then 2 s, then 4 s. The retries now land after the outage, where there is capacity to serve them.',
  },
  {
    id: 'jitter',
    label: 'Backoff with jitter',
    note: 'Each client sleeps a random part of its wait, so clients that failed together stop arriving together.',
  },
  {
    id: 'budget',
    label: 'Retry budget',
    note: 'One retry per ten successes, and no more. Amplification becomes impossible, and so does retrying your way out.',
  },
];

const WIDE = {
  width: 880,
  height: 470,
  plotLeft: 86,
  plotRight: 856,
  plotTop: 84,
  plotBase: 300,
  axisY: 320,
  insetX: 592,
  insetY: 90,
  insetW: 260,
  insetH: 104,
  readoutY: 340,
  readoutH: 94,
  pad: 24,
  scale: 1,
} as const;

const COMPACT = {
  width: 560,
  height: 900,
  plotLeft: 92,
  plotRight: 536,
  plotTop: 118,
  plotBase: 382,
  axisY: 404,
  insetX: 24,
  insetY: 424,
  insetW: 512,
  insetH: 112,
  readoutY: 552,
  readoutH: 324,
  pad: 24,
  scale: 1.45,
} as const;

export interface RetryStormProps extends StaticFrameProps {
  policy?: RetryPolicy;
}

/**
 * What a client's retry policy does to a dependency that is already in
 * trouble.
 *
 * The number the widget is built around is the peak attempt rate as a multiple
 * of capacity. Retries are load, they are generated by the failure, and they
 * arrive while the thing they are aimed at is least able to take them. The
 * number beside it — how many originals eventually succeeded — is why anybody
 * retries at all, and the two together are the whole trade.
 */
export function RetryStorm({
  staticFrame,
  presentation = false,
  policy = 'immediate',
}: RetryStormProps) {
  const palette = usePalette();
  const [policyState, setPolicy] = useState(policy);
  const [change, setChange] = useState(0);

  const frame = useFrame(staticFrame, {
    durationInFrames: 54,
    loop: false,
    settledFrame: 54,
    restartKey: change,
  });

  const active = presentation ? policy : policyState;
  const chosen = POLICIES.find((p) => p.id === active) ?? POLICIES[0];
  const result = simulateRetries(active);
  const cohort = cohortProfile(active);
  const cohortPeak = Math.max(0.02, ...cohort);

  const swept = progress(frame, 0, 44, easeOutCubic);

  const drawing = ({ compact }: WidgetLayout) => {
    const L = compact ? COMPACT : WIDE;
    const fs = (size: number) => Math.round(size * L.scale);
    const inner = L.width - L.pad * 2;

    // One y scale across every policy, so switching policy moves the line
    // rather than rescaling the axis under it.
    const yMax = 4_500;
    const x = (seconds: number) =>
      L.plotLeft + (seconds / RETRY_SPAN_SECONDS) * (L.plotRight - L.plotLeft);
    const y = (rps: number) => L.plotBase - clamp01(rps / yMax) * (L.plotBase - L.plotTop);
    const shown = Math.max(2, Math.ceil(swept * result.ticks.length));
    const visible = result.ticks.slice(0, shown);
    const lastAt = (visible[visible.length - 1] as RetryTick).at;

    const area = `${visible.map((t) => `${x(t.at)},${y(t.attempts)}`).join(' ')} ${x(
      lastAt,
    )},${L.plotBase} ${x(0)},${L.plotBase}`;

    const card = (
      key: string,
      i: number,
      heading: string,
      value: string,
      note: string,
      colour: string,
    ) => {
      const w = compact ? inner : (inner - 32) / 3;
      const h = compact ? (L.readoutH - 24) / 3 : L.readoutH;
      const cx = compact ? L.pad : L.pad + i * (w + 16);
      const cy = compact ? L.readoutY + i * (h + 12) : L.readoutY;
      return (
        <g key={key}>
          <rect
            x={cx}
            y={cy}
            width={w}
            height={h}
            rx={8}
            fill={withAlpha(colour, 0.08)}
            stroke={withAlpha(colour, 0.45)}
            strokeWidth={1.5}
          />
          <Label
            x={cx + 14}
            y={cy + fs(20)}
            size={fs(FONT.sublabel)}
            color={palette.textMuted}
            anchor="start"
          >
            {heading}
          </Label>
          <text
            x={cx + 14}
            y={cy + fs(52)}
            fontSize={fs(26)}
            fontWeight={700}
            fill={colour}
            style={{ fontFamily: MONO_STACK }}
          >
            {value}
          </text>
          <Label
            x={cx + 14}
            y={cy + h - fs(12)}
            size={fs(FONT.small)}
            color={palette.textMuted}
            anchor="start"
          >
            {note}
          </Label>
        </g>
      );
    };

    return (
      <Stage
        width={L.width}
        height={L.height}
        background={!presentation}
        title="What a retry policy does to a dependency that is already failing"
      >
        <Label
          x={L.pad}
          y={compact ? 40 : 34}
          size={fs(FONT.heading)}
          color={palette.text}
          anchor="start"
        >
          {chosen?.label ?? ''}
        </Label>
        {/* The note runs to about 118 characters at this size before it would
            reach the right margin. */}
        <Label
          x={L.pad}
          y={compact ? 74 : 58}
          size={fs(FONT.sublabel)}
          color={palette.textMuted}
          anchor="start"
        >
          {chosen?.note ?? ''}
        </Label>

        {/* The outage is shaded from the first frame, so the line always has
            the thing it is reacting to already on screen beside it. */}
        <rect
          x={x(RETRY_OUTAGE.from)}
          y={L.plotTop}
          width={x(RETRY_OUTAGE.to) - x(RETRY_OUTAGE.from)}
          height={L.plotBase - L.plotTop}
          fill={withAlpha(palette.danger, 0.13)}
        />
        <text
          x={(x(RETRY_OUTAGE.from) + x(RETRY_OUTAGE.to)) / 2}
          y={L.plotTop + fs(16)}
          textAnchor="middle"
          fontSize={fs(FONT.sublabel)}
          fontWeight={700}
          fill={palette.danger}
        >
          {'down'}
        </text>

        {/* Axes and the two reference rates. */}
        <line
          x1={L.plotLeft}
          y1={L.plotBase}
          x2={L.plotRight}
          y2={L.plotBase}
          stroke={palette.border}
          strokeWidth={1.6}
        />
        {[RETRY_CAPACITY_RPS, RETRY_DEMAND_RPS].map((rps) => (
          <g key={rps}>
            <line
              x1={L.plotLeft}
              y1={y(rps)}
              x2={L.plotRight}
              y2={y(rps)}
              stroke={rps === RETRY_CAPACITY_RPS ? palette.ok : palette.textMuted}
              strokeWidth={1.4}
            />
            <text
              x={L.plotLeft - 8}
              y={y(rps) + fs(4)}
              textAnchor="end"
              fontSize={fs(FONT.small)}
              fill={rps === RETRY_CAPACITY_RPS ? palette.ok : palette.textMuted}
              style={{ fontFamily: MONO_STACK }}
            >
              {rps === RETRY_CAPACITY_RPS ? 'capacity' : 'demand'}
            </text>
          </g>
        ))}

        <polygon points={area} fill={withAlpha(palette.route, 0.3)} />
        <polyline
          points={visible.map((t) => `${x(t.at)},${y(t.attempts)}`).join(' ')}
          fill="none"
          stroke={result.peakMultiple > 1.2 ? palette.danger : palette.route}
          strokeWidth={2.8}
          strokeLinejoin="round"
        />
        <polyline
          points={visible.map((t) => `${x(t.at)},${y(t.served)}`).join(' ')}
          fill="none"
          stroke={palette.ok}
          strokeWidth={2}
        />
        <Label
          x={x(RETRY_SPAN_SECONDS)}
          y={y(RETRY_DEMAND_RPS) + fs(18)}
          size={fs(FONT.small)}
          color={palette.ok}
          anchor="end"
        >
          {'served'}
        </Label>

        {[0, 5, 10, 15, 20, 25, 30].map((second) => (
          <text
            key={second}
            x={x(second)}
            y={L.axisY}
            textAnchor="middle"
            fontSize={fs(FONT.small)}
            fill={palette.textMuted}
          >
            {`${second}s`}
          </text>
        ))}

        {/* ---- one cohort, which is the only place jitter is visible ---- */}
        <rect
          x={L.insetX}
          y={L.insetY}
          width={L.insetW}
          height={L.insetH}
          rx={8}
          fill={palette.surface}
          stroke={palette.border}
          strokeWidth={1.3}
        />
        <Label
          x={L.insetX + 12}
          y={L.insetY + fs(16)}
          size={fs(FONT.small)}
          color={palette.textMuted}
          anchor="start"
        >
          {'One cohort that failed together, coming back'}
        </Label>
        {cohort.map((mass, i) => {
          if (mass <= 0) return null;
          const barW = (L.insetW - 24) / cohort.length;
          const h = (mass / cohortPeak) * (L.insetH - fs(32));
          return (
            <rect
              key={i}
              x={L.insetX + 12 + i * barW}
              y={L.insetY + L.insetH - 12 - h}
              width={Math.max(1.4, barW - 0.6)}
              height={Math.max(1, h)}
              fill={palette.warn}
              opacity={0.88}
            />
          );
        })}
        <line
          x1={L.insetX + 12}
          y1={L.insetY + L.insetH - 12}
          x2={L.insetX + L.insetW - 12}
          y2={L.insetY + L.insetH - 12}
          stroke={palette.border}
          strokeWidth={1.2}
        />
        {active === 'none' ? (
          <Label
            x={L.insetX + L.insetW / 2}
            y={L.insetY + L.insetH / 2 + fs(8)}
            size={fs(FONT.sublabel)}
            color={palette.textMuted}
          >
            {'it does not come back'}
          </Label>
        ) : null}

        {card(
          'peak',
          0,
          'Peak attempt rate',
          `${result.peakMultiple.toFixed(1)}\u00d7 capacity`,
          result.clearedAfter === null
            ? 'still over capacity when the window ends'
            : `back under capacity ${result.clearedAfter.toFixed(1)} s after the outage`,
          result.peakMultiple > 1.2 ? palette.danger : palette.ok,
        )}
        {card(
          'amplification',
          1,
          'Attempts per request',
          `${result.amplification.toFixed(2)}\u00d7`,
          'what the client turned one request into',
          result.amplification > 1.4 ? palette.danger : palette.warn,
        )}
        {card(
          'success',
          2,
          'Requests that eventually succeeded',
          `${(result.eventualSuccess * 100).toFixed(1)}%`,
          'the reason anyone retries at all',
          result.eventualSuccess > 0.95 ? palette.ok : palette.warn,
        )}
      </Stage>
    );
  };

  return (
    <WidgetFrame
      id="RetryStorm"
      title="What a retry policy does to a dependency that is already failing"
      presentation={presentation}
      ratio={WIDE.width / WIDE.height}
      compactRatio={COMPACT.width / COMPACT.height}
      caption="Clients want 1,000 requests a second; a healthy dependency serves 2,000, so retries have real headroom to use. Failures arrive here as a continuous stream, which is why the main plot ranks plain backoff and jittered backoff so closely: nothing in that stream was ever synchronised. The inset is the case jitter exists for \u2014 one cohort that failed at the same instant, and where its retries land."
      controls={POLICIES.map((p) => (
        <WidgetButton
          key={p.id}
          active={policyState === p.id}
          onClick={() => {
            setPolicy(p.id);
            setChange((n) => n + 1);
          }}
        >
          {p.label}
        </WidgetButton>
      ))}
    >
      {drawing}
    </WidgetFrame>
  );
}
