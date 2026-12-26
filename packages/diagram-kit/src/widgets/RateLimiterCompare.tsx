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

/** The stated limit, and the period it is stated over. */
export const RATE_LIMIT = 10;
export const RATE_WINDOW_SECONDS = 10;
/** Seconds of arrivals the widget simulates. Two full windows. */
export const RATE_SPAN_SECONDS = 20;
/** Steady rate the limit works out to: ten per ten seconds. */
const DRAIN_PER_SECOND = RATE_LIMIT / RATE_WINDOW_SECONDS;

export type LimiterAlgorithm = 'fixed' | 'sliding' | 'token' | 'leaky';
export type ArrivalPattern = 'steady' | 'burst' | 'boundary';

/**
 * Arrivals per second, for each pattern.
 *
 * `steady` sits exactly on the limit, which is the control: all four algorithms
 * admit everything, so every difference the widget shows is a difference about
 * bursts and nothing else. `burst` is an idle client that wakes up. `boundary`
 * straddles the fixed window's edge, which is the case that algorithm gets
 * wrong.
 */
export const RATE_ARRIVALS: Record<ArrivalPattern, readonly number[]> = {
  steady: Array.from({ length: RATE_SPAN_SECONDS }, () => 1),
  burst: Array.from({ length: RATE_SPAN_SECONDS }, (_, t) => (t === 10 ? 14 : t > 10 ? 1 : 0)),
  boundary: Array.from({ length: RATE_SPAN_SECONDS }, (_, t) => (t === 9 || t === 10 ? 10 : 0)),
};

/** The tallest bar any pattern produces, so every pattern shares one y scale. */
const PEAK_ARRIVALS = Math.max(...Object.values(RATE_ARRIVALS).flatMap((a) => [...a]));

export interface LimiterSecond {
  /** Requests that turned up in this second. */
  arrivals: number;
  /** Requests the limiter passed to the backend in this second. */
  admitted: number;
  /** Requests accepted but still waiting — only a leaky bucket produces these. */
  queued: number;
  /** Requests turned away in this second. */
  rejected: number;
}

export interface LimiterResult {
  seconds: LimiterSecond[];
  admitted: number;
  rejected: number;
  /** Still in the bucket when the span ends: delayed rather than refused. */
  waiting: number;
  /** The most the limiter let through in any RATE_WINDOW_SECONDS-long span. */
  worstWindow: number;
}

/**
 * Runs one arrival pattern through one algorithm, a second at a time.
 *
 * All four are written against the same loop so the comparison is like for
 * like. The leaky bucket is the one that needs reading carefully: it admits at
 * a constant rate and holds the rest, so its arrivals split three ways rather
 * than two, and `waiting` is latency the caller pays rather than a refusal.
 */
export function simulateLimiter(
  pattern: ArrivalPattern,
  algorithm: LimiterAlgorithm,
): LimiterResult {
  const arrivals = RATE_ARRIVALS[pattern];
  const seconds: LimiterSecond[] = [];

  // Fixed window: a counter that resets on the boundary.
  let windowCount = 0;
  // Sliding window: when each admitted request was let through.
  const admittedAt: number[] = [];
  // Token bucket: starts full, refills at the steady rate, caps at the limit.
  let tokens = RATE_LIMIT;
  // Leaky bucket: a queue that drains at the steady rate.
  let queue = 0;

  for (let t = 0; t < arrivals.length; t += 1) {
    const incoming = arrivals[t] ?? 0;
    let admitted = 0;
    let rejected = 0;
    let queued = 0;

    if (algorithm === 'fixed') {
      if (t % RATE_WINDOW_SECONDS === 0) windowCount = 0;
      admitted = Math.min(incoming, Math.max(0, RATE_LIMIT - windowCount));
      windowCount += admitted;
      rejected = incoming - admitted;
    } else if (algorithm === 'sliding') {
      // Only the requests inside the trailing window still count against it.
      const live = admittedAt.filter((at) => at > t - RATE_WINDOW_SECONDS).length;
      admitted = Math.min(incoming, Math.max(0, RATE_LIMIT - live));
      for (let i = 0; i < admitted; i += 1) admittedAt.push(t);
      rejected = incoming - admitted;
    } else if (algorithm === 'token') {
      tokens = Math.min(RATE_LIMIT, tokens + (t === 0 ? 0 : DRAIN_PER_SECOND));
      admitted = Math.min(incoming, Math.floor(tokens));
      tokens -= admitted;
      rejected = incoming - admitted;
    } else {
      // Leaky bucket: accept what fits in the bucket, then leak one second's
      // worth. Anything that did not fit is refused; anything still in the
      // bucket is waiting, not refused.
      const accepted = Math.min(incoming, Math.max(0, RATE_LIMIT - queue));
      rejected = incoming - accepted;
      queue += accepted;
      admitted = Math.min(queue, DRAIN_PER_SECOND);
      queue -= admitted;
      queued = queue;
    }

    seconds.push({ arrivals: incoming, admitted, queued, rejected });
  }

  // The worst the limiter actually did, against the limit it advertises.
  let worstWindow = 0;
  for (let start = 0; start + RATE_WINDOW_SECONDS <= seconds.length; start += 1) {
    let total = 0;
    for (let i = start; i < start + RATE_WINDOW_SECONDS; i += 1) total += seconds[i]?.admitted ?? 0;
    worstWindow = Math.max(worstWindow, total);
  }

  return {
    seconds,
    admitted: seconds.reduce((n, s) => n + s.admitted, 0),
    rejected: seconds.reduce((n, s) => n + s.rejected, 0),
    waiting: seconds[seconds.length - 1]?.queued ?? 0,
    worstWindow,
  };
}

const ALGORITHMS: readonly { id: LimiterAlgorithm; label: string; note: string }[] = [
  {
    id: 'fixed',
    label: 'Fixed window',
    note: 'One counter per clock window, reset on the boundary. Cheap, and wrong across the edge.',
  },
  {
    id: 'sliding',
    label: 'Sliding window',
    note: 'Counts the trailing ten seconds, so the limit holds at every instant. Costs memory.',
  },
  {
    id: 'token',
    label: 'Token bucket',
    note: 'A balance that refills steadily. The bucket size is the burst you chose to allow.',
  },
  {
    id: 'leaky',
    label: 'Leaky bucket',
    note: 'Admits at a constant rate and holds the rest, so bursts become delay, not refusal.',
  },
];

const PATTERNS: readonly { id: ArrivalPattern; label: string }[] = [
  { id: 'steady', label: 'Steady 1/s' },
  { id: 'burst', label: 'Idle, then a burst' },
  { id: 'boundary', label: 'Across the boundary' },
];

const WIDE = {
  width: 880,
  height: 470,
  plotLeft: 72,
  plotRight: 856,
  barTop: 80,
  barBase: 268,
  rollTop: 292,
  rollBase: 364,
  readoutY: 380,
  readoutH: 74,
  pad: 24,
  scale: 1,
} as const;

const COMPACT = {
  width: 560,
  height: 880,
  plotLeft: 76,
  plotRight: 536,
  barTop: 110,
  barBase: 420,
  rollTop: 456,
  rollBase: 572,
  readoutY: 600,
  readoutH: 256,
  pad: 24,
  scale: 1.45,
} as const;

export interface RateLimiterCompareProps extends StaticFrameProps {
  /** Algorithm to show. Read directly in presentation; seeds the buttons otherwise. */
  algorithm?: LimiterAlgorithm;
  pattern?: ArrivalPattern;
}

/**
 * Four rate limiters, one arrival pattern, and the three numbers that separate
 * them: what got through, what got refused, and the most the limiter let
 * through in any one window against the limit it advertises.
 *
 * The last of those is the figure the widget exists for. A fixed window admits
 * twice its stated limit across a boundary, and no amount of reading the code
 * makes that as obvious as watching the line go over.
 */
export function RateLimiterCompare({
  staticFrame,
  presentation = false,
  algorithm = 'fixed',
  pattern = 'boundary',
}: RateLimiterCompareProps) {
  const palette = usePalette();
  const [algorithmState, setAlgorithm] = useState(algorithm);
  const [patternState, setPattern] = useState(pattern);
  const [change, setChange] = useState(0);

  const frame = useFrame(staticFrame, {
    durationInFrames: 54,
    loop: false,
    settledFrame: 54,
    restartKey: change,
  });

  const activeAlgorithm = presentation ? algorithm : algorithmState;
  const activePattern = presentation ? pattern : patternState;
  const chosen = ALGORITHMS.find((a) => a.id === activeAlgorithm) ?? ALGORITHMS[0];
  const result = simulateLimiter(activePattern, activeAlgorithm);
  const over = result.worstWindow > RATE_LIMIT;

  // The trace sweeps in left to right, so the arrival pattern reads as time.
  const swept = progress(frame, 0, 42, easeOutCubic);

  const drawing = ({ compact }: WidgetLayout) => {
    const L = compact ? COMPACT : WIDE;
    const fs = (size: number) => Math.round(size * L.scale);
    const inner = L.width - L.pad * 2;
    const step = (L.plotRight - L.plotLeft) / RATE_SPAN_SECONDS;
    const barW = Math.max(8, step - (compact ? 7 : 10));
    const unit = (L.barBase - L.barTop) / PEAK_ARRIVALS;
    const colX = (t: number) => L.plotLeft + t * step + step / 2;

    /** How much of column `t` is drawn yet. */
    const columnReveal = (t: number) => clamp01((swept * RATE_SPAN_SECONDS - t) / 0.85);

    const segment = (t: number, from: number, size: number, colour: string, key: string) => {
      if (size <= 0) return null;
      const reveal = columnReveal(t);
      if (reveal <= 0.01) return null;
      return (
        <rect
          key={key}
          x={colX(t) - barW / 2}
          y={L.barBase - (from + size) * unit}
          width={barW}
          height={Math.max(1.5, size * unit)}
          rx={2}
          fill={withAlpha(colour, 0.82)}
          stroke={colour}
          strokeWidth={1.2}
          opacity={reveal}
        />
      );
    };

    // Rolling WINDOW-second admitted total, as the line that has to stay under
    // the limit for the limiter to be telling the truth.
    const rolling = result.seconds.map((_, t) => {
      let total = 0;
      for (let i = Math.max(0, t - RATE_WINDOW_SECONDS + 1); i <= t; i += 1) {
        total += result.seconds[i]?.admitted ?? 0;
      }
      return total;
    });
    const rollMax = Math.max(RATE_LIMIT * 2, ...rolling);
    const rollY = (value: number) => L.rollBase - (value / rollMax) * (L.rollBase - L.rollTop);
    const limitY = rollY(RATE_LIMIT);
    const rollPoints = rolling
      .map((value, t) => `${colX(t)},${rollY(value)}`)
      .slice(0, Math.max(2, Math.ceil(swept * RATE_SPAN_SECONDS)))
      .join(' ');

    const legend = (x: number, y: number, colour: string, text: string) => (
      <g>
        <rect x={x} y={y - fs(9)} width={fs(12)} height={fs(12)} rx={2} fill={colour} />
        <Label
          x={x + fs(18)}
          y={y - fs(2)}
          size={fs(FONT.sublabel)}
          color={palette.textMuted}
          anchor="start"
        >
          {text}
        </Label>
      </g>
    );

    const card = (
      key: string,
      x: number,
      y: number,
      w: number,
      h: number,
      heading: string,
      value: string,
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
          y={y + fs(50)}
          fontSize={fs(26)}
          fontWeight={700}
          fill={colour}
          style={{ fontFamily: MONO_STACK }}
        >
          {value}
        </text>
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
        title="Four rate limiting algorithms against the same arrivals"
      >
        <Label
          x={L.pad}
          y={compact ? 38 : 34}
          size={fs(FONT.heading)}
          color={palette.text}
          anchor="start"
        >
          {`${chosen?.label ?? ''}, at ${RATE_LIMIT} per ${RATE_WINDOW_SECONDS} seconds`}
        </Label>
        <Label
          x={L.pad}
          y={compact ? 70 : 58}
          size={fs(FONT.sublabel)}
          color={palette.textMuted}
          anchor="start"
        >
          {chosen?.note ?? ''}
        </Label>

        {/* ---- arrivals, split by what the limiter did with them ---- */}
        <line
          x1={L.plotLeft}
          y1={L.barBase}
          x2={L.plotRight}
          y2={L.barBase}
          stroke={palette.border}
          strokeWidth={1.6}
        />
        {result.seconds.map((second, t) => (
          <g key={t}>
            {/* The full arrival count is outlined from the first frame, so each
                column has a shape before the fill decides what happened in it. */}
            {second.arrivals > 0 ? (
              <rect
                x={colX(t) - barW / 2}
                y={L.barBase - second.arrivals * unit}
                width={barW}
                height={second.arrivals * unit}
                rx={2}
                fill="none"
                stroke={palette.border}
                strokeWidth={1.2}
              />
            ) : null}
            {segment(t, 0, second.admitted, palette.ok, 'admitted')}
            {segment(t, second.admitted, second.queued, palette.queue, 'queued')}
            {segment(
              t,
              second.admitted + second.queued,
              second.rejected,
              palette.danger,
              'rejected',
            )}
            {t % 2 === 0 ? (
              <text
                x={colX(t)}
                y={L.barBase + fs(18)}
                textAnchor="middle"
                fontSize={fs(FONT.small)}
                fill={palette.textMuted}
              >
                {`${t}s`}
              </text>
            ) : null}
          </g>
        ))}

        {legend(L.plotLeft, L.barTop + fs(4), palette.ok, 'through to the backend')}
        {legend(
          L.plotLeft + (compact ? 190 : 210),
          L.barTop + fs(4),
          palette.queue,
          'held, waiting',
        )}
        {legend(
          L.plotLeft + (compact ? 330 : 400),
          L.barTop + fs(4),
          palette.danger,
          'refused with 429',
        )}

        {/* ---- the promise, tested ---- */}
        <Label
          x={L.plotLeft}
          y={L.rollTop - fs(6)}
          size={fs(FONT.sublabel)}
          color={palette.textMuted}
          anchor="start"
        >
          {`Let through in the trailing ${RATE_WINDOW_SECONDS} seconds`}
        </Label>
        <line
          x1={L.plotLeft}
          y1={limitY}
          x2={L.plotRight}
          y2={limitY}
          stroke={palette.textMuted}
          strokeWidth={1.4}
        />
        <text
          x={L.plotRight}
          y={limitY - fs(6)}
          textAnchor="end"
          fontSize={fs(FONT.small)}
          fill={palette.textMuted}
          style={{ fontFamily: MONO_STACK }}
        >
          {`the limit: ${RATE_LIMIT}`}
        </text>
        <polyline
          points={rollPoints}
          fill="none"
          stroke={over ? palette.danger : palette.accent}
          strokeWidth={2.6}
          strokeLinejoin="round"
        />
        {over ? (
          <text
            x={colX(rolling.indexOf(result.worstWindow))}
            y={rollY(result.worstWindow) - fs(8)}
            textAnchor="middle"
            fontSize={fs(FONT.label)}
            fontWeight={700}
            fill={palette.danger}
            style={{ fontFamily: MONO_STACK }}
            opacity={swept > 0.95 ? 1 : 0}
          >
            {`${result.worstWindow}`}
          </text>
        ) : null}

        {/* ---- what it cost ---- */}
        {card(
          'through',
          cardX(0),
          cardY(0),
          cardW,
          cardH,
          'Through to the backend',
          `${result.admitted}`,
          palette.ok,
        )}
        {card(
          'refused',
          cardX(1),
          cardY(1),
          cardW,
          cardH,
          result.waiting > 0 ? `Refused, and ${result.waiting} still waiting` : 'Refused with 429',
          `${result.rejected}`,
          result.rejected > 0 ? palette.danger : palette.textMuted,
        )}
        {card(
          'worst',
          cardX(2),
          cardY(2),
          cardW,
          cardH,
          `Most in any ${RATE_WINDOW_SECONDS} s, against a limit of ${RATE_LIMIT}`,
          `${result.worstWindow}`,
          over ? palette.danger : palette.ok,
        )}
      </Stage>
    );
  };

  return (
    <WidgetFrame
      id="RateLimiterCompare"
      title="Four rate limiting algorithms against the same arrivals"
      presentation={presentation}
      ratio={WIDE.width / WIDE.height}
      compactRatio={COMPACT.width / COMPACT.height}
      caption="One second is the smallest step simulated, so a limiter is judged on whole seconds rather than on where inside one a request landed. A token bucket's own worst case over a window is its capacity plus a window's refill — the bucket size is the burst you are choosing to permit, not an accident."
      controls={
        <>
          {ALGORITHMS.map((a) => (
            <WidgetButton
              key={a.id}
              active={algorithmState === a.id}
              onClick={() => {
                setAlgorithm(a.id);
                setChange((n) => n + 1);
              }}
            >
              {a.label}
            </WidgetButton>
          ))}
          {PATTERNS.map((p) => (
            <WidgetButton
              key={p.id}
              active={patternState === p.id}
              onClick={() => {
                setPattern(p.id);
                setChange((n) => n + 1);
              }}
              title="The arrivals every algorithm is judged on"
            >
              {p.label}
            </WidgetButton>
          ))}
        </>
      }
    >
      {drawing}
    </WidgetFrame>
  );
}
