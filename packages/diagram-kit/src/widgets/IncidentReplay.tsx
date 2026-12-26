'use client';

import { useState } from 'react';
import type { StaticFrameProps } from '../anim/clock';
import { useFrame } from '../anim/clock';
import { clamp01 } from '../anim/interpolate';
import { withAlpha } from '../theme/palette';
import { usePalette } from '../theme/theme';
import { Stage } from '../primitives/Stage';
import { Caption, Label } from '../primitives/Label';
import { FONT, MONO_STACK } from '../primitives/tokens';
import { WidgetButton, WidgetFrame, type WidgetLayout } from './WidgetFrame';

/* ------------------------------------------------------------------ model */

/** Who or what moved at this point on the timeline. */
export type IncidentActor = 'system' | 'alert' | 'human';

/** Palette roles a series may be drawn in. Keeps the course's fixed visual
 *  vocabulary — client blue, compute green, cache amber, queue teal — available
 *  to a scenario without letting it name a hex value. */
export type IncidentTone =
  | 'client'
  | 'compute'
  | 'data'
  | 'cache'
  | 'queue'
  | 'route'
  | 'edge'
  | 'accent'
  | 'ok'
  | 'warn'
  | 'danger'
  | 'muted';

export interface IncidentEvent {
  /** Minutes from the start of the window. */
  at: number;
  /** Shown in the timeline column; about 28 characters fit. */
  label: string;
  /** Two short lines for the readout; about 58 characters each. */
  detail: readonly string[];
  by: IncidentActor;
}

export interface IncidentSeries {
  id: string;
  label: string;
  /** One value per whole minute of the window, starting at minute zero. */
  points: readonly number[];
  tone: IncidentTone;
  /** Fills the area under the line, for the series that is the load itself. */
  fill?: boolean;
}

export interface IncidentChart {
  id: string;
  /** Axis caption, e.g. "attempts / s". About 16 characters fit. */
  unit: string;
  /** Axis ceiling. Defaults to the largest value in any of its series. */
  max?: number;
  /** A horizontal line the series are read against — capacity, a pool size, a
   *  timeout. Drawn down relative to the series, with the meaning in the label. */
  reference?: { value: number; label: string };
  series: readonly IncidentSeries[];
}

export interface IncidentPhase {
  from: number;
  to: number;
  /** About 18 characters per 100px of band; short words only. */
  label: string;
  tone: IncidentTone;
}

export interface IncidentScenario {
  id: string;
  /** One line above the charts; about 64 characters fit. */
  title: string;
  /** The system and its steady state, in one line of about 78 characters. */
  setup: string;
  /** Length of the window. Series carry `minutes + 1` points. */
  minutes: number;
  phases: readonly IncidentPhase[];
  events: readonly IncidentEvent[];
  /** One or two charts, stacked, sharing the time axis. */
  charts: readonly IncidentChart[];
}

/* -------------------------------------------------------------- scenarios */

/**
 * Four incident shapes, as data. The widget draws any scenario; these are the
 * ones the failure-analysis lessons replay, and they are named after the shape
 * rather than after a lesson so another module can reuse one.
 */
const RETRY_STORM: IncidentScenario = {
  id: 'retry-storm',
  title: 'A retry storm in front of a payments service',
  setup: 'Checkout calls payments 900 times a second. Payments serves 1,200 a second at most.',
  minutes: 24,
  phases: [
    { from: 0, to: 6, label: 'Steady', tone: 'ok' },
    { from: 6, to: 9, label: 'Trigger', tone: 'warn' },
    { from: 9, to: 16, label: 'Amplification', tone: 'danger' },
    { from: 16, to: 20, label: 'Mitigation', tone: 'accent' },
    { from: 20, to: 24, label: 'Recovery', tone: 'ok' },
  ],
  events: [
    {
      at: 0,
      by: 'system',
      label: 'Steady state',
      detail: [
        '900 attempts a second and almost all of them succeed.',
        'Each client retries twice on failure, with no backoff.',
      ],
    },
    {
      at: 6,
      by: 'human',
      label: 'Payments deploy starts',
      detail: [
        'A rolling deploy takes a third of the payments fleet out',
        'of rotation. The remaining two thirds are above capacity.',
      ],
    },
    {
      at: 7,
      by: 'system',
      label: 'Latency crosses the timeout',
      detail: [
        'Calls that took 120 ms now take the full three seconds,',
        'so every one of them is counted a failure and retried.',
      ],
    },
    {
      at: 9,
      by: 'alert',
      label: 'First page',
      detail: [
        'The checkout error-rate alert fires three minutes after',
        'the attempt rate started climbing. Detection lagged.',
      ],
    },
    {
      at: 12,
      by: 'system',
      label: 'Attempts at 2.2x capacity',
      detail: [
        'The deploy has finished and the fleet is whole again,',
        'and it still cannot serve one request in twenty.',
      ],
    },
    {
      at: 16,
      by: 'human',
      label: 'Retries turned off at the edge',
      detail: [
        'One config value drops client retries to zero. Offered',
        'load falls under capacity and the queues drain.',
      ],
    },
    {
      at: 19,
      by: 'system',
      label: 'Success rate recovers',
      detail: [
        'Served traffic returns before offered traffic does: the',
        'originals were always inside capacity.',
      ],
    },
    {
      at: 21,
      by: 'human',
      label: 'Retries back on, with jitter',
      detail: [
        'Re-enabled behind a retry budget of 10% of requests and',
        'full jitter, so a repeat cannot reach 2.2x again.',
      ],
    },
  ],
  charts: [
    {
      id: 'attempts',
      unit: 'attempts / s',
      max: 2800,
      reference: { value: 1200, label: 'capacity 1,200 / s' },
      series: [
        {
          id: 'offered',
          label: 'offered, including retries',
          tone: 'client',
          fill: true,
          points: [
            900, 910, 895, 905, 900, 915, 980, 1600, 2150, 2500, 2650, 2690, 2700, 2680, 2660, 2680,
            2620, 1900, 1300, 1050, 950, 930, 915, 905, 900,
          ],
        },
        {
          id: 'served',
          label: 'served successfully',
          tone: 'ok',
          points: [
            900, 910, 895, 905, 900, 915, 870, 640, 380, 210, 120, 80, 60, 55, 50, 55, 60, 520, 900,
            950, 940, 930, 915, 905, 900,
          ],
        },
      ],
    },
    {
      id: 'latency',
      unit: 'p99 ms',
      max: 3400,
      reference: { value: 3000, label: 'client timeout 3 s' },
      series: [
        {
          id: 'p99',
          label: 'p99 latency',
          tone: 'warn',
          points: [
            120, 118, 122, 119, 121, 117, 340, 1900, 3000, 3000, 3000, 3000, 3000, 3000, 3000, 3000,
            3000, 1400, 420, 180, 130, 124, 120, 119, 118,
          ],
        },
      ],
    },
  ],
};

const THUNDERING_HERD: IncidentScenario = {
  id: 'thundering-herd',
  title: 'A thundering herd at a cache expiry',
  setup:
    'A product page cached for one hour, 94% hit rate, and a push sent to four million phones.',
  minutes: 24,
  phases: [
    { from: 0, to: 8, label: 'Steady', tone: 'ok' },
    { from: 8, to: 10, label: 'Herd', tone: 'warn' },
    { from: 10, to: 15, label: 'Saturation', tone: 'danger' },
    { from: 15, to: 19, label: 'Mitigation', tone: 'accent' },
    { from: 19, to: 24, label: 'Recovery', tone: 'ok' },
  ],
  events: [
    {
      at: 0,
      by: 'system',
      label: 'Steady state',
      detail: [
        '1,100 requests a second, 94% of them served from cache.',
        'The database sees about 66 reads a second.',
      ],
    },
    {
      at: 7,
      by: 'human',
      label: 'Campaign push sent',
      detail: [
        'Four million notifications go out inside twenty seconds,',
        'all deep-linking to the same product page.',
      ],
    },
    {
      at: 8,
      by: 'system',
      label: 'One key expires under load',
      detail: [
        'The hot entry reaches its hour exactly as the herd lands,',
        'so every miss becomes its own database read.',
      ],
    },
    {
      at: 9,
      by: 'alert',
      label: 'Database saturation alert',
      detail: [
        'Hit rate falls off a cliff rather than sagging, which is',
        'what separates a herd from a busy afternoon.',
      ],
    },
    {
      at: 11,
      by: 'human',
      label: 'Autoscaler adds 40 instances',
      detail: [
        'More instances means more connections to the same',
        'database. Served traffic falls further.',
      ],
    },
    {
      at: 15,
      by: 'human',
      label: 'Request coalescing switched on',
      detail: [
        'One read per key per instance, the rest waiting on it.',
        'Database load drops by two orders of magnitude.',
      ],
    },
    {
      at: 18,
      by: 'system',
      label: 'Cache refills, hit rate climbs',
      detail: [
        'The herd is still arriving; the cache absorbs it now,',
        'so what reaches the page fits inside capacity.',
      ],
    },
    {
      at: 21,
      by: 'human',
      label: 'Push scheduling gains jitter',
      detail: [
        'Sends spread over fifteen minutes, and hot keys get a',
        'randomised time to live so they cannot expire together.',
      ],
    },
  ],
  charts: [
    {
      id: 'requests',
      unit: 'requests / s',
      max: 9000,
      reference: { value: 2600, label: 'capacity 2,600 / s' },
      series: [
        {
          id: 'offered',
          label: 'offered',
          tone: 'client',
          fill: true,
          points: [
            1100, 1080, 1120, 1100, 1090, 1110, 1400, 6200, 8400, 8600, 8200, 7600, 7000, 6400,
            5800, 5200, 4600, 4000, 3400, 2900, 2400, 1900, 1500, 1200, 1100,
          ],
        },
        {
          id: 'served',
          label: 'served successfully',
          tone: 'ok',
          points: [
            1100, 1080, 1120, 1100, 1090, 1110, 1400, 2400, 900, 420, 300, 260, 220, 210, 200, 1800,
            2600, 2600, 2600, 2600, 2400, 1900, 1500, 1200, 1100,
          ],
        },
      ],
    },
    {
      id: 'hit-rate',
      unit: 'cache hit rate',
      max: 100,
      reference: { value: 94, label: 'normal 94%' },
      series: [
        {
          id: 'hit',
          label: 'hit rate, %',
          tone: 'cache',
          points: [
            94, 94, 93, 94, 95, 94, 93, 61, 12, 8, 7, 7, 8, 8, 9, 48, 82, 91, 93, 94, 94, 94, 94,
            95, 94,
          ],
        },
      ],
    },
  ],
};

const CASCADE: IncidentScenario = {
  id: 'cascade',
  title: 'One slow dependency empties a shared thread pool',
  setup: 'A product page with 200 request threads, calling recommendations on every render.',
  minutes: 24,
  phases: [
    { from: 0, to: 5, label: 'Steady', tone: 'ok' },
    { from: 5, to: 8, label: 'Slowdown', tone: 'warn' },
    { from: 8, to: 15, label: 'Pool gone', tone: 'danger' },
    { from: 15, to: 19, label: 'Shedding', tone: 'accent' },
    { from: 19, to: 24, label: 'Restart', tone: 'ok' },
  ],
  events: [
    {
      at: 0,
      by: 'system',
      label: 'Steady state',
      detail: [
        '1,400 page renders a second across 200 threads, each one',
        'holding a thread for about 90 ms.',
      ],
    },
    {
      at: 5,
      by: 'system',
      label: 'Recommendations slows to 8 s',
      detail: [
        'A bad index on one of its queries. It never returns an',
        'error, so nothing downstream treats it as failed.',
      ],
    },
    {
      at: 7,
      by: 'system',
      label: 'Threads start piling up',
      detail: [
        'Each render now occupies a thread for eight seconds.',
        '200 threads divided by 8 s is 25 renders a second.',
      ],
    },
    {
      at: 9,
      by: 'alert',
      label: 'Product page is down',
      detail: [
        'The page serves nothing at all, including the 70% of it',
        'that never needed recommendations.',
      ],
    },
    {
      at: 11,
      by: 'human',
      label: 'Recommendations is fixed',
      detail: [
        'The index is added and the dependency is healthy again.',
        'The product page does not recover with it.',
      ],
    },
    {
      at: 15,
      by: 'human',
      label: 'Load shed to 20% at the edge',
      detail: [
        'Four fifths of arriving requests are refused in a',
        'millisecond so the remaining fifth can be served.',
      ],
    },
    {
      at: 18,
      by: 'human',
      label: 'Fleet restarted in thirds',
      detail: [
        'Restarting empties the pools. Done in thirds so the',
        'warm cache is not lost all at once.',
      ],
    },
    {
      at: 21,
      by: 'human',
      label: 'Shedding lifted',
      detail: [
        'Full traffic restored. A 300 ms budget and a bulkhead of',
        '30 threads now bound the same dependency.',
      ],
    },
  ],
  charts: [
    {
      id: 'renders',
      unit: 'renders / s',
      max: 1800,
      reference: { value: 1500, label: 'capacity 1,500 / s' },
      series: [
        {
          id: 'offered',
          label: 'offered',
          tone: 'client',
          fill: true,
          points: [
            1400, 1420, 1380, 1400, 1410, 1400, 1390, 1420, 1400, 1410, 1400, 1390, 1400, 1410,
            1400, 1400, 1390, 1410, 1400, 1400, 1410, 1400, 1390, 1400, 1410,
          ],
        },
        {
          id: 'served',
          label: 'served successfully',
          tone: 'ok',
          points: [
            1400, 1420, 1380, 1400, 1410, 1320, 620, 180, 40, 20, 15, 12, 12, 14, 13, 270, 280, 290,
            700, 1200, 1380, 1400, 1390, 1400, 1410,
          ],
        },
      ],
    },
    {
      id: 'threads',
      unit: 'threads in use',
      max: 220,
      reference: { value: 200, label: 'pool size 200' },
      series: [
        {
          id: 'busy',
          label: 'threads waiting on recommendations',
          tone: 'compute',
          points: [
            126, 128, 124, 127, 130, 168, 200, 200, 200, 200, 200, 200, 200, 200, 200, 200, 200,
            200, 112, 140, 128, 126, 129, 127, 125,
          ],
        },
      ],
    },
  ],
};

const CONFIG_CHANGE: IncidentScenario = {
  id: 'config-change',
  title: 'A one-line limit change, pushed to 600 hosts',
  setup: 'Dynamic configuration, fetched every 30 seconds by a 600-host API fleet.',
  minutes: 24,
  phases: [
    { from: 0, to: 4, label: 'Steady', tone: 'ok' },
    { from: 4, to: 7, label: 'Push', tone: 'warn' },
    { from: 7, to: 14, label: 'Fleet down', tone: 'danger' },
    { from: 14, to: 19, label: 'Repair', tone: 'accent' },
    { from: 19, to: 24, label: 'Recovery', tone: 'ok' },
  ],
  events: [
    {
      at: 0,
      by: 'system',
      label: 'Steady state',
      detail: [
        '600 hosts, 3,000 requests a second, no deploy in flight.',
        'The last binary release was nine days ago.',
      ],
    },
    {
      at: 4,
      by: 'human',
      label: 'Connection limit raised',
      detail: [
        'One value changed from 200 to 2000 in a web form, to',
        'clear a warning seen on one noisy host.',
      ],
    },
    {
      at: 5,
      by: 'system',
      label: 'Hosts begin exhausting memory',
      detail: [
        'Every host polls within 30 seconds, allocates 2000',
        'connection buffers, and is killed by the supervisor.',
      ],
    },
    {
      at: 6,
      by: 'alert',
      label: 'Healthy hosts falling',
      detail: [
        'Two minutes from the change to the page, and the change',
        'is not in any deploy log anybody is watching.',
      ],
    },
    {
      at: 11,
      by: 'human',
      label: 'Cause found in the audit log',
      detail: [
        'Seven minutes spent on the binary, which had not changed.',
        'Configuration was not on the list of things that deploy.',
      ],
    },
    {
      at: 12,
      by: 'human',
      label: 'Rollback attempted',
      detail: [
        'The console that serves configuration runs on the fleet',
        'it just killed. There is nothing left to serve the undo.',
      ],
    },
    {
      at: 14,
      by: 'human',
      label: 'Value edited in the store directly',
      detail: [
        'Written straight to the key-value store by hand, past the',
        'console, because the console cannot run.',
      ],
    },
    {
      at: 19,
      by: 'system',
      label: 'Fleet back, 15 minutes later',
      detail: [
        'Hosts recover as they poll. The change itself took one',
        'second to make and fifteen minutes to undo.',
      ],
    },
  ],
  charts: [
    {
      id: 'requests',
      unit: 'requests / s',
      max: 3600,
      reference: { value: 3000, label: 'normal 3,000 / s' },
      series: [
        {
          id: 'offered',
          label: 'offered',
          tone: 'client',
          fill: true,
          points: [
            3000, 2980, 3020, 3000, 2990, 3010, 3000, 2980, 3000, 3010, 2990, 3000, 3000, 2980,
            3000, 3010, 2990, 3000, 3000, 2990, 3010, 3000, 2980, 3000, 3010,
          ],
        },
        {
          id: 'served',
          label: 'served successfully',
          tone: 'ok',
          points: [
            3000, 2980, 3020, 3000, 2600, 1500, 620, 180, 60, 40, 40, 45, 50, 60, 120, 600, 1400,
            2200, 2700, 2950, 3010, 3000, 2980, 3000, 3010,
          ],
        },
      ],
    },
    {
      id: 'hosts',
      unit: 'healthy hosts',
      max: 660,
      reference: { value: 600, label: 'fleet size 600' },
      series: [
        {
          id: 'healthy',
          label: 'hosts passing their health check',
          tone: 'compute',
          points: [
            600, 599, 600, 598, 520, 300, 124, 36, 12, 8, 8, 9, 10, 12, 24, 120, 280, 440, 540, 590,
            600, 600, 599, 600, 600,
          ],
        },
      ],
    },
  ],
};

export const INCIDENT_SCENARIOS = {
  'retry-storm': RETRY_STORM,
  'thundering-herd': THUNDERING_HERD,
  cascade: CASCADE,
  'config-change': CONFIG_CHANGE,
} as const;

export type IncidentScenarioId = keyof typeof INCIDENT_SCENARIOS;

/** Resolves an id or a hand-written scenario to a scenario. */
export const incidentScenario = (
  scenario: IncidentScenarioId | IncidentScenario,
): IncidentScenario => (typeof scenario === 'string' ? INCIDENT_SCENARIOS[scenario] : scenario);

/* ------------------------------------------------------------------ layout */

interface Geometry {
  width: number;
  height: number;
  pad: number;
  listX: number;
  listW: number;
  plotLeft: number;
  plotRight: number;
  phaseY: number;
  phaseH: number;
  chartTop: number;
  chartH: number;
  chartGap: number;
  axisY: number;
  readoutY: number;
  readoutH: number;
  scale: number;
}

const WIDE: Geometry = {
  width: 900,
  height: 500,
  pad: 24,
  listX: 606,
  listW: 270,
  plotLeft: 112,
  plotRight: 588,
  phaseY: 86,
  phaseH: 20,
  chartTop: 118,
  chartH: 116,
  chartGap: 26,
  axisY: 404,
  readoutY: 414,
  readoutH: 62,
  scale: 1,
} as const;

const COMPACT: Geometry = {
  width: 560,
  height: 960,
  pad: 22,
  listX: 22,
  listW: 516,
  plotLeft: 112,
  plotRight: 538,
  phaseY: 108,
  phaseH: 26,
  chartTop: 152,
  chartH: 136,
  chartGap: 30,
  axisY: 474,
  readoutY: 492,
  readoutH: 96,
  scale: 1.3,
} as const;

/* --------------------------------------------------------------- component */

export interface IncidentReplayProps extends StaticFrameProps {
  /** A built-in incident shape, or one written by the caller. */
  scenario?: IncidentScenarioId | IncidentScenario;
  /**
   * Pins the playhead at this minute instead of letting the frame drive it.
   * A composition uses this to hold one beat of the incident on screen.
   */
  atMinute?: number;
  /** Frames one sweep of the whole window takes. */
  sweepFrames?: number;
}

/**
 * An incident replayed on its own timeline: what the graphs were doing, what
 * was done about it, and when.
 *
 * The thing to notice is the gap between the two lines in the top chart. The
 * offered rate is what arrived and the served rate is what got an answer; an
 * incident is the span where they come apart, and almost every mitigation in
 * these scenarios works by pushing the offered line back down rather than by
 * lifting the served one.
 *
 * The whole window is drawn from the first frame at reduced emphasis and the
 * portion up to the playhead at full, so the shape of the incident is on screen
 * before the replay reaches it — a graph that assembles itself as it is
 * discussed is a frame that is mostly empty while somebody describes it.
 */
export function IncidentReplay({
  staticFrame,
  presentation = false,
  scenario = 'retry-storm',
  atMinute,
  sweepFrames = 300,
}: IncidentReplayProps) {
  const palette = usePalette();
  const incident = incidentScenario(scenario);
  const [pinned, setPinned] = useState<number | null>(null);
  const [change, setChange] = useState(0);

  const frame = useFrame(staticFrame, {
    durationInFrames: sweepFrames,
    loop: false,
    settledFrame: sweepFrames,
    restartKey: change,
  });

  const tone = (name: IncidentTone): string =>
    name === 'muted'
      ? palette.textMuted
      : name === 'client'
        ? palette.client
        : name === 'compute'
          ? palette.compute
          : name === 'data'
            ? palette.data
            : name === 'cache'
              ? palette.cache
              : name === 'queue'
                ? palette.queue
                : name === 'route'
                  ? palette.route
                  : name === 'edge'
                    ? palette.edge
                    : name === 'ok'
                      ? palette.ok
                      : name === 'warn'
                        ? palette.warn
                        : name === 'danger'
                          ? palette.danger
                          : palette.accent;

  const swept = clamp01(frame / sweepFrames) * incident.minutes;
  const head = atMinute !== undefined ? Math.min(atMinute, incident.minutes) : (pinned ?? swept);

  // The readout always describes the latest event the playhead has reached, so
  // the words and the drawing can never disagree.
  const reachedIndex = incident.events.reduce<number>(
    (best, event, i) => (head + 0.001 >= event.at ? i : best),
    0,
  );
  const current = incident.events[reachedIndex] as IncidentEvent;

  const step = (delta: number) => {
    const next =
      incident.events[Math.min(incident.events.length - 1, Math.max(0, reachedIndex + delta))];
    if (next) setPinned(next.at);
  };

  const drawing = ({ compact }: WidgetLayout) => {
    const L: Geometry = compact ? COMPACT : WIDE;
    const fs = (size: number) => Math.round(size * L.scale);
    const x = (minute: number) =>
      L.plotLeft + (minute / incident.minutes) * (L.plotRight - L.plotLeft);

    /** Value of a series at a possibly fractional minute. */
    const valueAt = (points: readonly number[], minute: number): number => {
      const i = Math.floor(minute);
      const a = points[Math.min(i, points.length - 1)] ?? 0;
      const b = points[Math.min(i + 1, points.length - 1)] ?? a;
      return a + (b - a) * (minute - i);
    };

    /** SVG neither wraps nor clips, so every label is measured before it is
     *  drawn. 0.56em per character is a safe average for this stack at these
     *  sizes; bold text is a little wider, hence the allowance in the caller. */
    const textWidth = (text: string, size: number) => text.length * size * 0.56;

    const chartBase = (index: number) => L.chartTop + index * (L.chartH + L.chartGap) + L.chartH;

    const seriesPath = (
      chart: IncidentChart,
      series: IncidentSeries,
      index: number,
      upTo: number,
    ): string => {
      const max = chart.max ?? Math.max(...series.points);
      const base = chartBase(index);
      const y = (value: number) => base - (value / max) * L.chartH;
      const whole = Math.floor(upTo);
      const pts: string[] = [];
      for (let m = 0; m <= Math.min(whole, incident.minutes); m += 1) {
        pts.push(`${x(m)},${y(series.points[m] ?? 0)}`);
      }
      if (upTo > whole && upTo <= incident.minutes) {
        pts.push(`${x(upTo)},${y(valueAt(series.points, upTo))}`);
      }
      return pts.join(' ');
    };

    return (
      <Stage
        width={L.width}
        height={L.height}
        background={!presentation}
        title={`Incident replay: ${incident.title}`}
      >
        <Label
          x={L.pad}
          y={fs(26)}
          size={fs(FONT.heading)}
          color={palette.text}
          anchor="start"
          weight={650}
        >
          {incident.title}
        </Label>
        <Label
          x={L.pad}
          y={fs(50)}
          size={fs(FONT.sublabel)}
          color={palette.textMuted}
          anchor="start"
        >
          {incident.setup}
        </Label>

        {/* One legend row for every series in the figure. It sits in the header
            rather than inside a plot, because a line at the top of its axis and
            a key in the top corner are the same pixels. */}
        {(() => {
          let cursor = L.pad;
          return incident.charts
            .flatMap((chart) => chart.series)
            .map((series) => {
              const at = cursor;
              cursor += fs(26) + textWidth(series.label, fs(FONT.small)) + fs(18);
              return (
                <g key={`legend-${series.id}`}>
                  <rect x={at} y={fs(66)} width={fs(16)} height={fs(3)} fill={tone(series.tone)} />
                  <text
                    x={at + fs(24)}
                    y={fs(71)}
                    fontSize={fs(FONT.small)}
                    fill={palette.textMuted}
                  >
                    {series.label}
                  </text>
                </g>
              );
            });
        })()}

        {/* ---- the phases of the incident, complete from the first frame ---- */}
        {incident.phases.map((phase) => {
          const left = x(phase.from);
          const width = x(phase.to) - left;
          const reached = head >= phase.from;
          const colour = tone(phase.tone);
          return (
            <g key={phase.label} opacity={reached ? 1 : 0.38}>
              <rect
                x={left}
                y={L.phaseY}
                width={width}
                height={L.phaseH}
                fill={withAlpha(colour, reached ? 0.4 : 0.14)}
                stroke={withAlpha(colour, 0.65)}
                strokeWidth={1.1}
              />
              {width - fs(8) > textWidth(phase.label, fs(FONT.small)) * 1.1 ? (
                <text
                  x={left + width / 2}
                  y={L.phaseY + L.phaseH - fs(6)}
                  textAnchor="middle"
                  fontSize={fs(FONT.small)}
                  fontWeight={700}
                  fill={palette.text}
                >
                  {phase.label}
                </text>
              ) : null}
            </g>
          );
        })}
        <Label
          x={L.plotLeft - fs(10)}
          y={L.phaseY + L.phaseH / 2}
          size={fs(FONT.small)}
          color={palette.textMuted}
          anchor="end"
        >
          {'phase'}
        </Label>

        {/* ---- the charts ---- */}
        {incident.charts.map((chart, index) => {
          const base = chartBase(index);
          const top = base - L.chartH;
          const max = chart.max ?? Math.max(...chart.series.flatMap((s) => s.points));
          const y = (value: number) => base - (value / max) * L.chartH;
          return (
            <g key={chart.id}>
              <rect
                x={L.plotLeft}
                y={top}
                width={L.plotRight - L.plotLeft}
                height={L.chartH}
                fill={withAlpha(palette.surface, 0.6)}
                stroke={palette.border}
                strokeWidth={1.2}
              />
              {/* 16 characters at this size is the ceiling before the plot. */}
              <Label
                x={L.plotLeft - fs(10)}
                y={top + fs(12)}
                size={fs(FONT.small)}
                color={palette.textMuted}
                anchor="end"
              >
                {chart.unit}
              </Label>
              {chart.reference ? (
                <g>
                  <line
                    x1={L.plotLeft}
                    y1={y(chart.reference.value)}
                    x2={L.plotRight}
                    y2={y(chart.reference.value)}
                    stroke={palette.textMuted}
                    strokeWidth={1.3}
                    strokeDasharray="6 6"
                  />
                  {/* Above the line normally, below it when the line is near
                      the top of the plot and there is no room above. */}
                  <text
                    x={L.plotRight - fs(6)}
                    y={
                      chart.reference.value / max > 0.78
                        ? y(chart.reference.value) + fs(14)
                        : y(chart.reference.value) - fs(5)
                    }
                    textAnchor="end"
                    fontSize={fs(FONT.small)}
                    fill={palette.textMuted}
                    style={{ fontFamily: MONO_STACK }}
                  >
                    {chart.reference.label}
                  </text>
                </g>
              ) : null}

              {chart.series.map((series) => {
                const colour = tone(series.tone);
                const full = seriesPath(chart, series, index, incident.minutes);
                const reached = seriesPath(chart, series, index, head);
                return (
                  <g key={series.id}>
                    {series.fill ? (
                      <polygon
                        points={`${x(0)},${base} ${full} ${x(incident.minutes)},${base}`}
                        fill={withAlpha(colour, 0.16)}
                      />
                    ) : null}
                    {/* The whole window at reduced emphasis, so the shape of the
                        incident is on screen before the playhead reaches it. */}
                    <polyline
                      points={full}
                      fill="none"
                      stroke={colour}
                      strokeWidth={1.6}
                      strokeLinejoin="round"
                      opacity={0.3}
                    />
                    <polyline
                      points={reached}
                      fill="none"
                      stroke={colour}
                      strokeWidth={2.6}
                      strokeLinejoin="round"
                    />
                    <circle
                      cx={x(head)}
                      cy={y(valueAt(series.points, head))}
                      r={fs(4)}
                      fill={colour}
                    />
                  </g>
                );
              })}
            </g>
          );
        })}

        {/* ---- the playhead, across every chart ----
            It starts below the phase band, not at the top of it. The band is
            drawn first and the playhead after, so a line through the band was
            drawn over whichever phase label it was inside: "Trigger" lost the
            stem of its "r", "Amplification" lost its "l". The marker above the
            band and the line below it carry the position on their own. */}
        <line
          x1={x(head)}
          y1={L.phaseY + L.phaseH}
          x2={x(head)}
          y2={L.axisY - fs(14)}
          stroke={palette.accent}
          strokeWidth={1.6}
        />
        <polygon
          points={`${x(head) - fs(5)},${L.phaseY - fs(9)} ${x(head) + fs(5)},${L.phaseY - fs(9)} ${x(head)},${L.phaseY - fs(1)}`}
          fill={palette.accent}
        />

        {/* ---- the time axis, with a tick for every event ---- */}
        <line
          x1={L.plotLeft}
          y1={L.axisY - fs(14)}
          x2={L.plotRight}
          y2={L.axisY - fs(14)}
          stroke={palette.border}
          strokeWidth={1.3}
        />
        {incident.events.map((event) => (
          <line
            key={`tick-${event.at}`}
            x1={x(event.at)}
            y1={L.axisY - fs(20)}
            x2={x(event.at)}
            y2={L.axisY - fs(8)}
            stroke={head >= event.at ? palette.text : palette.textMuted}
            strokeWidth={event.at === current.at ? 2.4 : 1.2}
            opacity={head >= event.at ? 1 : 0.5}
          />
        ))}
        {[0, 6, 12, 18, 24]
          .filter((minute) => minute <= incident.minutes)
          .map((minute) => (
            <text
              key={`axis-${minute}`}
              x={x(minute)}
              y={L.axisY + fs(2)}
              textAnchor="middle"
              fontSize={fs(FONT.small)}
              fill={palette.textMuted}
              style={{ fontFamily: MONO_STACK }}
            >
              {`T+${minute}`}
            </text>
          ))}

        {/* ---- what is true at the playhead ---- */}
        <rect
          x={L.pad}
          y={L.readoutY}
          width={L.plotRight - L.pad}
          height={L.readoutH}
          rx={8}
          fill={withAlpha(palette.accent, 0.08)}
          stroke={withAlpha(palette.accent, 0.42)}
          strokeWidth={1.4}
        />
        <text
          x={L.pad + fs(14)}
          y={L.readoutY + fs(22)}
          fontSize={fs(FONT.sublabel)}
          fontWeight={700}
          fill={palette.accent}
          style={{ fontFamily: MONO_STACK }}
        >
          {`T+${String(current.at).padStart(2, '0')}  ${current.label}`}
        </text>
        <Caption
          x={L.pad + fs(14)}
          y={L.readoutY + fs(40)}
          lines={[...current.detail]}
          size={fs(FONT.sublabel)}
          anchor="start"
          color={palette.text}
          lineHeight={1.45}
        />

        {/* ---- the timeline as a list, which is how a postmortem reads ---- */}
        <Label
          x={L.listX}
          y={compact ? L.readoutY + L.readoutH + fs(24) : L.phaseY - fs(12)}
          size={fs(FONT.small)}
          color={palette.textMuted}
          anchor="start"
        >
          {'Timeline'}
        </Label>
        {incident.events.map((event, i) => {
          const rowH = compact ? 42 : 46;
          const listTop = compact ? L.readoutY + L.readoutH + 36 : L.phaseY;
          const rowY = listTop + i * rowH;
          const reached = head + 0.001 >= event.at;
          const selected = i === reachedIndex;
          const actorColour =
            event.by === 'alert'
              ? palette.danger
              : event.by === 'human'
                ? palette.accent
                : palette.textMuted;
          return (
            <g
              key={`row-${event.at}`}
              opacity={reached ? 1 : 0.42}
              onClick={presentation ? undefined : () => setPinned(event.at)}
              style={presentation ? undefined : { cursor: 'pointer' }}
            >
              <rect
                x={L.listX}
                y={rowY}
                width={L.listW}
                height={rowH - 6}
                rx={6}
                fill={selected ? withAlpha(palette.accent, 0.14) : 'transparent'}
                stroke={selected ? withAlpha(palette.accent, 0.5) : 'transparent'}
                strokeWidth={1.3}
              />
              <circle
                cx={L.listX + fs(13)}
                cy={rowY + fs(13)}
                r={fs(4)}
                fill={event.by === 'system' ? 'none' : actorColour}
                stroke={actorColour}
                strokeWidth={1.6}
              />
              <text
                x={L.listX + fs(26)}
                y={rowY + fs(17)}
                fontSize={fs(FONT.small)}
                fontWeight={700}
                fill={actorColour}
                style={{ fontFamily: MONO_STACK }}
              >
                {`T+${String(event.at).padStart(2, '0')}`}
              </text>
              {/* 28 characters at this size is the ceiling for this column. */}
              <text
                x={L.listX + fs(64)}
                y={rowY + fs(17)}
                fontSize={fs(FONT.sublabel)}
                fill={palette.text}
              >
                {event.label}
              </text>
              <text
                x={L.listX + fs(64)}
                y={rowY + fs(32)}
                fontSize={fs(FONT.small)}
                fill={palette.textMuted}
              >
                {event.by === 'alert'
                  ? 'alert fired'
                  : event.by === 'human'
                    ? 'someone acted'
                    : 'the system did this'}
              </text>
            </g>
          );
        })}
      </Stage>
    );
  };

  return (
    <WidgetFrame
      id="IncidentReplay"
      title={`Incident replay: ${incident.title}`}
      presentation={presentation}
      ratio={WIDE.width / WIDE.height}
      compactRatio={COMPACT.width / COMPACT.height}
      caption="Step through the timeline and watch the two lines in the top chart come apart and go back together. A hollow marker is something the system did, a filled one is a person, and a red one is an alert — the distance between the first system marker and the first alert is the time nobody knew."
      controls={
        <>
          <WidgetButton
            onClick={() => {
              setPinned(null);
              setChange((n) => n + 1);
            }}
            title="Replay the window from the first minute"
          >
            {'Replay'}
          </WidgetButton>
          <WidgetButton onClick={() => step(-1)} title="Move the playhead to the previous event">
            {'Previous event'}
          </WidgetButton>
          <WidgetButton onClick={() => step(1)} title="Move the playhead to the next event">
            {'Next event'}
          </WidgetButton>
          <WidgetButton
            active={pinned !== null}
            onClick={() => setPinned(incident.minutes)}
            title="Show the whole window"
          >
            {'Whole window'}
          </WidgetButton>
        </>
      }
    >
      {drawing}
    </WidgetFrame>
  );
}
