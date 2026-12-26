import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  Client,
  Database,
  FONT,
  Label,
  MONO_STACK,
  RETRIES_PER_REQUEST,
  RETRY_CAPACITY_RPS,
  RETRY_OUTAGE,
  RETRY_SPAN_SECONDS,
  Server,
  Stage,
  cohortProfile,
  heldEmphasis,
  interpolate,
  simulateRetries,
  usePalette,
  withAlpha,
  type RetryPolicy,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CONTENT, FPS, HEIGHT, WIDTH, stackTop } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Retries, Jitter, Timeouts, and Retry Storms';
export const durationInFrames = narrationDuration(cues);
export { cues };

const beat = (frame: number, at: number, rest = 0.45, duration = 16) =>
  heldEmphasis(frame, at * FPS, rest, duration);

function ReadoutBand({
  cost,
  note,
  tone,
  top = 516,
}: {
  cost: string;
  note: readonly string[];
  tone: string;
  top?: number;
}) {
  const palette = usePalette();
  return (
    <g>
      <rect
        x={CONTENT.left}
        y={top}
        width={CONTENT.right - CONTENT.left}
        height={84}
        rx={10}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      {/* 26 characters at this size is the ceiling before the note's column. */}
      <text
        x={CONTENT.left + 26}
        y={top + 52}
        fontSize={25}
        fontWeight={700}
        fill={tone}
        style={{ fontFamily: MONO_STACK }}
      >
        {cost}
      </text>
      <Caption
        x={CONTENT.right - 26}
        y={top + 32}
        lines={[...note]}
        size={18}
        anchor="end"
        color={palette.text}
        lineHeight={1.5}
      />
    </g>
  );
}

/* ------------------------------------------------------------------ scene 1 */

/**
 * Scene 1 — the storm itself, as one chart across four beats.
 *
 * Both curves are drawn whole at frame 0; the beats move a highlight along the
 * timeline rather than adding series, so the chart never assembles itself in
 * front of the viewer.
 */
function StormScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const AT = [0, 5.6, 11.6, 16.6] as const;
  const active = AT.reduce<number>((best, at, i) => (seconds >= at ? i : best), 0);

  const storm = simulateRetries('immediate');
  const plain = simulateRetries('none');

  const left = CONTENT.left + 86;
  const right = 836;
  const top = 128;
  const base = 452;
  const peak = RETRY_CAPACITY_RPS * 2.2;
  const tx = (at: number) => left + (at / RETRY_SPAN_SECONDS) * (right - left);
  const ty = (rps: number) => base - (rps / peak) * (base - top);

  const area = (points: { at: number; value: number }[]) =>
    [
      `${tx(0)},${base}`,
      ...points.map((p) => `${tx(p.at)},${ty(p.value)}`),
      `${tx(RETRY_SPAN_SECONDS)},${base}`,
    ].join(' ');

  const READOUT = [
    {
      cost: '1 000 / s, cap 2 000',
      note: [
        'Normal traffic, at half the capacity the dependency has.',
        'There is a whole spare service here, and it will not be enough.',
      ],
      tone: palette.textMuted,
    },
    {
      cost: 'down for 5 s',
      note: [
        'Five thousand requests fail, and every one of their callers',
        'starts its retry clock at the moment the answers stopped.',
      ],
      tone: palette.danger,
    },
    {
      cost: `\u00d7${storm.peakMultiple.toFixed(1)} healthy capacity`,
      note: [
        'Every clock expires together, so every retry arrives together.',
        'Backoff moves this spike. It does not flatten it.',
      ],
      tone: palette.danger,
    },
    {
      cost: `${storm.amplification.toFixed(2)} attempts / request`,
      note: [
        'A dependency that was briefly over capacity is now held there',
        'by the callers that were trying to get through it.',
      ],
      tone: palette.warn,
    },
  ] as const;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'What the dependency was asked for'}
      </Label>

      {/* The outage window, drawn behind everything from frame 0. */}
      <rect
        x={tx(RETRY_OUTAGE.from)}
        y={top}
        width={tx(RETRY_OUTAGE.to) - tx(RETRY_OUTAGE.from)}
        height={base - top}
        fill={withAlpha(palette.danger, active >= 1 ? 0.16 : 0.07)}
      />
      <Label
        x={(tx(RETRY_OUTAGE.from) + tx(RETRY_OUTAGE.to)) / 2}
        y={top + 16}
        size={16}
        weight={650}
        color={palette.danger}
        opacity={active >= 1 ? 1 : 0.45}
      >
        {'dependency down'}
      </Label>

      {/* Capacity, as a line the attempts can be read against. */}
      <line
        x1={left}
        y1={ty(RETRY_CAPACITY_RPS)}
        x2={right}
        y2={ty(RETRY_CAPACITY_RPS)}
        stroke={palette.ok}
        strokeWidth={1.8}
        strokeDasharray="7 5"
      />
      <Label
        x={right - 8}
        y={ty(RETRY_CAPACITY_RPS) - 14}
        size={16}
        weight={650}
        color={palette.ok}
        anchor="end"
      >
        {'healthy capacity'}
      </Label>

      <polygon
        points={area(plain.ticks.map((t) => ({ at: t.at, value: t.attempts })))}
        fill={withAlpha(palette.client, 0.3)}
        stroke={palette.client}
        strokeWidth={1.6}
      />
      <Label
        x={left + 10}
        y={ty(1_000) - 16}
        size={16}
        color={palette.client}
        anchor="start"
      >
        {'first tries'}
      </Label>

      <polygon
        points={area(storm.ticks.map((t) => ({ at: t.at, value: t.attempts })))}
        fill={withAlpha(palette.danger, active >= 2 ? 0.26 : 0.1)}
        stroke={palette.danger}
        strokeWidth={2.2}
        opacity={active >= 2 ? 1 : 0.45}
      />
      <Label
        x={tx(RETRY_OUTAGE.to) + 24}
        y={ty(peak * 0.9)}
        size={17}
        weight={650}
        color={palette.danger}
        anchor="start"
        opacity={active >= 2 ? 1 : 0.35}
      >
        {'first tries and retries'}
      </Label>

      {/* Three figures the chart is being read for, present from frame 0 and
          lit as each beat reaches them. */}
      {[
        {
          value: `\u00d7${storm.peakMultiple.toFixed(1)}`,
          label: 'peak, against healthy capacity',
          at: 2,
          tone: palette.danger,
        },
        {
          value: `${storm.amplification.toFixed(2)}`,
          label: 'attempts per original request',
          at: 3,
          tone: palette.warn,
        },
        {
          value: `${Math.round(storm.eventualSuccess * 100)}%`,
          label: 'of requests eventually served',
          at: 3,
          tone: palette.textMuted,
        },
      ].map((card, i) => (
        <g key={card.label} opacity={active >= card.at ? 1 : 0.42}>
          <rect
            x={892}
            y={140 + i * 112}
            width={CONTENT.right - 892}
            height={96}
            rx={10}
            fill={palette.surface}
            stroke={active >= card.at ? withAlpha(card.tone, 0.7) : palette.border}
            strokeWidth={1.4}
          />
          <text
            x={916}
            y={140 + i * 112 + 48}
            fontSize={34}
            fontWeight={700}
            fill={card.tone}
            style={{ fontFamily: MONO_STACK }}
          >
            {card.value}
          </text>
          {/* 32 characters is the ceiling on this line at 15px. */}
          <Caption
            x={916}
            y={140 + i * 112 + 76}
            lines={[card.label]}
            size={15}
            anchor="start"
            color={palette.textMuted}
          />
        </g>
      ))}

      <line x1={left} y1={base} x2={right} y2={base} stroke={palette.border} strokeWidth={1.4} />
      {[0, 5, 10, 15, 20, 25].map((at) => (
        <text
          key={at}
          x={tx(at)}
          y={base + 22}
          textAnchor="middle"
          fontSize={15}
          fill={palette.textMuted}
        >
          {`${at}s`}
        </text>
      ))}
      {[0, RETRY_CAPACITY_RPS, peak].map((rps) => (
        <text
          key={rps}
          x={left - 12}
          y={ty(rps) + 5}
          textAnchor="end"
          fontSize={15}
          fill={palette.textMuted}
          style={{ fontFamily: MONO_STACK }}
        >
          {rps === 0 ? '0' : `${Math.round(rps / 1_000)}k`}
        </text>
      ))}
      <Label x={left - 12} y={top - 14} size={15} color={palette.textMuted} anchor="end">
        {'requests / s'}
      </Label>

      <ReadoutBand {...READOUT[active]!} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2 */

/** A latency histogram, in milliseconds, with the percentiles that matter. */
const BUCKETS = [
  2, 7, 16, 31, 52, 74, 88, 92, 84, 70, 54, 40, 29, 21, 15, 11, 8, 6, 5, 4, 3, 3, 2, 2, 2, 1, 1, 1,
  1, 1,
];
const BUCKET_MS = 20;
const P50_MS = 150;
const P99_MS = 420;
const P999_MS = 540;

/** Scene 2 — reading a timeout off the distribution instead of guessing. */
function TimeoutScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const READ = 5.6;
  const WRONG = 11.6;
  const phase: 'shape' | 'read' | 'wrong' =
    seconds >= WRONG ? 'wrong' : seconds >= READ ? 'read' : 'shape';

  const left = CONTENT.left + 76;
  const right = CONTENT.right - 40;
  // The axis sits 20px above where the chart would otherwise end, so the tick
  // labels below it (baseline base + 22) clear the top border of the "100 ms"
  // candidate chip at y = 410 instead of being struck through by it.
  const base = 370;
  const top = 128;
  const maxMs = BUCKETS.length * BUCKET_MS;
  const mx = (ms: number) => left + (ms / maxMs) * (right - left);
  const tallest = Math.max(...BUCKETS);

  const MARKS = [
    { ms: P50_MS, label: 'p50', colour: palette.textMuted },
    { ms: P99_MS, label: 'p99', colour: palette.accent },
    { ms: P999_MS, label: 'p99.9', colour: palette.warn },
  ] as const;

  const CANDIDATES = [
    {
      ms: 100,
      label: '100 ms',
      verdict: 'cuts off most healthy calls, then retries every one of them',
      tone: palette.danger,
    },
    {
      ms: 500,
      label: '500 ms',
      verdict: 'just past the p99: slow calls fail, healthy ones do not',
      tone: palette.ok,
    },
    {
      ms: 3_000,
      label: '3 s',
      verdict: 'a round number, seven times the p99, and a parked thread',
      tone: palette.danger,
    },
  ] as const;

  const READOUT: Record<typeof phase, { cost: string; note: string[]; tone: string }> = {
    shape: {
      cost: 'p50 150 ms',
      note: [
        'A long tail, which is what every real latency distribution has.',
        'The mean is not in this picture anywhere useful.',
      ],
      tone: palette.textMuted,
    },
    read: {
      cost: 'p99 420 ms',
      note: [
        'A timeout is a claim about the tail, so read it off the tail.',
        'A little above the p99, or the p99.9 if threads are cheap.',
      ],
      tone: palette.accent,
    },
    wrong: {
      cost: '100 ms, or 3 s',
      note: [
        'One turns healthy calls into failures and then retries them.',
        'The other is the parked thread pool from the last lesson.',
      ],
      tone: palette.danger,
    },
  };

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'Where the timeout comes from'}
      </Label>

      {BUCKETS.map((count, i) => {
        const h = (count / tallest) * (base - top);
        const inTail = i * BUCKET_MS >= P99_MS;
        return (
          <rect
            key={i}
            x={mx(i * BUCKET_MS)}
            y={base - h}
            width={(right - left) / BUCKETS.length - 2}
            height={h}
            rx={2}
            fill={withAlpha(inTail && phase !== 'shape' ? palette.accent : palette.client, 0.62)}
          />
        );
      })}
      <line x1={left} y1={base} x2={right} y2={base} stroke={palette.border} strokeWidth={1.4} />
      {[0, 200, 400, 600].map((ms) => (
        <text
          key={ms}
          x={mx(ms)}
          y={base + 22}
          textAnchor="middle"
          fontSize={15}
          fill={palette.textMuted}
        >
          {`${ms} ms`}
        </text>
      ))}
      <Label x={left} y={top - 14} size={16} color={palette.textMuted} anchor="start">
        {'calls, by how long they took'}
      </Label>

      {MARKS.map((mark) => (
        <g key={mark.label} opacity={phase === 'shape' && mark.label !== 'p50' ? 0.4 : 1}>
          <line
            x1={mx(mark.ms)}
            y1={top - 4}
            x2={mx(mark.ms)}
            y2={base}
            stroke={mark.colour}
            strokeWidth={2}
          />
          <Label x={mx(mark.ms)} y={top - 20} size={16} weight={700} color={mark.colour}>
            {mark.label}
          </Label>
        </g>
      ))}

      {/* The three candidate timeouts, present from frame 0 as a marked row. */}
      {CANDIDATES.map((candidate, i) => {
        const y = 424 + i * 32;
        const lit = phase === 'wrong' ? 1 : 0.5;
        return (
          <g key={candidate.label} opacity={lit}>
            <rect
              x={CONTENT.left}
              y={y - 14}
              width={120}
              height={26}
              rx={5}
              fill={withAlpha(candidate.tone, 0.16)}
              stroke={candidate.tone}
              strokeWidth={1.3}
            />
            <text
              x={CONTENT.left + 60}
              y={y + 5}
              textAnchor="middle"
              fontSize={17}
              fontWeight={700}
              fill={candidate.tone}
              style={{ fontFamily: MONO_STACK }}
            >
              {candidate.label}
            </text>
            {/* 62 characters is the ceiling on this line at 18px. */}
            <Caption
              x={CONTENT.left + 140}
              y={y + 6}
              lines={[candidate.verdict]}
              size={18}
              anchor="start"
              color={palette.text}
            />
          </g>
        );
      })}

      <ReadoutBand {...READOUT[phase]} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3 */

/** Scene 3 — where one cohort's retries land, under three policies. */
function JitterScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const AT = [0, 5.6, 11.6, 17.6] as const;
  const active = AT.reduce<number>((best, at, i) => (seconds >= at ? i : best), 0);

  const POLICIES = [
    { id: 'immediate' as RetryPolicy, label: 'No backoff', note: 'all three, almost at once' },
    { id: 'backoff' as RetryPolicy, label: 'Exponential backoff', note: 'three spikes, as tall' },
    { id: 'jitter' as RetryPolicy, label: 'Backoff with full jitter', note: 'the same retries, spread' },
  ];

  // 34 characters is the ceiling on the note line at 16px in this column.
  const rowH = 106;
  const top = stackTop(3, rowH, 22) - 14;
  const left = CONTENT.left + 290;
  const right = CONTENT.right - 20;

  const profiles = POLICIES.map((p) => cohortProfile(p.id));
  const tallest = Math.max(...profiles.flat(), 0.01);

  const READOUT = [
    {
      cost: '1 000 callers',
      note: [
        'One cohort, all of which failed at the same instant.',
        'Where its retries land is the whole question.',
      ],
      tone: palette.textMuted,
    },
    {
      cost: 'all at once',
      note: [
        'No backoff: the cohort hits again before anything has changed.',
        'The dependency is handed its own failure, three more times.',
      ],
      tone: palette.danger,
    },
    {
      cost: 'moved, not flattened',
      note: [
        'Backoff spaces one client\u2019s attempts, so the quiet gaps are real.',
        'But every client waits the same 200 ms, so the spike is the spike.',
      ],
      tone: palette.warn,
    },
    {
      cost: 'spread across it',
      note: [
        'Full jitter: wait a random time inside the interval, not all of it.',
        'The enemy was the coincidence, and the coincidence is gone.',
      ],
      tone: palette.ok,
    },
  ] as const;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'Where one cohort\u2019s retries land'}
      </Label>

      {POLICIES.map((policy, i) => {
        const profile = profiles[i] ?? [];
        const y = top + i * (rowH + 22);
        const lit = active === 0 ? 0.66 : active - 1 === i ? 1 : 0.42;
        const tone = i === 0 ? palette.danger : i === 1 ? palette.warn : palette.ok;
        const barW = (right - left) / profile.length;
        return (
          <g key={policy.label} opacity={lit}>
            <Label
              x={left - 18}
              y={y + 26}
              size={20}
              weight={650}
              color={tone}
              anchor="end"
            >
              {policy.label}
            </Label>
            <Label
              x={left - 18}
              y={y + 52}
              size={16}
              color={palette.textMuted}
              anchor="end"
            >
              {policy.note}
            </Label>
            <line
              x1={left}
              y1={y + rowH - 12}
              x2={right}
              y2={y + rowH - 12}
              stroke={palette.border}
              strokeWidth={1.3}
            />
            {profile.map((mass, t) => (
              <rect
                key={t}
                x={left + t * barW}
                y={y + rowH - 12 - (mass / tallest) * (rowH - 24)}
                width={Math.max(1.4, barW - 0.6)}
                height={Math.max(0.6, (mass / tallest) * (rowH - 24))}
                fill={tone}
              />
            ))}
          </g>
        );
      })}

      {[0, 2, 4, 6, 8].map((at) => (
        <text
          key={at}
          x={left + (at / 9) * (right - left)}
          y={top + 2 * (rowH + 22) + rowH + 10}
          textAnchor="middle"
          fontSize={15}
          fill={palette.textMuted}
        >
          {`${at}s`}
        </text>
      ))}

      <ReadoutBand {...READOUT[active]!} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4 */

/** Scene 4 — the ceiling on amplification that backoff and jitter do not give. */
function BudgetScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const CAP = 5.6;
  const OUTAGE = 11.6;
  const phase: 'amplify' | 'cap' | 'outage' =
    seconds >= OUTAGE ? 'outage' : seconds >= CAP ? 'cap' : 'amplify';

  const POLICIES: { id: RetryPolicy; label: string }[] = [
    { id: 'none', label: 'No retries' },
    { id: 'backoff', label: 'Backoff' },
    { id: 'jitter', label: 'Backoff + jitter' },
    { id: 'budget', label: 'Budget, 10%' },
  ];
  const results = POLICIES.map((p) => simulateRetries(p.id));
  const worst = 1 + RETRIES_PER_REQUEST;

  const left = CONTENT.left + 232;
  const right = CONTENT.right - 180;
  const rowH = 70;
  const top = stackTop(4, rowH, 16) - 8;
  const bx = (value: number) => left + ((value - 1) / (worst - 1)) * (right - left);

  const READOUT: Record<typeof phase, { cost: string; note: string[]; tone: string }> = {
    amplify: {
      cost: `worst case \u00d7${worst}`,
      note: [
        'Three retries per request is four times the load,',
        'and the worst case arrives exactly when you can least take it.',
      ],
      tone: palette.danger,
    },
    cap: {
      cost: 'retries \u2264 10% of ok',
      note: [
        'The client counts its own recent successes and spends from that.',
        'In normal operation the budget never binds at all.',
      ],
      tone: palette.accent,
    },
    outage: {
      cost: `${results[3]!.eventualSuccess >= results[2]!.eventualSuccess ? '' : '\u2212'}${Math.abs(
        Math.round((results[2]!.eventualSuccess - results[3]!.eventualSuccess) * 100),
      )} points of success`,
      note: [
        'The budget gives up requests that a retry would have recovered.',
        'What it buys is never being the reason the outage continued.',
      ],
      tone: palette.warn,
    },
  };

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'A ceiling, not just a shape'}
      </Label>

      {POLICIES.map((policy, i) => {
        const result = results[i]!;
        const y = top + i * (rowH + 16);
        const lit = phase === 'amplify' ? 0.72 : policy.id === 'budget' ? 1 : 0.5;
        const tone =
          policy.id === 'budget'
            ? palette.accent
            : policy.id === 'none'
              ? palette.textMuted
              : palette.danger;
        return (
          <g key={policy.id} opacity={lit}>
            <Label x={left - 20} y={y + 30} size={20} weight={650} color={palette.text} anchor="end">
              {policy.label}
            </Label>
            <rect
              x={left}
              y={y + 10}
              width={right - left}
              height={40}
              rx={5}
              fill="none"
              stroke={palette.border}
              strokeWidth={1.3}
              strokeDasharray="5 4"
            />
            <rect
              x={left}
              y={y + 10}
              width={Math.max(3, bx(result.amplification) - left)}
              height={40}
              rx={5}
              fill={withAlpha(tone, 0.72)}
              stroke={tone}
              strokeWidth={1.3}
            />
            <text
              x={right + 16}
              y={y + 37}
              fontSize={19}
              fontWeight={700}
              fill={tone}
              style={{ fontFamily: MONO_STACK }}
            >
              {`\u00d7${result.amplification.toFixed(2)}`}
            </text>
            <text
              x={right + 96}
              y={y + 37}
              fontSize={17}
              fill={palette.textMuted}
              style={{ fontFamily: MONO_STACK }}
            >
              {`${Math.round(result.eventualSuccess * 100)}% ok`}
            </text>
          </g>
        );
      })}

      <line
        x1={bx(worst)}
        y1={top}
        x2={bx(worst)}
        y2={top + 4 * (rowH + 16) - 24}
        stroke={palette.danger}
        strokeWidth={1.8}
      />
      <Label
        x={bx(worst)}
        y={top + 4 * (rowH + 16) - 6}
        size={16}
        weight={650}
        color={palette.danger}
      >
        {`worst case: \u00d7${worst}`}
      </Label>
      <Label x={left} y={top + 4 * (rowH + 16) - 6} size={16} color={palette.textMuted} anchor="start">
        {'\u00d71: every request tried once'}
      </Label>

      <ReadoutBand {...READOUT[phase]} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5 */

const HOPS = [
  { label: 'gateway', spent: 0 },
  { label: 'orders', spent: 0.4 },
  { label: 'inventory', spent: 0.6 },
  { label: 'database', spent: 0.9 },
] as const;

/** Scene 5 — fixed timeouts down a chain, against a deadline that shrinks. */
function DeadlineScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const WASTE = 5.6;
  const FIX = 11.6;
  const phase: 'fixed' | 'waste' | 'deadline' =
    seconds >= FIX ? 'deadline' : seconds >= WASTE ? 'waste' : 'fixed';

  const budget = 3;
  // The axis runs to 4 s so that a hop which started late and still waits its
  // own 3 s can be drawn overshooting the caller's deadline, which is the point.
  const axisMax = 4;
  const left = CONTENT.left + 190;
  const right = CONTENT.right - 110;
  const rowH = 82;
  const top = stackTop(4, rowH, 18) - 16;
  const bw = (s: number) => (s / axisMax) * (right - left);

  const READOUT: Record<typeof phase, { cost: string; note: string[]; tone: string }> = {
    fixed: {
      cost: 'every hop: 3 s',
      note: [
        'Four services, one number, copied down the chain.',
        'This is what a system has when nobody decided otherwise.',
      ],
      tone: palette.textMuted,
    },
    waste: {
      cost: 'gateway gone at 3 s',
      note: [
        'Everything below it is still working on a request',
        'that nobody is waiting for \u2014 and orders may now retry it.',
      ],
      tone: palette.danger,
    },
    deadline: {
      cost: 'deadline, not duration',
      note: [
        'Pass the time you will stop waiting; each hop subtracts what it spent.',
        'A service with 80 ms left can decline a query that takes 300.',
      ],
      tone: palette.ok,
    },
  };

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'Three seconds, all the way down'}
      </Label>

      {HOPS.map((hop, i) => {
        const y = top + i * (rowH + 18);
        const remaining = budget - hop.spent;
        const shown = phase === 'deadline' ? remaining : budget;
        const tone =
          phase === 'deadline'
            ? palette.ok
            : phase === 'waste' && i > 0
              ? palette.danger
              : palette.route;
        return (
          <g key={hop.label}>
            <Label x={left - 24} y={y + 36} size={21} weight={650} color={palette.text} anchor="end">
              {hop.label}
            </Label>
            {/* Time already spent by the hops above this one. */}
            <rect
              x={left}
              y={y + 14}
              width={bw(hop.spent)}
              height={42}
              rx={4}
              fill={withAlpha(palette.textMuted, 0.22)}
            />
            <rect
              x={left + bw(hop.spent)}
              y={y + 14}
              width={bw(shown)}
              height={42}
              rx={4}
              fill={withAlpha(tone, 0.6)}
              stroke={tone}
              strokeWidth={1.4}
            />
            {/* The part of this hop's timeout that outlives its caller. */}
            {phase !== 'deadline' && hop.spent > 0 ? (
              <rect
                x={left + bw(budget)}
                y={y + 14}
                width={bw(hop.spent)}
                height={42}
                rx={4}
                fill={withAlpha(palette.danger, phase === 'waste' ? 0.5 : 0.2)}
                stroke={palette.danger}
                strokeWidth={1.4}
              />
            ) : null}
            <text
              x={right + 16}
              y={y + 42}
              fontSize={19}
              fontWeight={700}
              fill={tone}
              style={{ fontFamily: MONO_STACK }}
            >
              {`${shown.toFixed(1)} s`}
            </text>
            {i < HOPS.length - 1 ? (
              <Arrow
                from={{ x: left - 110, y: y + 36 }}
                to={{ x: left - 110, y: y + rowH + 10 }}
                color={palette.border}
                width={1.6}
              />
            ) : null}
          </g>
        );
      })}

      {/* The gateway's own deadline: everything to the right of it is work
          nobody can receive. Drawn from frame 0 so the point has a place. */}
      <line
        x1={left + bw(budget)}
        y1={top}
        x2={left + bw(budget)}
        y2={top + 4 * (rowH + 18) - 16}
        stroke={palette.danger}
        strokeWidth={2}
        opacity={phase === 'fixed' ? 0.35 : 1}
      />
      <Label
        x={left + bw(budget)}
        y={top - 16}
        size={17}
        weight={700}
        color={palette.danger}
        opacity={phase === 'fixed' ? 0.5 : 1}
      >
        {'the caller has gone'}
      </Label>
      {phase === 'waste' ? (
        <Label
          x={CONTENT.centreX}
          y={top + 4 * (rowH + 18) + 4}
          size={19}
          weight={650}
          color={palette.danger}
          opacity={beat(frame, WASTE, 0.3, 14)}
        >
          {'three services, still working on an answer that cannot be delivered'}
        </Label>
      ) : null}

      <ReadoutBand {...READOUT[phase]} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 6 */

function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={248} size={FONT.heading} color={palette.accent}>
        {'A retry is a bet'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={312}
        lines={['Place it late, place it spread out,', 'and know when to stop placing it.']}
        size={38}
        color={palette.text}
        lineHeight={1.4}
      />
      <rect
        x={CONTENT.centreX - 38}
        y={438}
        width={76}
        height={3}
        rx={2}
        fill={palette.accent}
        opacity={beat(frame, 0.5, 0.3, 14)}
      />
    </Stage>
  );
}

export default function RetriesAndTimeouts() {
  void Client;
  void Server;
  void Database;
  void interpolate;

  return (
    <LessonVideo title={title} eyebrow="Reliability and Operations" cues={cues}>
      <Scene from={2.4} durationInSeconds={22} name="storm">
        <StormScene />
      </Scene>

      <Scene from={24.4} durationInSeconds={18} name="timeout">
        <TimeoutScene />
      </Scene>

      <Scene from={42.4} durationInSeconds={24} name="jitter">
        <JitterScene />
      </Scene>

      <Scene from={66.4} durationInSeconds={16} name="budget">
        <BudgetScene />
      </Scene>

      <Scene from={82.4} durationInSeconds={20} name="deadlines">
        <DeadlineScene />
      </Scene>

      <Scene from={102.4} durationInSeconds={8.2} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
