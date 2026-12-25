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

export type SpanKind = 'edge' | 'compute' | 'cache' | 'data';
export type TraceId = 'fast' | 'slow' | 'error';

export interface Span {
  id: string;
  parent: string | null;
  /** Which service emitted it. */
  service: string;
  /** What it was doing, in the service's own words. */
  operation: string;
  /** Milliseconds from the start of the trace. */
  start: number;
  durationMs: number;
  kind: SpanKind;
  failed?: boolean;
}

/**
 * One checkout request, as three traces: a median one, a slow one, and one
 * that failed.
 *
 * The same request shape each time, so the thing that changes between them is
 * the thing the lesson is about. Written out as data rather than generated,
 * because a trace people are asked to read has to be a trace somebody could
 * plausibly have captured.
 */
export const TRACES: Record<TraceId, { label: string; note: string; spans: readonly Span[] }> = {
  fast: {
    label: 'A median request',
    note: 'Nothing here is interesting, which is exactly why you cannot learn anything from the median alone.',
    spans: [
      { id: 'gw', parent: null, service: 'gateway', operation: 'POST /checkout', start: 0, durationMs: 96, kind: 'edge' },
      { id: 'auth', parent: 'gw', service: 'auth', operation: 'verify token', start: 6, durationMs: 14, kind: 'compute' },
      { id: 'cart', parent: 'gw', service: 'cart', operation: 'get cart', start: 24, durationMs: 38, kind: 'compute' },
      { id: 'cart-cache', parent: 'cart', service: 'redis', operation: 'GET cart:8812', start: 28, durationMs: 3, kind: 'cache' },
      { id: 'cart-db', parent: 'cart', service: 'postgres', operation: 'SELECT items', start: 33, durationMs: 27, kind: 'data' },
      { id: 'price', parent: 'gw', service: 'pricing', operation: 'quote', start: 64, durationMs: 26, kind: 'compute' },
      { id: 'rates-cache', parent: 'price', service: 'redis', operation: 'GET fx:rates', start: 67, durationMs: 2, kind: 'cache' },
      { id: 'fx', parent: 'price', service: 'fx', operation: 'GET /rates', start: 71, durationMs: 17, kind: 'compute' },
      { id: 'order', parent: 'gw', service: 'postgres', operation: 'INSERT order', start: 91, durationMs: 4, kind: 'data' },
    ],
  },
  slow: {
    label: 'The same request at the 99th percentile',
    note: 'One span holds 77% of the time. Averages across services would have hidden it inside a healthy-looking pricing service.',
    spans: [
      { id: 'gw', parent: null, service: 'gateway', operation: 'POST /checkout', start: 0, durationMs: 486, kind: 'edge' },
      { id: 'auth', parent: 'gw', service: 'auth', operation: 'verify token', start: 6, durationMs: 16, kind: 'compute' },
      { id: 'cart', parent: 'gw', service: 'cart', operation: 'get cart', start: 26, durationMs: 44, kind: 'compute' },
      { id: 'cart-cache', parent: 'cart', service: 'redis', operation: 'GET cart:8812', start: 30, durationMs: 3, kind: 'cache' },
      { id: 'cart-db', parent: 'cart', service: 'postgres', operation: 'SELECT items', start: 36, durationMs: 30, kind: 'data' },
      { id: 'price', parent: 'gw', service: 'pricing', operation: 'quote', start: 74, durationMs: 388, kind: 'compute' },
      { id: 'rates-cache', parent: 'price', service: 'redis', operation: 'GET fx:rates', start: 78, durationMs: 2, kind: 'cache' },
      { id: 'fx', parent: 'price', service: 'fx', operation: 'GET /rates', start: 84, durationMs: 374, kind: 'compute' },
      { id: 'order', parent: 'gw', service: 'postgres', operation: 'INSERT order', start: 466, durationMs: 16, kind: 'data' },
    ],
  },
  error: {
    label: 'The same request, failing',
    note: 'The trace shows a retry nobody remembered configuring, and the four seconds it cost before anyone was told.',
    spans: [
      { id: 'gw', parent: null, service: 'gateway', operation: 'POST /checkout', start: 0, durationMs: 4120, kind: 'edge', failed: true },
      { id: 'auth', parent: 'gw', service: 'auth', operation: 'verify token', start: 6, durationMs: 14, kind: 'compute' },
      { id: 'cart', parent: 'gw', service: 'cart', operation: 'get cart', start: 24, durationMs: 38, kind: 'compute' },
      { id: 'cart-cache', parent: 'cart', service: 'redis', operation: 'GET cart:8812', start: 28, durationMs: 3, kind: 'cache' },
      { id: 'cart-db', parent: 'cart', service: 'postgres', operation: 'SELECT items', start: 33, durationMs: 27, kind: 'data' },
      { id: 'price', parent: 'gw', service: 'pricing', operation: 'quote', start: 66, durationMs: 4040, kind: 'compute', failed: true },
      { id: 'fx-1', parent: 'price', service: 'fx', operation: 'GET /rates (try 1)', start: 70, durationMs: 2000, kind: 'compute', failed: true },
      { id: 'fx-2', parent: 'price', service: 'fx', operation: 'GET /rates (try 2)', start: 2170, durationMs: 1930, kind: 'compute', failed: true },
      { id: 'err', parent: 'gw', service: 'gateway', operation: 'render 502', start: 4108, durationMs: 10, kind: 'edge', failed: true },
    ],
  },
};

/** Depth of a span in the tree, with the root at zero. */
export function spanDepth(spans: readonly Span[], span: Span): number {
  let depth = 0;
  let current: Span | undefined = span;
  while (current?.parent) {
    current = spans.find((s) => s.id === current?.parent);
    depth += 1;
  }
  return depth;
}

/**
 * Time a span spent in its own code rather than waiting for a child.
 *
 * This is the number that names a culprit. A parent span is long because its
 * children are long; only self time says where the work actually happened.
 */
export function selfTime(spans: readonly Span[], span: Span): number {
  const children = spans.filter((s) => s.parent === span.id);
  return Math.max(0, span.durationMs - children.reduce((n, c) => n + c.durationMs, 0));
}

/**
 * The chain the total is made of: at each step, the child the parent spent most
 * of its time waiting for.
 *
 * Longest child rather than last-finishing child, which is the other obvious
 * rule and gives the wrong answer here — in the failing trace the last span to
 * finish is a ten-millisecond error page, and following it would walk away from
 * the four seconds that caused it.
 */
export function criticalPath(spans: readonly Span[]): Set<string> {
  const path = new Set<string>();
  let current = spans.find((s) => s.parent === null);
  while (current) {
    path.add(current.id);
    const children = spans.filter((s) => s.parent === current?.id);
    if (children.length === 0) break;
    current = children.reduce((longest, child) =>
      child.durationMs > longest.durationMs ? child : longest,
    );
  }
  return path;
}

/** The deepest span that failed, which is the one closest to the cause. */
export function rootFailure(spans: readonly Span[]): Span | undefined {
  const failed = spans.filter((s) => s.failed);
  if (failed.length === 0) return undefined;
  return failed.reduce((deepest, span) => {
    const a = spanDepth(spans, span);
    const b = spanDepth(spans, deepest);
    if (a !== b) return a > b ? span : deepest;
    return span.start < deepest.start ? span : deepest;
  });
}

const KIND_COLOUR = (palette: ReturnType<typeof usePalette>, kind: SpanKind): string =>
  kind === 'edge'
    ? palette.edge
    : kind === 'cache'
      ? palette.cache
      : kind === 'data'
        ? palette.data
        : palette.compute;

const WIDE = {
  width: 880,
  height: 470,
  labelLeft: 24,
  barLeft: 268,
  barRight: 856,
  rowsTop: 92,
  rowH: 32,
  readoutY: 384,
  readoutH: 72,
  pad: 24,
  scale: 1,
  stacked: false,
} as const;

const COMPACT = {
  width: 560,
  height: 940,
  labelLeft: 24,
  barLeft: 24,
  barRight: 536,
  rowsTop: 122,
  rowH: 62,
  readoutY: 716,
  readoutH: 200,
  pad: 24,
  scale: 1.45,
  stacked: true,
} as const;

export interface TraceViewerProps extends StaticFrameProps {
  trace?: TraceId;
}

/**
 * One request's spans, drawn as the waterfall every tracing tool draws them as.
 *
 * The widget exists to make two readings routine. First, follow the critical
 * path rather than the longest bar — a parent is long because of its children.
 * Second, read self time, which is the only column that points at a service
 * rather than at a chain of them.
 */
export function TraceViewer({ staticFrame, presentation = false, trace = 'slow' }: TraceViewerProps) {
  const palette = usePalette();
  const [traceState, setTrace] = useState(trace);
  const [change, setChange] = useState(0);

  const frame = useFrame(staticFrame, {
    durationInFrames: 44,
    loop: false,
    settledFrame: 44,
    restartKey: change,
  });

  const activeId = presentation ? trace : traceState;
  const active = TRACES[activeId];
  const spans = active.spans;
  const root = spans.find((s) => s.parent === null) as Span;
  const total = Math.max(...spans.map((s) => s.start + s.durationMs));
  const path = criticalPath(spans);
  const worst = spans.reduce((a, b) => (selfTime(spans, b) > selfTime(spans, a) ? b : a));
  const worstSelf = selfTime(spans, worst);
  const services = new Set(spans.map((s) => s.service)).size;
  const failure = rootFailure(spans);

  const grown = progress(frame, 0, 34, easeOutCubic);

  const drawing = ({ compact }: WidgetLayout) => {
    const L = compact ? COMPACT : WIDE;
    const fs = (size: number) => Math.round(size * L.scale);
    const inner = L.width - L.pad * 2;
    const span = L.barRight - L.barLeft;
    const x = (ms: number) => L.barLeft + (ms / total) * span;
    const rowY = (i: number) => L.rowsTop + i * L.rowH;

    const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => f * total);
    const formatMs = (ms: number) => (ms >= 1_000 ? `${(ms / 1_000).toFixed(1)}s` : `${Math.round(ms)}ms`);

    return (
      <Stage
        width={L.width}
        height={L.height}
        background={!presentation}
        title="One request's spans, as a trace waterfall"
      >
        <Label
          x={L.pad}
          y={compact ? 40 : 34}
          size={fs(FONT.heading)}
          color={palette.text}
          anchor="start"
        >
          {active.label}
        </Label>
        {/* About 112 characters at this size before the note reaches the margin. */}
        <Label
          x={L.pad}
          y={compact ? 72 : 58}
          size={fs(FONT.sublabel)}
          color={palette.textMuted}
          anchor="start"
        >
          {active.note}
        </Label>

        {/* Gridlines first, so every row sits on a scale that is already drawn. */}
        {ticks.map((ms, i) => (
          <g key={i}>
            <line
              x1={x(ms)}
              y1={L.rowsTop - fs(16)}
              x2={x(ms)}
              y2={rowY(spans.length) - fs(8)}
              stroke={palette.grid}
              strokeWidth={1.2}
            />
            <text
              x={x(ms)}
              y={L.rowsTop - fs(22)}
              textAnchor={i === ticks.length - 1 ? 'end' : i === 0 ? 'start' : 'middle'}
              fontSize={fs(FONT.small)}
              fill={palette.textMuted}
              style={{ fontFamily: MONO_STACK }}
            >
              {formatMs(ms)}
            </text>
          </g>
        ))}

        {spans.map((s, i) => {
          const depth = spanDepth(spans, s);
          const onPath = path.has(s.id);
          const colour = s.failed ? palette.danger : KIND_COLOUR(palette, s.kind);
          const y = rowY(i);
          const barY = L.stacked ? y + fs(20) : y + 4;
          const barH = L.stacked ? L.rowH - fs(28) : L.rowH - 12;
          const w = Math.max(2, (x(s.start + s.durationMs) - x(s.start)) * clamp01(grown * 1.2));
          return (
            <g key={s.id}>
              <text
                x={L.labelLeft + depth * fs(13)}
                y={L.stacked ? y + fs(13) : y + L.rowH / 2 + fs(4)}
                fontSize={fs(FONT.sublabel)}
                fontWeight={onPath ? 700 : 500}
                fill={onPath ? palette.text : palette.textMuted}
                style={{ fontFamily: MONO_STACK }}
              >
                {`${s.service} \u00b7 ${s.operation}`}
              </text>
              <rect
                x={x(s.start)}
                y={barY}
                width={w}
                height={barH}
                rx={3}
                fill={withAlpha(colour, onPath ? 0.85 : 0.45)}
                stroke={colour}
                strokeWidth={onPath ? 2 : 1.1}
              />
              <text
                x={Math.min(x(s.start) + w + 8, L.barRight)}
                y={barY + barH / 2 + fs(4)}
                textAnchor={x(s.start) + w > L.barRight - fs(52) ? 'end' : 'start'}
                fontSize={fs(FONT.small)}
                fontWeight={onPath ? 700 : 500}
                fill={onPath ? colour : palette.textMuted}
                style={{ fontFamily: MONO_STACK }}
              >
                {formatMs(s.durationMs)}
              </text>
              {s.failed ? (
                <text
                  x={x(s.start) + 6}
                  y={barY + barH / 2 + fs(4)}
                  fontSize={fs(FONT.small)}
                  fontWeight={700}
                  fill={palette.bg}
                >
                  {'error'}
                </text>
              ) : null}
            </g>
          );
        })}

        {/* ---- what the waterfall is for ---- */}
        <rect
          x={L.pad}
          y={L.readoutY}
          width={inner}
          height={L.readoutH}
          rx={9}
          fill={palette.surface}
          stroke={palette.border}
          strokeWidth={1.4}
        />
        <Label
          x={L.pad + 16}
          y={L.readoutY + fs(22)}
          size={fs(FONT.sublabel)}
          color={palette.textMuted}
          anchor="start"
        >
          {`${formatMs(root.durationMs)} end to end, across ${services} services`}
        </Label>
        <text
          x={L.pad + 16}
          y={L.readoutY + fs(50)}
          fontSize={fs(19)}
          fontWeight={700}
          fill={failure ? palette.danger : palette.warn}
          style={{ fontFamily: MONO_STACK }}
        >
          {failure
            ? `deepest failure: ${failure.service} \u00b7 ${failure.operation}`
            : `most self time: ${worst.service} (${formatMs(worstSelf)}, ${Math.round((worstSelf / total) * 100)}%)`}
        </text>
        <Label
          x={L.pad + 16}
          y={L.readoutY + L.readoutH - fs(10)}
          size={fs(FONT.small)}
          color={palette.textMuted}
          anchor="start"
        >
          {'Bold spans are the critical path: the chain the total is made of.'}
        </Label>
      </Stage>
    );
  };

  return (
    <WidgetFrame
      id="TraceViewer"
      title="One request's spans, as a trace waterfall"
      presentation={presentation}
      ratio={WIDE.width / WIDE.height}
      compactRatio={COMPACT.width / COMPACT.height}
      caption="Self time is a span's duration minus its children's, so it attributes the delay to the service that was actually working rather than to everything above it in the tree. The three traces are the same request shape, which is what makes them comparable."
      controls={(Object.keys(TRACES) as TraceId[]).map((id) => (
        <WidgetButton
          key={id}
          active={traceState === id}
          onClick={() => {
            setTrace(id);
            setChange((n) => n + 1);
          }}
        >
          {id === 'fast' ? 'p50' : id === 'slow' ? 'p99' : 'A failure'}
        </WidgetButton>
      ))}
    >
      {drawing}
    </WidgetFrame>
  );
}
