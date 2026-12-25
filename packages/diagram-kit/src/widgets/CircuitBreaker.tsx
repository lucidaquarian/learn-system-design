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

/** Calls arrive at a steady two a second for twenty-four seconds. */
export const BREAKER_CALLS = 48;
export const BREAKER_CALLS_PER_SECOND = 2;
/** The dependency is down for this span of call numbers, inclusive. */
export const BREAKER_OUTAGE = { from: 8, to: 27 } as const;

/** What one call costs the caller, in milliseconds. */
const COST_MS = { ok: 40, fail: 2_000, rejected: 1 } as const;

export type BreakerState = 'closed' | 'open' | 'half-open';
export type CallOutcome = 'ok' | 'fail' | 'rejected';

export interface BreakerCall {
  /** Call number, from zero. */
  index: number;
  state: BreakerState;
  outcome: CallOutcome;
  /** True when the breaker let this one through to see whether it is better. */
  probe: boolean;
  /** Milliseconds the caller waited for it. */
  costMs: number;
}

export interface BreakerResult {
  calls: BreakerCall[];
  /** Calls that actually reached the dependency. */
  reached: number;
  /** Calls refused by the breaker without leaving the process. */
  shortCircuited: number;
  /** Seconds the callers spent waiting, in total. */
  waitingSeconds: number;
  /** Call number at which the breaker closed again, or null if it never did. */
  recoveredAt: number | null;
}

export interface BreakerSettings {
  /** Consecutive failures that trip the breaker. */
  threshold: number;
  /** Seconds the breaker stays open before it probes. */
  cooldownSeconds: number;
  /** False runs the same traffic with no breaker at all, for comparison. */
  enabled: boolean;
}

const dependencyUp = (index: number): boolean => index < BREAKER_OUTAGE.from || index > BREAKER_OUTAGE.to;

/**
 * Runs the call sequence through the breaker.
 *
 * The state machine is the whole lesson, so it is written out rather than
 * derived: closed counts consecutive failures, open refuses without calling,
 * and half-open lets exactly one call through and decides on its result.
 */
export function simulateBreaker({
  threshold,
  cooldownSeconds,
  enabled,
}: BreakerSettings): BreakerResult {
  const cooldownCalls = Math.round(cooldownSeconds * BREAKER_CALLS_PER_SECOND);
  const calls: BreakerCall[] = [];

  let state: BreakerState = 'closed';
  let consecutiveFailures = 0;
  let openedAt = 0;
  let recoveredAt: number | null = null;
  let hasTripped = false;

  for (let index = 0; index < BREAKER_CALLS; index += 1) {
    if (enabled && state === 'open' && index - openedAt >= cooldownCalls) state = 'half-open';

    const probe = enabled && state === 'half-open';
    let outcome: CallOutcome;

    if (enabled && state === 'open') {
      outcome = 'rejected';
    } else {
      outcome = dependencyUp(index) ? 'ok' : 'fail';
      if (enabled) {
        if (outcome === 'fail') {
          consecutiveFailures += 1;
          if (probe || consecutiveFailures >= threshold) {
            state = 'open';
            openedAt = index;
            hasTripped = true;
            consecutiveFailures = 0;
          }
        } else {
          consecutiveFailures = 0;
          if (probe) {
            state = 'closed';
            if (hasTripped && recoveredAt === null) recoveredAt = index;
          }
        }
      }
    }

    calls.push({
      index,
      state: probe ? 'half-open' : state === 'open' && outcome !== 'rejected' ? 'closed' : state,
      outcome,
      probe,
      costMs: COST_MS[outcome],
    });
  }

  return {
    calls,
    reached: calls.filter((c) => c.outcome !== 'rejected').length,
    shortCircuited: calls.filter((c) => c.outcome === 'rejected').length,
    waitingSeconds: calls.reduce((ms, c) => ms + c.costMs, 0) / 1_000,
    recoveredAt,
  };
}

const THRESHOLDS = [3, 5, 10] as const;
const COOLDOWNS = [2, 5, 10] as const;

const WIDE = {
  width: 880,
  height: 470,
  plotLeft: 112,
  plotRight: 856,
  healthY: 76,
  bandH: 20,
  stateY: 106,
  stateH: 32,
  stripY: 150,
  stripH: 40,
  axisY: 208,
  waitTop: 224,
  waitBase: 330,
  readoutY: 348,
  readoutH: 92,
  pad: 24,
  scale: 1,
} as const;

const COMPACT = {
  width: 560,
  height: 900,
  plotLeft: 120,
  plotRight: 536,
  healthY: 118,
  bandH: 26,
  stateY: 162,
  stateH: 40,
  stripY: 220,
  stripH: 54,
  axisY: 298,
  waitTop: 320,
  waitBase: 486,
  readoutY: 520,
  readoutH: 350,
  pad: 24,
  scale: 1.45,
} as const;

export interface CircuitBreakerProps extends StaticFrameProps {
  threshold?: number;
  cooldownSeconds?: number;
  /** False shows the same traffic with no breaker, which is the comparison. */
  enabled?: boolean;
}

const STATE_COLOUR = (
  palette: ReturnType<typeof usePalette>,
  state: BreakerState,
): string | undefined =>
  state === 'closed' ? palette.ok : state === 'open' ? palette.danger : palette.warn;

/**
 * A breaker in front of a dependency that goes down for ten seconds and comes
 * back.
 *
 * The figure to watch is the waiting time. Without a breaker every call pays
 * the full timeout for as long as the dependency is down, and those are threads
 * that cannot serve anybody else. With one, the cost stops at the threshold and
 * resumes only to probe.
 */
export function CircuitBreaker({
  staticFrame,
  presentation = false,
  threshold = 5,
  cooldownSeconds = 5,
  enabled = true,
}: CircuitBreakerProps) {
  const palette = usePalette();
  const [thresholdState, setThreshold] = useState(threshold);
  const [cooldownState, setCooldown] = useState(cooldownSeconds);
  const [enabledState, setEnabled] = useState(enabled);
  const [change, setChange] = useState(0);

  const frame = useFrame(staticFrame, {
    durationInFrames: 60,
    loop: false,
    settledFrame: 60,
    restartKey: change,
  });

  const settings: BreakerSettings = presentation
    ? { threshold, cooldownSeconds, enabled }
    : { threshold: thresholdState, cooldownSeconds: cooldownState, enabled: enabledState };
  const result = simulateBreaker(settings);
  const noBreaker = simulateBreaker({ ...settings, enabled: false });

  const swept = progress(frame, 0, 48, easeOutCubic);

  const drawing = ({ compact }: WidgetLayout) => {
    const L = compact ? COMPACT : WIDE;
    const fs = (size: number) => Math.round(size * L.scale);
    const inner = L.width - L.pad * 2;
    const step = (L.plotRight - L.plotLeft) / BREAKER_CALLS;
    const cellW = Math.max(5, step - (compact ? 2.5 : 3.5));
    const callX = (i: number) => L.plotLeft + i * step;
    const reveal = (i: number) => clamp01((swept * BREAKER_CALLS - i) / 0.8);

    const rowLabel = (y: number, text: string) => (
      <Label
        x={L.plotLeft - 12}
        y={y}
        size={fs(FONT.sublabel)}
        color={palette.textMuted}
        anchor="end"
      >
        {text}
      </Label>
    );

    // Cumulative waiting time, which is the cost the breaker exists to stop.
    const cumulative: number[] = [];
    let running = 0;
    for (const call of result.calls) {
      running += call.costMs / 1_000;
      cumulative.push(running);
    }
    const waitMax = Math.max(noBreaker.waitingSeconds, result.waitingSeconds, 1);
    const waitY = (value: number) => L.waitBase - (value / waitMax) * (L.waitBase - L.waitTop);

    const withoutLine: string[] = [];
    let withoutRunning = 0;
    for (const call of noBreaker.calls) {
      withoutRunning += call.costMs / 1_000;
      withoutLine.push(`${callX(call.index) + cellW / 2},${waitY(withoutRunning)}`);
    }
    const shown = Math.max(2, Math.ceil(swept * BREAKER_CALLS));
    const line = cumulative
      .map((value, i) => `${callX(i) + cellW / 2},${waitY(value)}`)
      .slice(0, shown)
      .join(' ');

    const card = (
      key: string,
      x: number,
      y: number,
      w: number,
      h: number,
      heading: string,
      value: string,
      note: string,
      colour: string,
    ) => (
      <g key={key}>
        <rect
          x={x}
          y={y}
          width={w}
          height={h}
          rx={8}
          fill={withAlpha(colour, 0.08)}
          stroke={withAlpha(colour, 0.45)}
          strokeWidth={1.5}
        />
        <Label
          x={x + 14}
          y={y + fs(20)}
          size={fs(FONT.sublabel)}
          color={palette.textMuted}
          anchor="start"
        >
          {heading}
        </Label>
        <text
          x={x + 14}
          y={y + fs(52)}
          fontSize={fs(26)}
          fontWeight={700}
          fill={colour}
          style={{ fontFamily: MONO_STACK }}
        >
          {value}
        </text>
        <Label
          x={x + 14}
          y={y + h - fs(12)}
          size={fs(FONT.small)}
          color={palette.textMuted}
          anchor="start"
        >
          {note}
        </Label>
      </g>
    );

    const cardW = compact ? inner : (inner - 32) / 3;
    const cardH = compact ? (L.readoutH - 24) / 3 : L.readoutH;
    const cardX = (i: number) => (compact ? L.pad : L.pad + i * (cardW + 16));
    const cardY = (i: number) => (compact ? L.readoutY + i * (cardH + 12) : L.readoutY);

    return (
      <Stage
        width={L.width}
        height={L.height}
        background={!presentation}
        title="A circuit breaker in front of a dependency that fails and recovers"
      >
        <Label
          x={L.pad}
          y={compact ? 40 : 34}
          size={fs(FONT.heading)}
          color={palette.text}
          anchor="start"
        >
          {settings.enabled
            ? `Breaker: ${settings.threshold} failures to open, ${settings.cooldownSeconds} s before it probes`
            : 'No breaker: every call waits for the timeout'}
        </Label>
        <Label
          x={L.pad}
          y={compact ? 74 : 58}
          size={fs(FONT.sublabel)}
          color={palette.textMuted}
          anchor="start"
        >
          {'Two calls a second for 24 seconds. The dependency is down for ten of them.'}
        </Label>

        {/* ---- what was actually true of the dependency ---- */}
        {rowLabel(L.healthY + L.bandH / 2, 'dependency')}
        <rect
          x={L.plotLeft}
          y={L.healthY}
          width={L.plotRight - L.plotLeft}
          height={L.bandH}
          rx={5}
          fill={withAlpha(palette.ok, 0.22)}
          stroke={withAlpha(palette.ok, 0.5)}
          strokeWidth={1.2}
        />
        <rect
          x={callX(BREAKER_OUTAGE.from)}
          y={L.healthY}
          width={callX(BREAKER_OUTAGE.to + 1) - callX(BREAKER_OUTAGE.from)}
          height={L.bandH}
          rx={5}
          fill={withAlpha(palette.danger, 0.5)}
          stroke={palette.danger}
          strokeWidth={1.2}
        />
        <text
          x={(callX(BREAKER_OUTAGE.from) + callX(BREAKER_OUTAGE.to + 1)) / 2}
          y={L.healthY + L.bandH - fs(5)}
          textAnchor="middle"
          fontSize={fs(FONT.small)}
          fontWeight={700}
          fill={palette.bg}
        >
          {'down'}
        </text>

        {/* ---- the breaker's own state, which lags it ---- */}
        {rowLabel(L.stateY + L.stateH / 2, 'breaker')}
        {result.calls.map((call) => {
          const colour = STATE_COLOUR(palette, call.state) ?? palette.ok;
          return (
            <rect
              key={call.index}
              x={callX(call.index)}
              y={L.stateY}
              width={step + 0.6}
              height={L.stateH}
              fill={withAlpha(colour, call.state === 'closed' ? 0.2 : 0.55)}
              opacity={reveal(call.index)}
            />
          );
        })}
        <rect
          x={L.plotLeft}
          y={L.stateY}
          width={L.plotRight - L.plotLeft}
          height={L.stateH}
          rx={5}
          fill="none"
          stroke={palette.border}
          strokeWidth={1.3}
        />
        {(['closed', 'open', 'half-open'] as const).map((state, i) => {
          const first = result.calls.find((c) => c.state === state);
          const colour = STATE_COLOUR(palette, state) ?? palette.ok;
          if (!first || state === 'half-open') {
            // The probe is one call wide, so it gets a tick rather than a word.
            return first ? (
              <text
                key={state}
                x={callX(first.index) + step / 2}
                y={L.stateY - fs(6)}
                textAnchor="middle"
                fontSize={fs(FONT.small)}
                fontWeight={700}
                fill={colour}
                opacity={reveal(first.index)}
              >
                {'probe'}
              </text>
            ) : null;
          }
          return (
            <text
              key={state}
              x={callX(first.index) + fs(8)}
              y={L.stateY + L.stateH / 2 + fs(4)}
              fontSize={fs(FONT.sublabel)}
              fontWeight={700}
              fill={colour}
              opacity={reveal(first.index + i)}
            >
              {state}
            </text>
          );
        })}

        {/* ---- what each caller got ---- */}
        {rowLabel(L.stripY + L.stripH / 2, 'each call')}
        {result.calls.map((call) => {
          const colour =
            call.outcome === 'ok'
              ? palette.ok
              : call.outcome === 'fail'
                ? palette.danger
                : palette.textMuted;
          return (
            <g key={call.index} opacity={reveal(call.index)}>
              <rect
                x={callX(call.index)}
                y={call.outcome === 'rejected' ? L.stripY + L.stripH * 0.34 : L.stripY}
                width={cellW}
                height={call.outcome === 'rejected' ? L.stripH * 0.32 : L.stripH}
                rx={2}
                fill={withAlpha(colour, 0.8)}
                stroke={colour}
                strokeWidth={1.1}
              />
              {call.probe ? (
                <rect
                  x={callX(call.index) - 3}
                  y={L.stripY - 4}
                  width={cellW + 6}
                  height={L.stripH + 8}
                  rx={4}
                  fill="none"
                  stroke={palette.warn}
                  strokeWidth={2}
                />
              ) : null}
            </g>
          );
        })}
        {[0, 6, 12, 18, 24].map((second) => (
          <text
            key={second}
            x={callX(second * BREAKER_CALLS_PER_SECOND)}
            y={L.axisY}
            textAnchor="middle"
            fontSize={fs(FONT.small)}
            fill={palette.textMuted}
          >
            {`${second}s`}
          </text>
        ))}

        {/* ---- the cost, running ---- */}
        {rowLabel(L.waitTop + fs(10), 'waiting')}
        <line
          x1={L.plotLeft}
          y1={L.waitBase}
          x2={L.plotRight}
          y2={L.waitBase}
          stroke={palette.border}
          strokeWidth={1.4}
        />
        <polyline
          points={withoutLine.join(' ')}
          fill="none"
          stroke={palette.danger}
          strokeWidth={1.8}
          opacity={0.42}
        />
        <text
          x={L.plotRight}
          y={waitY(noBreaker.waitingSeconds) - fs(6)}
          textAnchor="end"
          fontSize={fs(FONT.small)}
          fill={palette.danger}
          opacity={0.72}
          style={{ fontFamily: MONO_STACK }}
        >
          {`no breaker: ${noBreaker.waitingSeconds.toFixed(0)} s`}
        </text>
        <polyline
          points={line}
          fill="none"
          stroke={settings.enabled ? palette.accent : palette.danger}
          strokeWidth={2.6}
          strokeLinejoin="round"
        />

        {/* ---- the three numbers ---- */}
        {card(
          'reached',
          cardX(0),
          cardY(0),
          cardW,
          cardH,
          'Calls that reached the dependency',
          `${result.reached} of ${BREAKER_CALLS}`,
          `${result.shortCircuited} refused without leaving the process`,
          settings.enabled ? palette.ok : palette.danger,
        )}
        {card(
          'waiting',
          cardX(1),
          cardY(1),
          cardW,
          cardH,
          'Caller time spent waiting',
          `${result.waitingSeconds.toFixed(1)} s`,
          `against ${noBreaker.waitingSeconds.toFixed(0)} s with no breaker`,
          result.waitingSeconds < noBreaker.waitingSeconds / 2 ? palette.ok : palette.danger,
        )}
        {card(
          'recovered',
          cardX(2),
          cardY(2),
          cardW,
          cardH,
          'Serving normally again at',
          result.recoveredAt === null
            ? settings.enabled
              ? 'never'
              : `${(BREAKER_OUTAGE.to + 1) / BREAKER_CALLS_PER_SECOND} s`
            : `${(result.recoveredAt / BREAKER_CALLS_PER_SECOND).toFixed(1)} s`,
          settings.enabled
            ? 'the dependency itself was back at 14 s'
            : 'no breaker to reopen, so recovery is immediate',
          palette.accent,
        )}
      </Stage>
    );
  };

  return (
    <WidgetFrame
      id="CircuitBreaker"
      title="A circuit breaker in front of a dependency that fails and recovers"
      presentation={presentation}
      ratio={WIDE.width / WIDE.height}
      compactRatio={COMPACT.width / COMPACT.height}
      caption="A successful call is priced at 40 ms, a timeout at 2 s, and a short-circuited one at 1 ms. The breaker cannot know the dependency is healthy again until it tries, so a long cooldown keeps callers waiting after the outage has ended — which is the trade-off the cooldown control is for."
      controls={
        <>
          <WidgetButton
            active={!enabledState}
            onClick={() => {
              setEnabled((on) => !on);
              setChange((n) => n + 1);
            }}
            title="Run the same traffic with no breaker at all"
          >
            {enabledState ? 'Turn the breaker off' : 'Turn the breaker on'}
          </WidgetButton>
          {THRESHOLDS.map((n) => (
            <WidgetButton
              key={`t-${n}`}
              active={thresholdState === n}
              onClick={() => {
                setThreshold(n);
                setEnabled(true);
                setChange((c) => c + 1);
              }}
            >
              {`${n} failures`}
            </WidgetButton>
          ))}
          {COOLDOWNS.map((n) => (
            <WidgetButton
              key={`c-${n}`}
              active={cooldownState === n}
              onClick={() => {
                setCooldown(n);
                setEnabled(true);
                setChange((c) => c + 1);
              }}
            >
              {`${n} s cooldown`}
            </WidgetButton>
          ))}
        </>
      }
    >
      {drawing}
    </WidgetFrame>
  );
}
