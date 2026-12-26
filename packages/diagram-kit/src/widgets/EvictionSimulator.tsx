'use client';

import { useMemo, useState } from 'react';
import type { StaticFrameProps } from '../anim/clock';
import { useFrame } from '../anim/clock';
import { withAlpha } from '../theme/palette';
import { usePalette } from '../theme/theme';
import { Stage } from '../primitives/Stage';
import { Caption, Label } from '../primitives/Label';
import { FONT, MONO_STACK } from '../primitives/tokens';
import { WidgetButton, WidgetFrame, type WidgetLayout } from './WidgetFrame';

export type EvictionPolicy = 'lru' | 'lfu' | 'fifo' | 'random';
export type EvictionWorkload = 'hot' | 'scan';

export const EVICTION_POLICIES: { id: EvictionPolicy; name: string; metric: string }[] = [
  { id: 'lru', name: 'LRU', metric: 'last used' },
  { id: 'lfu', name: 'LFU', metric: 'times seen' },
  { id: 'fifo', name: 'FIFO', metric: 'added at' },
  { id: 'random', name: 'Random', metric: '—' },
];

/** Four slots, so eviction happens often enough to watch. */
export const EVICTION_CAPACITY = 4;

const HOT_STREAM = [
  'k1',
  'k2',
  'k3',
  'k1',
  'k4',
  'k2',
  'k1',
  'c1',
  'k3',
  'k1',
  'k2',
  'k5',
  'k1',
  'k2',
  'c2',
  'k3',
  'k1',
  'k4',
  'k2',
  'k1',
  'k6',
  'k1',
  'k2',
  'k3',
  'c3',
  'k1',
  'k2',
  'k4',
  'k1',
  'k3',
  'k2',
  'k1',
  'k5',
  'k2',
  'k1',
  'k3',
];

const SCAN_STREAM = [
  // a hot set of three keys, in a cache of four
  'k1',
  'k2',
  'k3',
  'k1',
  'k2',
  'k1',
  'k3',
  'k2',
  'k1',
  // a scan: ten keys, each wanted exactly once
  's1',
  's2',
  's3',
  's4',
  's5',
  's6',
  's7',
  's8',
  's9',
  's10',
  // the hot set comes back, and whether it is still cached is the question
  'k1',
  'k2',
  'k3',
  'k1',
  'k2',
  'k3',
  'k1',
  'k2',
  'k1',
  'k3',
  'k2',
  'k1',
  'k2',
  'k3',
  's11',
  's12',
  's13',
  's14',
  's15',
  's16',
  's17',
  's18',
  's19',
  's20',
  'k1',
  'k2',
  'k3',
  'k1',
  'k2',
  'k1',
  'k3',
  'k2',
  'k1',
];

export const EVICTION_STREAMS: Record<EvictionWorkload, readonly string[]> = {
  hot: HOT_STREAM,
  scan: SCAN_STREAM,
};

interface Slot {
  key: string;
  /** Step index of the most recent use. */
  used: number;
  /** How many times this key has been requested since it entered. */
  freq: number;
  /** Step index when it entered the cache. */
  added: number;
}

interface Step {
  key: string;
  hit: boolean;
  evicted: string | null;
  slots: Slot[];
  hits: number;
}

/** Seeded so every reader, and every rendered frame, sees the same run. */
function lcg(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function victim(slots: Slot[], policy: EvictionPolicy, random: () => number): number {
  if (policy === 'random') return Math.floor(random() * slots.length);
  let worst = 0;
  for (let i = 1; i < slots.length; i += 1) {
    const a = slots[i] as Slot;
    const b = slots[worst] as Slot;
    const better =
      policy === 'lru'
        ? a.used < b.used
        : policy === 'fifo'
          ? a.added < b.added
          : // LFU, ties broken by age — pure LFU with no decay, which is the
            // version whose weaknesses the lesson names.
            a.freq < b.freq || (a.freq === b.freq && a.added < b.added);
    if (better) worst = i;
  }
  return worst;
}

/** Replays one stream under one policy. Pure, so the widget and the video agree. */
export function simulateEviction(stream: readonly string[], policy: EvictionPolicy): Step[] {
  const random = lcg(20260401);
  const slots: Slot[] = [];
  const steps: Step[] = [];
  let hits = 0;

  stream.forEach((key, i) => {
    const found = slots.find((s) => s.key === key);
    let evicted: string | null = null;
    if (found) {
      hits += 1;
      found.used = i;
      found.freq += 1;
    } else {
      if (slots.length >= EVICTION_CAPACITY) {
        const index = victim(slots, policy, random);
        evicted = (slots[index] as Slot).key;
        slots.splice(index, 1);
      }
      slots.push({ key, used: i, freq: 1, added: i });
    }
    steps.push({
      key,
      hit: Boolean(found),
      evicted,
      slots: slots.map((s) => ({ ...s })),
      hits,
    });
  });

  return steps;
}

export const evictionHitRate = (stream: readonly string[], policy: EvictionPolicy): number => {
  const steps = simulateEviction(stream, policy);
  const last = steps[steps.length - 1];
  return last ? last.hits / steps.length : 0;
};

const WIDE = {
  width: 820,
  height: 470,
  streamY: 74,
  chipPitch: 15,
  chipW: 11,
  streamX: 36,
  slotY: 150,
  slotW: 170,
  slotH: 104,
  slotGap: 16,
  slotX: 36,
  barX: 36,
  barY: 312,
  barW: 300,
  footY: 440,
  fs: 1,
} as const;

const COMPACT = {
  width: 560,
  height: 740,
  streamY: 88,
  chipPitch: 10,
  chipW: 7,
  streamX: 28,
  slotY: 180,
  slotW: 250,
  slotH: 120,
  slotGap: 14,
  slotX: 24,
  barX: 28,
  barY: 470,
  barW: 240,
  footY: 690,
  fs: 1.25,
} as const;

/** Frames one request takes. Exported so a composition can fit a whole run
 *  into the narration beat it belongs to. */
export const EVICTION_STEP_FRAMES = 9;

/**
 * A full cache, one request at a time: which entry each policy throws away and
 * what that costs over the whole stream.
 *
 * The comparison bars are computed over the *entire* stream for all four
 * policies, not just the one being stepped through, because the finding this
 * widget exists for — a scan destroys LRU and leaves LFU standing — is a
 * property of the run rather than of any one step.
 */
export interface EvictionSimulatorProps extends StaticFrameProps {
  policy?: EvictionPolicy;
  workload?: EvictionWorkload;
}

export function EvictionSimulator({
  staticFrame,
  presentation = false,
  policy: fixedPolicy,
  workload: fixedWorkload,
}: EvictionSimulatorProps) {
  const palette = usePalette();
  const [chosen, setChosen] = useState<EvictionPolicy>('lru');
  const [workload, setWorkload] = useState<EvictionWorkload>('hot');
  const [run, setRun] = useState(0);

  const policy = fixedPolicy ?? chosen;
  const load = fixedWorkload ?? workload;
  const stream = EVICTION_STREAMS[load];

  const steps = useMemo(() => simulateEviction(stream, policy), [stream, policy]);
  const rates = useMemo(
    () => EVICTION_POLICIES.map((p) => ({ ...p, rate: evictionHitRate(stream, p.id) })),
    [stream],
  );

  const total = stream.length * EVICTION_STEP_FRAMES;
  const frame = useFrame(staticFrame, {
    durationInFrames: total,
    loop: false,
    settledFrame: total,
    restartKey: `${policy}-${load}-${run}`,
  });

  const index = Math.min(steps.length - 1, Math.floor(frame / EVICTION_STEP_FRAMES));
  const step = steps[index] as Step;

  const metricFor = (slot: Slot): string => {
    if (policy === 'lru') return `used at ${slot.used + 1}`;
    if (policy === 'lfu') return `seen ${slot.freq}x`;
    if (policy === 'fifo') return `added at ${slot.added + 1}`;
    return 'no metadata';
  };

  const drawing = ({ compact }: WidgetLayout) => {
    const g = compact ? COMPACT : WIDE;
    const fs = (n: number) => Math.round(n * g.fs);
    const current = rates.find((r) => r.id === policy);

    return (
      <Stage
        width={g.width}
        height={g.height}
        background={!presentation}
        title={`${policy.toUpperCase()} eviction over a ${load === 'scan' ? 'scan' : 'hot set'} workload`}
      >
        <Label
          x={g.streamX}
          y={fs(30)}
          size={fs(FONT.sublabel)}
          weight={700}
          color={palette.textMuted}
          anchor="start"
        >
          {load === 'scan'
            ? 'Request stream: a hot set, twice interrupted by a scan of ten one-off keys'
            : 'Request stream: a hot set with a few one-off keys'}
        </Label>

        {stream.map((key, i) => {
          const seen = i <= index;
          const was = steps[i] as Step;
          const fill = !seen
            ? palette.surfaceAlt
            : was.hit
              ? palette.ok
              : key.startsWith('s')
                ? palette.textMuted
                : palette.danger;
          return (
            <g key={`${key}-${i}`}>
              <rect
                x={g.streamX + i * g.chipPitch}
                y={g.streamY}
                width={g.chipW}
                height={fs(22)}
                rx={3}
                fill={fill}
                opacity={seen ? 0.9 : 0.4}
              />
              {i === index ? (
                <rect
                  x={g.streamX + i * g.chipPitch - 3}
                  y={g.streamY - 3}
                  width={g.chipW + 6}
                  height={fs(22) + 6}
                  rx={5}
                  fill="none"
                  stroke={palette.accent}
                  strokeWidth={2}
                />
              ) : null}
            </g>
          );
        })}

        <text
          x={g.streamX}
          y={g.streamY + fs(46)}
          fontSize={fs(13)}
          fill={palette.textMuted}
          style={{ fontFamily: MONO_STACK }}
        >
          {`request ${index + 1}/${stream.length}: ${step.key} — ${step.hit ? 'hit' : 'miss'}${
            step.evicted ? `, evicted ${step.evicted}` : ''
          }`}
        </text>

        {/* ---- the four slots ---- */}
        {Array.from({ length: EVICTION_CAPACITY }, (_, i) => {
          const slot = step.slots[i];
          const x = g.slotX + i * (g.slotW + g.slotGap);
          const isCurrent = slot?.key === step.key;
          const accent = slot ? (isCurrent ? palette.accent : palette.cache) : palette.border;
          return (
            <g key={i}>
              <rect
                x={x}
                y={g.slotY}
                width={g.slotW}
                height={g.slotH}
                rx={10}
                fill={slot ? withAlpha(accent, 0.1) : 'none'}
                stroke={accent}
                strokeWidth={isCurrent ? 2.5 : 1.5}
                strokeDasharray={slot ? undefined : '8 7'}
              />
              <text
                x={x + g.slotW / 2}
                y={g.slotY + fs(46)}
                textAnchor="middle"
                fontSize={fs(30)}
                fontWeight={700}
                fill={slot ? palette.text : palette.textMuted}
                style={{ fontFamily: MONO_STACK }}
              >
                {slot?.key ?? '—'}
              </text>
              <Label
                x={x + g.slotW / 2}
                y={g.slotY + fs(76)}
                size={fs(13)}
                color={palette.textMuted}
              >
                {slot ? metricFor(slot) : 'empty'}
              </Label>
            </g>
          );
        })}

        {/* ---- all four policies over the whole stream ---- */}
        <Label
          x={g.barX}
          y={g.barY - fs(16)}
          size={fs(FONT.sublabel)}
          weight={700}
          color={palette.textMuted}
          anchor="start"
        >
          {'Hit rate over the whole stream'}
        </Label>
        {rates.map((r, i) => {
          const y = g.barY + i * fs(28);
          const selected = r.id === policy;
          return (
            <g key={r.id} opacity={selected ? 1 : 0.6}>
              <Label
                x={g.barX + fs(54)}
                y={y + fs(10)}
                size={fs(14)}
                weight={selected ? 700 : 500}
                color={selected ? palette.text : palette.textMuted}
                anchor="end"
              >
                {r.name}
              </Label>
              <rect
                x={g.barX + fs(64)}
                y={y}
                width={g.barW}
                height={fs(18)}
                rx={4}
                fill="none"
                stroke={palette.border}
                strokeWidth={1}
              />
              <rect
                x={g.barX + fs(64)}
                y={y}
                width={Math.max(2, g.barW * r.rate)}
                height={fs(18)}
                rx={4}
                fill={selected ? palette.accent : palette.textMuted}
                opacity={selected ? 0.9 : 0.5}
              />
              <text
                x={g.barX + fs(76) + g.barW}
                y={y + fs(14)}
                fontSize={fs(14)}
                fontWeight={700}
                fill={selected ? palette.accent : palette.textMuted}
                style={{ fontFamily: MONO_STACK }}
              >
                {`${Math.round(r.rate * 100)}%`}
              </text>
            </g>
          );
        })}

        {/* ---- the running tally, beside the bars ---- */}
        <g>
          <Label
            x={g.width - fs(36)}
            y={g.barY + fs(6)}
            size={fs(FONT.sublabel)}
            weight={700}
            color={palette.textMuted}
            anchor="end"
          >
            {'So far, this run'}
          </Label>
          <text
            x={g.width - fs(36)}
            y={g.barY + fs(56)}
            textAnchor="end"
            fontSize={fs(42)}
            fontWeight={700}
            fill={palette.accent}
            style={{ fontFamily: MONO_STACK }}
          >
            {`${Math.round((step.hits / (index + 1)) * 100)}%`}
          </text>
          <Label
            x={g.width - fs(36)}
            y={g.barY + fs(78)}
            size={fs(13)}
            color={palette.textMuted}
            anchor="end"
          >
            {`${step.hits} hits of ${index + 1}`}
          </Label>
        </g>

        <Caption
          x={g.streamX}
          y={g.footY}
          lines={[
            load === 'scan'
              ? 'A scan touches ten keys once each. LRU and FIFO hand the whole cache to them; LFU keeps the hot set.'
              : `A small hot set with occasional one-off keys. ${current ? `${current.name} keeps the keys that keep coming back.` : ''}`,
          ]}
          size={fs(13)}
          anchor="start"
        />
      </Stage>
    );
  };

  return (
    <WidgetFrame
      id="EvictionSimulator"
      title="Four slots, one policy, and what it throws away"
      presentation={presentation}
      ratio={WIDE.width / WIDE.height}
      compactRatio={COMPACT.width / COMPACT.height}
      caption="LFU here is the pure form, with no decay: a key that was hot last week outranks one that is hot now. Real implementations age their counters."
      controls={
        <>
          {EVICTION_POLICIES.map((p) => (
            <WidgetButton
              key={p.id}
              active={p.id === policy}
              onClick={() => {
                setChosen(p.id);
                setRun((n) => n + 1);
              }}
            >
              {p.name}
            </WidgetButton>
          ))}
          <WidgetButton
            active={workload === 'hot'}
            onClick={() => {
              setWorkload('hot');
              setRun((n) => n + 1);
            }}
          >
            Hot set
          </WidgetButton>
          <WidgetButton
            active={workload === 'scan'}
            onClick={() => {
              setWorkload('scan');
              setRun((n) => n + 1);
            }}
            title="The same hot set, twice interrupted by a scan of ten one-off keys"
          >
            Hot set + scan
          </WidgetButton>
        </>
      }
    >
      {drawing}
    </WidgetFrame>
  );
}
