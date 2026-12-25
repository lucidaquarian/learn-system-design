'use client';

import { useMemo, useState } from 'react';
import type { StaticFrameProps } from '../anim/clock';
import { useFrame } from '../anim/clock';

import { usePalette } from '../theme/theme';
import { Stage } from '../primitives/Stage';
import { Caption, Label } from '../primitives/Label';
import { FONT, MONO_STACK } from '../primitives/tokens';
import { WidgetButton, WidgetFrame, type WidgetLayout } from './WidgetFrame';

export type StampedeMode = 'none' | 'coalesce' | 'jitter' | 'both' | 'early';

export const STAMPEDE_MODES: { id: StampedeMode; name: string; blurb: string }[] = [
  {
    id: 'none',
    name: 'Nothing',
    blurb: 'Eight hot keys, one expiry time. Every reader that misses fetches for itself.',
  },
  {
    id: 'coalesce',
    name: 'Coalescing',
    blurb:
      'One fetch per key; the other readers wait on it. The origin is saved, the readers still wait.',
  },
  {
    id: 'jitter',
    name: 'Jittered expiry',
    blurb:
      'Expiries spread over three seconds, so the keys no longer fall together. Same total work, lower peak.',
  },
  {
    id: 'both',
    name: 'Jitter + coalescing',
    blurb: 'Spread the expiries and collapse the duplicates. The spike becomes a ripple.',
  },
  {
    id: 'early',
    name: 'Refresh ahead',
    blurb:
      'Refresh in the background before the entry expires, serving the old value meanwhile. Nobody waits.',
  },
];

/** Eight keys, each hot enough that one expiry is visible on its own. */
const KEYS = 8;
const PER_KEY_RPS = 50;
const ORIGIN_S = 0.5;
const TTL_S = 10;
const SPAN_S = 24;
const BUCKET_S = 0.1;
export const STAMPEDE_BUCKETS = Math.round(SPAN_S / BUCKET_S);
/** Fixed per-key offsets, so a jittered run looks scattered and replays the same. */
const JITTER = [0.2, 1.7, 0.9, 2.6, 1.2, 0.4, 2.1, 1.5];
/** Refresh-ahead triggers at this fraction of the time to live. */
const EARLY_AT = 0.9;

export interface StampedeRun {
  /** Origin fetches started in each 100 ms bucket. */
  buckets: number[];
  /** Requests that blocked on an origin fetch rather than being served at once. */
  waited: number;
  /** Origin fetches over the whole run. */
  fetches: number;
  /** The busiest bucket, expressed per second. */
  peakPerSecond: number;
}

/**
 * Replays the same traffic under one mitigation. Pure and deterministic, so the
 * widget on the page and the frame in the video agree about every number.
 */
export function simulateStampede(mode: StampedeMode): StampedeRun {
  const buckets = new Array<number>(STAMPEDE_BUCKETS).fill(0);
  const jittered = mode === 'jitter' || mode === 'both' || mode === 'early';
  const coalesced = mode === 'coalesce' || mode === 'both' || mode === 'early';
  let waited = 0;
  let fetches = 0;

  for (let key = 0; key < KEYS; key += 1) {
    const offset = jittered ? (JITTER[key] as number) : 0;
    // Refresh-ahead starts the fetch before the entry is due to expire, so the
    // cycle begins earlier but the entry is never absent.
    const period = TTL_S + (mode === 'early' ? 0 : ORIGIN_S);
    let due = TTL_S * (mode === 'early' ? EARLY_AT : 1) + offset;

    while (due < SPAN_S) {
      const starts = coalesced ? 1 : Math.round(PER_KEY_RPS * ORIGIN_S);
      for (let i = 0; i < starts; i += 1) {
        const at = due + (starts === 1 ? 0 : (i / starts) * ORIGIN_S);
        const bucket = Math.floor(at / BUCKET_S);
        if (bucket >= 0 && bucket < STAMPEDE_BUCKETS) {
          buckets[bucket] = (buckets[bucket] as number) + 1;
          fetches += 1;
        }
      }
      // Refresh-ahead serves the previous value throughout, so no reader blocks.
      if (mode !== 'early') waited += Math.round(PER_KEY_RPS * ORIGIN_S);
      due += period;
    }
  }

  const peak = buckets.reduce((max, n) => Math.max(max, n), 0);
  return { buckets, waited, fetches, peakPerSecond: Math.round(peak / BUCKET_S) };
}

const WIDE = {
  width: 820,
  height: 470,
  readoutY: 70,
  readoutX: [70, 330, 580],
  tickY: 168,
  chartTop: 206,
  chartBottom: 396,
  chartLeft: 64,
  chartRight: 788,
  axisY: 418,
  footY: 444,
  fs: 1,
  stacked: false,
} as const;

const COMPACT = {
  width: 560,
  height: 740,
  readoutY: 90,
  readoutX: [40, 40, 40],
  tickY: 330,
  chartTop: 370,
  chartBottom: 600,
  chartLeft: 40,
  chartRight: 522,
  axisY: 626,
  footY: 672,
  fs: 1.3,
  stacked: true,
} as const;

/**
 * What a cache stampede looks like, and what each mitigation actually removes.
 *
 * The vertical scale is fixed to the unmitigated peak across every mode, so a
 * mitigation visibly flattens the chart instead of being rescaled back up to
 * look identical — which is what a per-mode scale would do, and would say the
 * opposite of the truth.
 */
export interface CacheStampedeProps extends StaticFrameProps {
  mode?: StampedeMode;
}

export function CacheStampede({
  staticFrame,
  presentation = false,
  mode: fixed,
}: CacheStampedeProps) {
  const palette = usePalette();
  const [chosen, setChosen] = useState<StampedeMode>('none');
  const [run, setRun] = useState(0);
  const mode = fixed ?? chosen;

  const result = useMemo(() => simulateStampede(mode), [mode]);
  const scale = useMemo(() => simulateStampede('none'), []);
  const ceiling = Math.max(1, ...scale.buckets);

  const total = STAMPEDE_BUCKETS * 2;
  const frame = useFrame(staticFrame, {
    durationInFrames: total,
    loop: false,
    settledFrame: total,
    restartKey: `${mode}-${run}`,
  });
  const playhead = Math.min(STAMPEDE_BUCKETS, Math.floor(frame / 2));

  const info =
    STAMPEDE_MODES.find((m) => m.id === mode) ??
    (STAMPEDE_MODES[0] as (typeof STAMPEDE_MODES)[number]);

  const drawing = ({ compact }: WidgetLayout) => {
    const g = compact ? COMPACT : WIDE;
    const fs = (n: number) => Math.round(n * g.fs);
    const chartW = g.chartRight - g.chartLeft;
    const chartH = g.chartBottom - g.chartTop;
    const barW = chartW / STAMPEDE_BUCKETS;
    const xAt = (seconds: number) => g.chartLeft + (seconds / SPAN_S) * chartW;

    const readouts = [
      {
        value: `${result.peakPerSecond}/s`,
        label: 'Peak origin fetches',
        colour: result.peakPerSecond > 100 ? palette.danger : palette.ok,
      },
      {
        value: `${result.fetches}`,
        label: 'Origin fetches, whole run',
        colour: result.fetches > 100 ? palette.danger : palette.ok,
      },
      {
        value: `${result.waited}`,
        label: 'Requests that waited',
        colour: result.waited > 0 ? palette.warn : palette.ok,
      },
    ];

    return (
      <Stage
        width={g.width}
        height={g.height}
        background={!presentation}
        title={`Origin load under ${info.name.toLowerCase()}`}
      >
        <Label
          x={g.chartLeft}
          y={fs(30)}
          size={fs(FONT.heading)}
          weight={700}
          color={palette.text}
          anchor="start"
        >
          {info.name}
        </Label>

        {readouts.map((readout, i) => (
          <g key={readout.label}>
            <text
              x={g.readoutX[i] as number}
              y={g.readoutY + (g.stacked ? i * fs(62) : 0)}
              fontSize={fs(36)}
              fontWeight={700}
              fill={readout.colour}
              style={{ fontFamily: MONO_STACK }}
            >
              {readout.value}
            </text>
            <Label
              x={g.readoutX[i] as number}
              y={g.readoutY + (g.stacked ? i * fs(62) : 0) + fs(22)}
              size={fs(13)}
              color={palette.textMuted}
              anchor="start"
            >
              {readout.label}
            </Label>
          </g>
        ))}

        {/* ---- when each key's entry comes due ---- */}
        <Label
          x={g.chartLeft}
          y={g.tickY - fs(22)}
          size={fs(FONT.sublabel)}
          weight={700}
          color={palette.textMuted}
          anchor="start"
        >
          {'When each key comes due — one tick per key'}
        </Label>
        <Label
          x={g.chartRight}
          y={g.tickY - fs(22)}
          size={fs(FONT.sublabel)}
          color={mode === 'none' || mode === 'coalesce' ? palette.danger : palette.ok}
          anchor="end"
        >
          {mode === 'none' || mode === 'coalesce'
            ? `all ${KEYS} due at the same instant`
            : `${KEYS} keys, spread over 3s`}
        </Label>
        {Array.from({ length: KEYS }, (_, key) => {
          const jittered = mode !== 'none' && mode !== 'coalesce';
          const offset = jittered ? (JITTER[key] as number) : 0;
          const due = TTL_S * (mode === 'early' ? EARLY_AT : 1) + offset;
          return (
            <line
              key={key}
              x1={xAt(due)}
              y1={g.tickY}
              x2={xAt(due)}
              y2={g.tickY + fs(26)}
              stroke={palette.cache}
              strokeWidth={2.5}
              opacity={0.85}
            />
          );
        })}

        {/* ---- origin load ---- */}
        <line
          x1={g.chartLeft}
          y1={g.chartBottom}
          x2={g.chartRight}
          y2={g.chartBottom}
          stroke={palette.border}
          strokeWidth={1.5}
        />
        {result.buckets.map((count, i) => {
          if (count === 0) return null;
          const h = Math.max(2, (count / ceiling) * chartH);
          return (
            <rect
              key={i}
              x={g.chartLeft + i * barW}
              y={g.chartBottom - h}
              width={Math.max(1.6, barW * 0.82)}
              height={h}
              fill={count / ceiling > 0.4 ? palette.danger : palette.accent}
              opacity={i <= playhead ? 0.95 : 0.12}
            />
          );
        })}

        {[0.25, 0.5, 0.75].map((fraction) => (
          <line
            key={fraction}
            x1={g.chartLeft}
            y1={g.chartBottom - chartH * fraction}
            x2={g.chartRight}
            y2={g.chartBottom - chartH * fraction}
            stroke={palette.border}
            strokeWidth={1}
            opacity={0.45}
          />
        ))}

        {/* The unmitigated peak stays marked, so a flat chart is read against
         *  the thing it replaced rather than against an empty axis. */}
        <line
          x1={g.chartLeft}
          y1={g.chartTop}
          x2={g.chartRight}
          y2={g.chartTop}
          stroke={palette.danger}
          strokeWidth={1}
          strokeDasharray="6 6"
          opacity={0.6}
        />
        <Label
          x={g.chartRight}
          y={g.chartTop - fs(12)}
          size={fs(FONT.sublabel)}
          color={palette.danger}
          anchor="end"
        >
          {`unmitigated peak, ${scale.peakPerSecond}/s`}
        </Label>
        {[0, 6, 12, 18, 24].map((t) => (
          <Label key={t} x={xAt(t)} y={g.axisY} size={fs(FONT.sublabel)} color={palette.textMuted}>
            {`${t}s`}
          </Label>
        ))}

        {playhead < STAMPEDE_BUCKETS ? (
          <line
            x1={g.chartLeft + playhead * barW}
            y1={g.chartTop - fs(14)}
            x2={g.chartLeft + playhead * barW}
            y2={g.chartBottom}
            stroke={palette.accent}
            strokeWidth={1.5}
            opacity={0.8}
          />
        ) : null}

        <Caption x={g.chartLeft} y={g.footY} lines={[info.blurb]} size={fs(13)} anchor="start" />
      </Stage>
    );
  };

  return (
    <WidgetFrame
      id="CacheStampede"
      title="Eight hot keys expiring, and four ways to survive it"
      presentation={presentation}
      ratio={WIDE.width / WIDE.height}
      compactRatio={COMPACT.width / COMPACT.height}
      caption="Eight keys at 50 requests a second each, a 10-second expiry and a 500 ms origin. The vertical scale is fixed to the unmitigated peak in every mode."
      controls={STAMPEDE_MODES.map((m) => (
        <WidgetButton
          key={m.id}
          active={m.id === mode}
          onClick={() => {
            setChosen(m.id);
            setRun((n) => n + 1);
          }}
        >
          {m.name}
        </WidgetButton>
      ))}
    >
      {drawing}
    </WidgetFrame>
  );
}
