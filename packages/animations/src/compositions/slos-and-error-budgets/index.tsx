import { useCurrentFrame } from 'remotion';
import {
  Caption,
  FONT,
  Label,
  MONO_STACK,
  Stage,
  heldEmphasis,
  interpolate,
  usePalette,
  withAlpha,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CONTENT, FPS, HEIGHT, WIDTH, stackTop } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'SLOs and Error Budgets';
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

const LAYERS = [
  {
    short: 'SLI',
    name: 'Indicator',
    what: 'A measurement you can compute',
    example: 'of all checkout requests, the fraction\nthat returned complete, under 2 s',
    owner: 'nobody promises it \u2014 it is just true',
    value: '99.93%',
  },
  {
    short: 'SLO',
    name: 'Objective',
    what: 'A target for it, chosen by you',
    example: '99.9% of checkout requests,\nover a rolling 30 days',
    owner: 'a promise to yourselves',
    value: '99.9%',
  },
  {
    short: 'SLA',
    name: 'Agreement',
    what: 'A contract, with a refund attached',
    example: '99.5%, or 10% of the month\u2019s fee\nback as service credit',
    owner: 'this one has lawyers',
    value: '99.5%',
  },
];

/**
 * Scene 1 — the three layers, as a complete set from frame 0.
 *
 * The ordering is the point — the agreement must be the loosest number — so all
 * three are present and on one scale throughout, and the beats only move which
 * is lit.
 */
function ThreeLayersScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const AT = [12.0, 17.6, 23.6] as const;
  const active = AT.reduce<number>((best, at, i) => (seconds >= at ? i : best), -1);

  const rowH = 110;
  const top = stackTop(3, rowH, 18) - 36;
  const tone = (i: number) => (i === 0 ? palette.route : i === 1 ? palette.ok : palette.warn);

  const READOUT =
    active < 0
      ? {
          cost: '41 of 43 minutes',
          note: [
            'Spent by the eleventh, and nobody has complained.',
            'Three different questions are being argued as one.',
          ],
          tone: palette.danger,
        }
      : {
          cost: LAYERS[active]!.value,
          note: [LAYERS[active]!.what + '.', LAYERS[active]!.owner + '.'],
          tone: tone(active),
        };

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'Three acronyms, one of which has lawyers'}
      </Label>

      {LAYERS.map((layer, i) => {
        const y = top + i * (rowH + 18);
        const lit = active < 0 ? 0.66 : active === i ? 1 : 0.42;
        return (
          <g key={layer.short} opacity={lit}>
            <rect
              x={CONTENT.left}
              y={y}
              width={CONTENT.right - CONTENT.left}
              height={rowH}
              rx={10}
              fill={withAlpha(tone(i), 0.08)}
              stroke={active === i ? tone(i) : palette.border}
              strokeWidth={active === i ? 2.2 : 1.3}
            />
            <text
              x={CONTENT.left + 26}
              y={y + 52}
              fontSize={38}
              fontWeight={700}
              fill={tone(i)}
              style={{ fontFamily: MONO_STACK }}
            >
              {layer.short}
            </text>
            <Label
              x={CONTENT.left + 26}
              y={y + 84}
              size={19}
              weight={650}
              color={palette.text}
              anchor="start"
            >
              {layer.name}
            </Label>
            {/* 44 characters is the ceiling on these lines at 19px. */}
            <Caption
              x={CONTENT.left + 190}
              y={y + 42}
              lines={layer.example.split('\n')}
              size={19}
              anchor="start"
              color={palette.text}
              lineHeight={1.5}
            />
            <text
              x={CONTENT.right - 30}
              y={y + 52}
              textAnchor="end"
              fontSize={34}
              fontWeight={700}
              fill={tone(i)}
              style={{ fontFamily: MONO_STACK }}
            >
              {layer.value}
            </text>
            <Label
              x={CONTENT.right - 30}
              y={y + 82}
              size={16}
              color={palette.textMuted}
              anchor="end"
            >
              {layer.owner}
            </Label>
          </g>
        );
      })}

      <Label
        x={CONTENT.centreX}
        y={top + 3 * (rowH + 18) + 2}
        size={19}
        weight={650}
        color={palette.warn}
        opacity={active >= 2 ? 1 : 0.5}
      >
        {'If the objective and the agreement are the same number, you and your customer find out together'}
      </Label>

      <ReadoutBand {...READOUT} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2 */

const CANDIDATES = [
  { metric: 'CPU under 80%', verdict: 'No user has ever noticed a CPU.', good: false },
  { metric: 'instances healthy', verdict: 'Every instance was healthy, serving nothing.', good: false },
  { metric: 'mean latency', verdict: 'A 100 ms mean hides 2% of users at 4 s.', good: false },
  { metric: 'HTTP 200 rate', verdict: 'A 200 with an empty body is still a failure.', good: false },
  {
    metric: 'complete checkouts under 2 s',
    verdict: 'Measured at the edge, in events a user cared about.',
    good: true,
  },
];

/** Scene 2 — four indicators that measure the server, and one that does not. */
function IndicatorScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const WRONG = 5.6;
  const RIGHT = 11.6;
  const phase: 'all' | 'wrong' | 'right' =
    seconds >= RIGHT ? 'right' : seconds >= WRONG ? 'wrong' : 'all';

  const rowH = 70;
  const top = stackTop(5, rowH, 12) - 24;

  const READOUT: Record<typeof phase, { cost: string; note: string[]; tone: string }> = {
    all: {
      cost: 'five candidates',
      note: [
        'Every one of these is already on somebody\u2019s dashboard.',
        'Only one of them is a statement about a user.',
      ],
      tone: palette.textMuted,
    },
    wrong: {
      cost: 'server, not service',
      note: [
        'Each measures something true about a machine',
        'that can be entirely true while nothing is being served.',
      ],
      tone: palette.danger,
    },
    right: {
      cost: 'events users cared about',
      note: [
        'A proportion over a threshold, measured near the user.',
        'Not an average, and not inside the thing that may be broken.',
      ],
      tone: palette.ok,
    },
  };

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'What a user would recognise'}
      </Label>

      {CANDIDATES.map((candidate, i) => {
        const y = top + i * (rowH + 12);
        const lit =
          phase === 'all' ? 0.72 : candidate.good === (phase === 'right') ? 1 : 0.38;
        const tone = candidate.good ? palette.ok : palette.danger;
        return (
          <g key={candidate.metric} opacity={lit}>
            <rect
              x={CONTENT.left}
              y={y}
              width={CONTENT.right - CONTENT.left}
              height={rowH}
              rx={9}
              fill={withAlpha(tone, 0.07)}
              stroke={
                phase !== 'all' && candidate.good === (phase === 'right') ? tone : palette.border
              }
              strokeWidth={phase !== 'all' && candidate.good === (phase === 'right') ? 2 : 1.3}
            />
            {/* A tick or a cross, drawn rather than typed. */}
            <g opacity={phase === 'all' ? 0.45 : 1}>
              {candidate.good ? (
                <polyline
                  points={`${CONTENT.left + 28},${y + 36} ${CONTENT.left + 38},${y + 46} ${CONTENT.left + 58},${y + 22}`}
                  fill="none"
                  stroke={tone}
                  strokeWidth={3.4}
                  strokeLinecap="round"
                />
              ) : (
                <g stroke={tone} strokeWidth={3.2} strokeLinecap="round">
                  <line
                    x1={CONTENT.left + 30}
                    y1={y + 24}
                    x2={CONTENT.left + 52}
                    y2={y + 46}
                  />
                  <line
                    x1={CONTENT.left + 52}
                    y1={y + 24}
                    x2={CONTENT.left + 30}
                    y2={y + 46}
                  />
                </g>
              )}
            </g>
            <text
              x={CONTENT.left + 86}
              y={y + 42}
              fontSize={23}
              fontWeight={650}
              fill={palette.text}
              style={{ fontFamily: MONO_STACK }}
            >
              {candidate.metric}
            </text>
            {/* 52 characters is the ceiling on this line at 19px. */}
            <Caption
              x={CONTENT.right - 30}
              y={y + 42}
              lines={[candidate.verdict]}
              size={19}
              anchor="end"
              color={candidate.good ? palette.ok : palette.textMuted}
            />
          </g>
        );
      })}

      <ReadoutBand {...READOUT[phase]} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3 */

const MINUTES = 43.2;

/** Scene 3 — the same number, as a line and then as a quantity. */
function BudgetScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const SPEND = 5.6;
  const NINES = 18.0;
  const phase: 'same' | 'spend' | 'nines' =
    seconds >= NINES ? 'nines' : seconds >= SPEND ? 'spend' : 'same';

  const left = CONTENT.left + 40;
  const right = CONTENT.right - 40;
  const barY = 166;
  const spent = 41;

  const NINE_COST = [
    { target: '99%', minutes: '7 h 12 m', cost: 'one region, business-hours on call' },
    { target: '99.9%', minutes: '43 m', cost: 'redundancy in a region, a real rota' },
    { target: '99.99%', minutes: '4 m 19 s', cost: 'a second region, automated failover' },
    { target: '99.999%', minutes: '26 s', cost: 'a second vendor, and a slower release' },
  ];

  const READOUT: Record<typeof phase, { cost: string; note: string[]; tone: string }> = {
    same: {
      cost: '0.1% of 30 days',
      note: [
        'Forty-three minutes, which the availability arithmetic already gave you.',
        'Nothing new has been measured. Only the sentence has changed.',
      ],
      tone: palette.textMuted,
    },
    spend: {
      cost: '2 minutes left',
      note: [
        'A budget invites a question a target does not:',
        'what is the best use of the forty-three minutes?',
      ],
      tone: palette.warn,
    },
    nines: {
      cost: 'about \u00d710 per nine',
      note: [
        'And users cannot tell the top two apart, because their own',
        'network is less reliable than either of them.',
      ],
      tone: palette.accent,
    },
  };

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'A quantity, not a line'}
      </Label>

      {/* The month's allowance, drawn whole at frame 0 and then spent. */}
      <text
        x={CONTENT.centreX}
        y={118}
        textAnchor="middle"
        fontSize={25}
        fontWeight={700}
        fill={palette.accent}
        style={{ fontFamily: MONO_STACK }}
      >
        {'0.1% \u00d7 30 days = 43 min 12 s'}
      </text>
      <Label x={left} y={barY - 14} size={19} weight={650} color={palette.text} anchor="start">
        {'the month\u2019s error budget, one slot a day'}
      </Label>
      <rect
        x={left}
        y={barY}
        width={right - left}
        height={56}
        rx={8}
        fill={withAlpha(palette.ok, 0.14)}
        stroke={palette.ok}
        strokeWidth={1.6}
      />
      <rect
        x={left}
        y={barY}
        width={
          ((right - left) * (phase === 'same' ? 0 : spent)) / MINUTES
        }
        height={56}
        rx={8}
        fill={withAlpha(palette.danger, 0.6)}
        stroke={palette.danger}
        strokeWidth={1.6}
      />
      {Array.from({ length: 30 }, (_, d) => (
        <line
          key={d}
          x1={left + ((right - left) * (d + 1)) / 30}
          y1={barY}
          x2={left + ((right - left) * (d + 1)) / 30}
          y2={barY + 56}
          stroke={palette.bg}
          strokeWidth={1}
          strokeOpacity={0.5}
        />
      ))}
      <Label
        x={left + 18}
        y={barY + 34}
        size={20}
        weight={700}
        color={palette.bg}
        anchor="start"
        opacity={phase === 'same' ? 0 : 1}
      >
        {'41 minutes spent'}
      </Label>
      <Label
        x={right}
        y={barY + 74}
        size={19}
        weight={650}
        color={phase === 'same' ? palette.textMuted : palette.ok}
        anchor="end"
      >
        {phase === 'same' ? 'nothing spent yet' : '2 minutes left, on the 11th'}
      </Label>

      {/* What the budget is for, held at reduced emphasis until its beat. */}
      <g opacity={phase === 'spend' ? 1 : 0.46}>
        <Label x={left} y={barY + 92} size={19} weight={650} color={palette.text} anchor="start">
          {'Things worth spending it on'}
        </Label>
        {['a risky migration', 'a dependency upgrade', 'a load test in production'].map(
          (item, i) => (
            <g key={item}>
              <rect
                x={left + i * 296}
                y={barY + 104}
                width={274}
                height={44}
                rx={8}
                fill={withAlpha(palette.accent, 0.12)}
                stroke={palette.accent}
                strokeWidth={1.3}
              />
              <Label
                x={left + i * 296 + 137}
                y={barY + 126}
                size={18}
                color={palette.accent}
              >
                {item}
              </Label>
            </g>
          ),
        )}
        <Label x={left} y={barY + 176} size={18} color={palette.textMuted} anchor="start">
          {'an unspent budget is reliability you bought and did not use'}
        </Label>
      </g>

      {/* The cost of the next nine, present from frame 0. */}
      <g opacity={phase === 'nines' ? 1 : 0.46}>
        {NINE_COST.map((row, i) => {
          const y = barY + 216 + i * 32;
          return (
            <g key={row.target}>
              <text
                x={left}
                y={y}
                fontSize={19}
                fontWeight={700}
                fill={i === 1 ? palette.ok : palette.textMuted}
                style={{ fontFamily: MONO_STACK }}
              >
                {row.target}
              </text>
              <text
                x={left + 210}
                y={y}
                textAnchor="end"
                fontSize={19}
                fill={i === 1 ? palette.ok : palette.textMuted}
                style={{ fontFamily: MONO_STACK }}
              >
                {row.minutes}
              </text>
              {/* 46 characters is the ceiling on this line at 18px. */}
              <Caption
                x={left + 246}
                y={y}
                lines={[row.cost]}
                size={18}
                anchor="start"
                color={palette.textMuted}
              />
            </g>
          );
        })}
      </g>

      {/* The reason there is a right answer at all, rather than "more". */}
      <g opacity={phase === 'nines' ? 1 : 0.46}>
        <rect
          x={760}
          y={barY + 190}
          width={CONTENT.right - 760}
          height={128}
          rx={10}
          fill={withAlpha(palette.accent, 0.08)}
          stroke={phase === 'nines' ? palette.accent : palette.border}
          strokeWidth={1.4}
        />
        {/* 40 characters is the ceiling on these lines at 19px. */}
        <Caption
          x={784}
          y={barY + 222}
          lines={[
            'The right target is the one where',
            'another nine costs more than the',
            'unreliability it removes \u2014 which is',
            'a business decision, with an owner.',
          ]}
          size={19}
          anchor="start"
          color={palette.text}
          lineHeight={1.5}
        />
      </g>

      <ReadoutBand {...READOUT[phase]} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4 */

/** Scene 4 — burn rate, and the two windows that read it. */
function BurnRateScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const AT = [0, 5.6, 11.6, 18.0] as const;
  const active = AT.reduce<number>((best, at, i) => (seconds >= at ? i : best), 0);

  const left = CONTENT.left + 72;
  const right = CONTENT.right - 170;
  const top = 128;
  const base = 356;
  const days = 30;
  const dx = (d: number) => left + (d / days) * (right - left);
  const by = (fraction: number) => base - fraction * (base - top);

  // Three ways to spend a month's budget, all drawn from frame 0.
  const onTarget = Array.from({ length: days + 1 }, (_, d) => ({ d, used: d / days }));
  const spike = Array.from({ length: days + 1 }, (_, d) => ({
    d,
    used: Math.min(1, d < 8 ? d * 0.012 : 0.096 + (d - 8) * 0.46),
  }));
  const leak = Array.from({ length: days + 1 }, (_, d) => ({ d, used: Math.min(1, d * 0.049) }));

  const line = (points: { d: number; used: number }[]) =>
    points.map((p) => `${dx(p.d)},${by(p.used)}`).join(' ');

  const READOUT = [
    {
      cost: 'burn rate 1',
      note: [
        'Spending exactly fast enough to use the budget and no more.',
        'This is the line every other line is read against.',
      ],
      tone: palette.textMuted,
    },
    {
      cost: 'burn rate 14.4',
      note: [
        'The whole thirty-day budget in about two days.',
        'Over one hour that is 2% of the budget, and it should page.',
      ],
      tone: palette.danger,
    },
    {
      cost: 'burn rate 1.5',
      note: [
        'Never sharp enough to trip the fast alert, and it still',
        'costs the month. A slow window is what catches it.',
      ],
      tone: palette.warn,
    },
    {
      cost: 'proportional alerts',
      note: [
        'The same rule says 0.5% is an emergency on a tight objective',
        'and routine on a loose one, because both are said in budgets.',
      ],
      tone: palette.accent,
    },
  ] as const;

  // Each curve is labelled on itself, at a day where the three are far apart;
  // labelling them all at day 30 puts two of them on the same pixel. `labelDx`
  // and `anchor` are per series because the leak climbs through its own anchor
  // from lower left to upper right: its label hangs up and to the LEFT, where
  // its own stroke stays below the text. To the right the line ran straight
  // through 'a slow', in the same amber, and struck the word out.
  const SERIES = [
    {
      points: onTarget,
      tone: palette.textMuted,
      label: 'on target',
      at: 0,
      labelDay: 25,
      labelDx: 10,
      dy: 24,
      anchor: 'start',
    },
    {
      points: spike,
      tone: palette.danger,
      label: 'a sharp outage',
      at: 1,
      labelDay: 11,
      labelDx: 10,
      dy: -14,
      anchor: 'start',
    },
    {
      points: leak,
      tone: palette.warn,
      label: 'a slow leak',
      at: 2,
      labelDay: 14,
      labelDx: -12,
      dy: -16,
      anchor: 'end',
    },
  ] as const;

  const WINDOWS = [
    { label: '1 hour', rate: '\u2265 14.4\u00d7', action: 'page \u2014 the sharp outage', tone: palette.danger },
    { label: '6 hours', rate: '\u2265 6\u00d7', action: 'page \u2014 the fast leak', tone: palette.warn },
    { label: '3 days', rate: '\u2265 1\u00d7', action: 'ticket \u2014 the slow leak', tone: palette.textMuted },
  ];

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'How fast, not whether'}
      </Label>

      <rect
        x={left}
        y={top}
        width={right - left}
        height={base - top}
        rx={8}
        fill="none"
        stroke={palette.border}
        strokeWidth={1.3}
      />
      <Label x={left - 14} y={top + 6} size={15} color={palette.textMuted} anchor="end">
        {'budget gone'}
      </Label>
      <Label x={left - 14} y={base} size={15} color={palette.textMuted} anchor="end">
        {'none used'}
      </Label>
      {[0, 10, 20, 30].map((d) => (
        <text key={d} x={dx(d)} y={base + 22} textAnchor="middle" fontSize={15} fill={palette.textMuted}>
          {`day ${d}`}
        </text>
      ))}

      {SERIES.map((series) => (
        <g key={series.label} opacity={active === 0 ? 0.7 : active - 1 === SERIES.indexOf(series) ? 1 : 0.32}>
          <polyline
            points={line(series.points)}
            fill="none"
            stroke={series.tone}
            strokeWidth={series.at === 0 ? 2 : 3}
            strokeDasharray={series.at === 0 ? '7 5' : undefined}
            strokeLinejoin="round"
          />
          <Label
            x={dx(series.labelDay) + series.labelDx}
            y={by(series.points[series.labelDay]!.used) + series.dy}
            size={17}
            weight={650}
            color={series.tone}
            anchor={series.anchor}
          >
            {series.label}
          </Label>
        </g>
      ))}

      {/* The alert windows, present from frame 0 and lit on the last beat. */}
      {WINDOWS.map((window, i) => (
        <g key={window.label} opacity={active >= 3 ? 1 : 0.46}>
          <rect
            x={CONTENT.left + i * 384}
            y={388}
            width={360}
            height={92}
            rx={10}
            fill={withAlpha(window.tone, 0.1)}
            stroke={active >= 3 ? window.tone : palette.border}
            strokeWidth={active >= 3 ? 1.8 : 1.3}
          />
          <Label
            x={CONTENT.left + i * 384 + 24}
            y={388 + 36}
            size={23}
            weight={700}
            color={window.tone}
            anchor="start"
          >
            {window.label}
          </Label>
          <text
            x={CONTENT.left + i * 384 + 336}
            y={388 + 40}
            textAnchor="end"
            fontSize={25}
            fontWeight={700}
            fill={window.tone}
            style={{ fontFamily: MONO_STACK }}
          >
            {window.rate}
          </text>
          {/* 28 characters is the ceiling on this line at 18px. */}
          <Label
            x={CONTENT.left + i * 384 + 24}
            y={388 + 70}
            size={18}
            color={palette.textMuted}
            anchor="start"
          >
            {window.action}
          </Label>
        </g>
      ))}

      <Label
        x={CONTENT.centreX}
        y={502}
        size={18}
        color={palette.textMuted}
        opacity={active >= 3 ? 1 : 0.5}
      >
        {'each also requires a shorter window to agree, so the alert clears with the blip'}
      </Label>

      <ReadoutBand {...READOUT[active]!} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5 */

function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={248} size={FONT.heading} color={palette.accent}>
        {'Decide it in advance'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={312}
        lines={['If nothing changes when the budget is gone,', 'you do not have a budget. You have a chart.']}
        size={34}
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

export default function SlosAndErrorBudgets() {
  void interpolate;

  return (
    <LessonVideo title={title} eyebrow="Reliability and Operations" cues={cues}>
      <Scene from={2.4} durationInSeconds={30} name="three-layers">
        <ThreeLayersScene />
      </Scene>

      <Scene from={32.4} durationInSeconds={18} name="indicator">
        <IndicatorScene />
      </Scene>

      <Scene from={50.4} durationInSeconds={24} name="budget">
        <BudgetScene />
      </Scene>

      <Scene from={74.4} durationInSeconds={24} name="burn-rate">
        <BurnRateScene />
      </Scene>

      <Scene from={98.4} durationInSeconds={8.2} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
