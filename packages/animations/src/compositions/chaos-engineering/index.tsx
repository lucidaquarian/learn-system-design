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

export const title = 'Chaos Engineering in Practice';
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

const CONTROLS = [
  'the breaker opens',
  'the bulkhead holds',
  'the retry budget caps',
  'the fallback serves',
  'the cell contains',
  'the standby takes over',
];

/** Scene 1 — the choice, and the pile of untested beliefs behind it. */
function TradeOffScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const THEM = 6.0;
  const BELIEFS = 12.0;
  const phase: 'you' | 'them' | 'beliefs' =
    seconds >= BELIEFS ? 'beliefs' : seconds >= THEM ? 'them' : 'you';

  const halfW = (CONTENT.right - CONTENT.left - 44) / 2;

  const SIDES = [
    {
      when: 'A time you chose',
      detail: ['Everyone watching, one instance,', 'and an abort button in reach.'],
      cost: 'costs: real risk to real users, on purpose',
      tone: palette.ok,
    },
    {
      when: '04:00 on a Sunday',
      detail: ['From a customer, with a pager,', 'and the whole fleet involved.'],
      cost: 'costs: more, and you did not pick the time',
      tone: palette.danger,
    },
  ];

  const READOUT: Record<typeof phase, { cost: string; note: string[]; tone: string }> = {
    you: {
      cost: 'you choose when',
      note: [
        'Cause the failure on purpose, bounded, with the team there.',
        'That is a real cost, paid deliberately.',
      ],
      tone: palette.ok,
    },
    them: {
      cost: 'or it chooses',
      note: [
        'The same failure, unbounded, unobserved and unrehearsed.',
        'This is not the cheaper option; it is the one that feels free.',
      ],
      tone: palette.danger,
    },
    beliefs: {
      cost: 'six beliefs',
      note: [
        'Every control in this module is a claim about behaviour',
        'under conditions that have not occurred since it was written.',
      ],
      tone: palette.warn,
    },
  };

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'You will find out either way'}
      </Label>

      {SIDES.map((side, i) => {
        const x = CONTENT.left + i * (halfW + 44);
        const lit = phase === 'beliefs' ? 0.5 : (phase === 'you') === (i === 0) ? 1 : 0.45;
        return (
          <g key={side.when} opacity={lit}>
            <rect
              x={x}
              y={110}
              width={halfW}
              height={166}
              rx={10}
              fill={withAlpha(side.tone, 0.08)}
              stroke={side.tone}
              strokeWidth={1.6}
            />
            <Label x={x + halfW / 2} y={152} size={30} weight={700} color={side.tone}>
              {side.when}
            </Label>
            {/* 36 characters is the ceiling on these lines at 20px. */}
            <Caption
              x={x + halfW / 2}
              y={192}
              lines={side.detail}
              size={20}
              color={palette.text}
              lineHeight={1.5}
            />
            <Caption
              x={x + halfW / 2}
              y={254}
              lines={[side.cost]}
              size={17}
              color={palette.textMuted}
            />
          </g>
        );
      })}

      {/* The untested controls, drawn from frame 0. */}
      <Label
        x={CONTENT.centreX}
        y={322}
        size={20}
        weight={650}
        color={phase === 'beliefs' ? palette.warn : palette.textMuted}
      >
        {'What this module has built, and what none of it has been asked to do yet'}
      </Label>
      {CONTROLS.map((control, i) => (
        <g key={control} opacity={phase === 'beliefs' ? 1 : 0.5}>
          <rect
            x={CONTENT.left + (i % 3) * ((CONTENT.right - CONTENT.left) / 3) + 6}
            y={344 + Math.floor(i / 3) * 74}
            width={(CONTENT.right - CONTENT.left) / 3 - 12}
            height={60}
            rx={9}
            fill={withAlpha(palette.warn, 0.08)}
            stroke={phase === 'beliefs' ? withAlpha(palette.warn, 0.7) : palette.border}
            strokeWidth={1.3}
          />
          <Label
            x={CONTENT.left + (i % 3) * ((CONTENT.right - CONTENT.left) / 3) + (CONTENT.right - CONTENT.left) / 6}
            y={344 + Math.floor(i / 3) * 74 + 36}
            size={20}
            weight={650}
            color={palette.text}
          >
            {control}
          </Label>
        </g>
      ))}

      <ReadoutBand {...READOUT[phase]} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2 */

const PARTS = [
  {
    name: 'A steady-state hypothesis',
    good: 'checkout success stays above 99.5%, p99 under 2 s',
    bad: 'all pods stay ready',
    why: 'in what a user feels, not pod health',
  },
  {
    name: 'A specific prediction',
    good: 'the breaker opens within 10 s and the carousel falls back',
    bad: 'let us see what happens',
    why: 'say it, or you cannot be surprised',
  },
  {
    name: 'A bounded blast radius',
    good: 'one cell, which is 1% of customers',
    bad: 'production, and we will watch it',
    why: 'the bound is the cost, not a human',
  },
  {
    name: 'An abort condition',
    good: 'below 99% success, the fault is removed automatically',
    bad: 'someone is watching the dashboard',
    why: 'wired first, or the button is a person',
  },
];

/** Scene 2 — the four parts, as a complete set with the emphasis moving. */
function ExperimentScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const AT = [0, 6.0, 12.0, 18.0] as const;
  const active = AT.reduce<number>((best, at, i) => (seconds >= at ? i : best), 0);

  // Four rows of 86 at a gap of 10 end at 474, clearing the band at 516.
  const rowH = 86;
  const top = 100;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'An experiment, not a stunt'}
      </Label>

      {PARTS.map((part, i) => {
        const y = top + i * (rowH + 10);
        const lit = active === i ? 1 : 0.45;
        return (
          <g key={part.name} opacity={lit}>
            <rect
              x={CONTENT.left}
              y={y}
              width={CONTENT.right - CONTENT.left}
              height={rowH}
              rx={10}
              fill={withAlpha(palette.accent, 0.07)}
              stroke={active === i ? palette.accent : palette.border}
              strokeWidth={active === i ? 2.2 : 1.3}
            />
            <Label
              x={CONTENT.left + 22}
              y={y + 36}
              size={23}
              weight={700}
              color={palette.accent}
              anchor="start"
            >
              {part.name}
            </Label>
            {/* 42 characters is the ceiling before the marks at x+436. */}
            <Caption
              x={CONTENT.left + 22}
              y={y + 64}
              lines={[part.why]}
              size={17}
              anchor="start"
              color={palette.textMuted}
            />
            <g>
              <polyline
                points={`${CONTENT.left + 436},${y + 28} ${CONTENT.left + 444},${y + 36} ${CONTENT.left + 460},${y + 16}`}
                fill="none"
                stroke={palette.ok}
                strokeWidth={3}
                strokeLinecap="round"
              />
              {/* 56 characters is the ceiling on these lines at 18px. */}
              <Caption
                x={CONTENT.left + 478}
                y={y + 32}
                lines={[part.good]}
                size={18}
                anchor="start"
                color={palette.ok}
              />
              <g stroke={palette.danger} strokeWidth={2.8} strokeLinecap="round">
                <line x1={CONTENT.left + 438} y1={y + 54} x2={CONTENT.left + 456} y2={y + 72} />
                <line x1={CONTENT.left + 456} y1={y + 54} x2={CONTENT.left + 438} y2={y + 72} />
              </g>
              <Caption
                x={CONTENT.left + 478}
                y={y + 70}
                lines={[part.bad]}
                size={18}
                anchor="start"
                color={palette.danger}
              />
            </g>
          </g>
        );
      })}

      <ReadoutBand
        cost={['hypothesis', 'prediction', 'blast radius', 'abort'][active]!}
        note={[
          'Breaking things is the easy part, and not the discipline.',
          'These four are what turn an incident into an experiment.',
        ]}
        tone={palette.accent}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3 */

const LADDER = [
  { step: 'kill one instance', where: 'staging', adds: 'can we run one at all?' },
  { step: 'kill one instance', where: 'production', adds: 'real traffic' },
  { step: 'add 200 ms of latency', where: 'production', adds: 'a fault, not a kill' },
  { step: 'latency on a dependency', where: 'one cell', adds: 'not your service' },
  { step: 'remove the dependency', where: 'one cell', adds: 'total loss' },
];

const FIRST_FINDINGS = [
  'the alert you expected did not fire',
  'the dashboard you needed does not exist',
  'the abort took four minutes, for want of access',
];

/** Scene 3 — the ladder, and what the first rung actually finds. */
function LadderScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const FINDINGS = 6.0;
  const CLIMB = 12.0;
  const phase: 'first' | 'findings' | 'climb' =
    seconds >= CLIMB ? 'climb' : seconds >= FINDINGS ? 'findings' : 'first';

  const stepW = (CONTENT.right - CONTENT.left - 4 * 14) / 5;

  const READOUT: Record<typeof phase, { cost: string; note: string[]; tone: string }> = {
    first: {
      cost: 'start embarrassingly',
      note: [
        'The first experiment should not be able to cause an incident.',
        'Its purpose is to find out whether you can run one at all.',
      ],
      tone: palette.textMuted,
    },
    findings: {
      cost: 'three findings, none',
      note: [
        'None of them is about the instance you killed,',
        'and all three would have cost you an hour on a Sunday.',
      ],
      tone: palette.warn,
    },
    climb: {
      cost: 'one new thing each',
      note: [
        'Start with a region evacuation and you learn nothing,',
        'because when twelve things fail you can attribute none of them.',
      ],
      tone: palette.ok,
    },
  };

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'One unfamiliar thing at a time'}
      </Label>

      {LADDER.map((rung, i) => {
        const x = CONTENT.left + i * (stepW + 14);
        const lit = phase === 'climb' ? 1 : i === 0 ? 1 : 0.4;
        const tone = i === 0 ? palette.ok : i < 3 ? palette.accent : palette.warn;
        return (
          <g key={`${rung.step}${rung.where}`} opacity={lit}>
            <rect
              x={x}
              y={118}
              width={stepW}
              height={148}
              rx={10}
              fill={withAlpha(tone, 0.09)}
              stroke={tone}
              strokeWidth={1.5}
            />
            <text
              x={x + stepW / 2}
              y={150}
              textAnchor="middle"
              fontSize={22}
              fontWeight={700}
              fill={withAlpha(tone, 0.6)}
              style={{ fontFamily: MONO_STACK }}
            >
              {`${i + 1}`}
            </text>
            {/* 24 characters is the ceiling on these lines at 17px. */}
            <Caption
              x={x + stepW / 2}
              y={182}
              lines={rung.step.split(' ').length > 3 ? [rung.step.split(' ').slice(0, 2).join(' '), rung.step.split(' ').slice(2).join(' ')] : [rung.step]}
              size={17}
              color={palette.text}
              lineHeight={1.4}
            />
            <text
              x={x + stepW / 2}
              y={234}
              textAnchor="middle"
              fontSize={17}
              fontWeight={650}
              fill={tone}
              style={{ fontFamily: MONO_STACK }}
            >
              {rung.where}
            </text>
            <Caption
              x={x + stepW / 2}
              y={256}
              lines={[`+ ${rung.adds}`]}
              size={14}
              color={palette.textMuted}
            />
          </g>
        );
      })}

      {/* What rung one actually finds, held from frame 0. */}
      <Label
        x={CONTENT.left}
        y={318}
        size={20}
        weight={650}
        color={phase === 'findings' ? palette.warn : palette.textMuted}
        anchor="start"
      >
        {'What killing one staging instance typically finds'}
      </Label>
      {FIRST_FINDINGS.map((finding, i) => (
        <g key={finding} opacity={phase === 'findings' ? 1 : 0.45}>
          <rect
            x={CONTENT.left}
            y={336 + i * 58}
            width={CONTENT.right - CONTENT.left}
            height={48}
            rx={9}
            fill={withAlpha(palette.warn, 0.08)}
            stroke={phase === 'findings' ? withAlpha(palette.warn, 0.7) : palette.border}
            strokeWidth={1.3}
          />
          {/* 60 characters is the ceiling on this line at 20px. */}
          <Caption
            x={CONTENT.left + 24}
            y={336 + i * 58 + 30}
            lines={[finding]}
            size={20}
            anchor="start"
            color={palette.text}
          />
          <Label
            x={CONTENT.right - 24}
            y={336 + i * 58 + 30}
            size={17}
            color={palette.textMuted}
            anchor="end"
          >
            {'nothing to do with the instance'}
          </Label>
        </g>
      ))}

      <ReadoutBand {...READOUT[phase]} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4 */

const FAMILIES = [
  {
    name: 'Latency',
    example: '+200 ms, then +2 s, on one dependency',
    finds: 'slow is what controls handle worst: an error-rate breaker never trips, pools fill',
    value: 4,
    tone: 'ok',
  },
  {
    name: 'Errors',
    example: '500s or refusals at a chosen rate',
    finds: 'the breaker thresholds and the retry policy, and whether the fallback is reachable',
    value: 3,
    tone: 'accent',
  },
  {
    name: 'Exhaustion',
    example: 'fill a disk, a heap, a connection pool',
    finds: 'what is invisible until the resource is gone: the log that cannot be written',
    value: 2,
    tone: 'warn',
  },
  {
    name: 'Dependency loss',
    example: 'remove a cache, a region, a provider',
    finds: 'most dramatic, most expensive \u2014 worth it once cheap ones stop finding things',
    value: 1,
    tone: 'danger',
  },
];

/** Scene 4 — the four families, and the cache arithmetic. */
function InjectionScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const AT = [0, 6.0, 12.0, 18.0] as const;
  const active = AT.reduce<number>((best, at, i) => (seconds >= at ? i : best), 0);

  const rowH = 72;
  const top = stackTop(4, rowH, 12) - 54;
  // The rows end at top + 4*rowH + 3*12 = 436 and the readout band starts at
  // 516, so the strip gets 448-510: its sub-labels clear the band's top edge.
  const stripTop = top + 4 * (rowH + 12);
  const toneFor = (name: string) =>
    name === 'ok'
      ? palette.ok
      : name === 'accent'
        ? palette.accent
        : name === 'warn'
          ? palette.warn
          : palette.danger;

  const READOUT = [
    {
      cost: 'most per unit of risk',
      note: [
        'Latency first, because most of the cascades in this module',
        'begin with a dependency that is slow rather than down.',
      ],
      tone: palette.ok,
    },
    {
      cost: 'thresholds, directly',
      note: [
        'Errors test the breaker and the retry policy as written,',
        'and tell you whether the fallback you wrote is reachable at all.',
      ],
      tone: palette.accent,
    },
    {
      cost: 'invisible until gone',
      note: [
        'A disk that cannot be written to, a heap in constant collection,',
        'a connection pool that queues silently instead of failing.',
      ],
      tone: palette.warn,
    },
    {
      cost: '95% hit \u2192 \u00d720 load',
      note: [
        'Losing the cache does not add 5% of load to the database.',
        'It multiplies what the database is handling by twenty.',
      ],
      tone: palette.danger,
    },
  ] as const;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'What to inject, and in what order'}
      </Label>

      {FAMILIES.map((family, i) => {
        const y = top + i * (rowH + 12);
        const tone = toneFor(family.tone);
        const lit = active === i ? 1 : 0.45;
        return (
          <g key={family.name} opacity={lit}>
            <rect
              x={CONTENT.left}
              y={y}
              width={CONTENT.right - CONTENT.left}
              height={rowH}
              rx={9}
              fill={withAlpha(tone, 0.08)}
              stroke={active === i ? tone : palette.border}
              strokeWidth={active === i ? 2.2 : 1.3}
            />
            <Label x={CONTENT.left + 22} y={y + 32} size={24} weight={700} color={tone} anchor="start">
              {family.name}
            </Label>
            <Label
              x={CONTENT.left + 22}
              y={y + 58}
              size={16}
              color={palette.textMuted}
              anchor="start"
            >
              {family.example}
            </Label>
            {/* 80 characters is the ceiling at 18px before the pips at x-94. */}
            <Caption
              x={CONTENT.left + 330}
              y={y + 44}
              lines={[family.finds]}
              size={18}
              anchor="start"
              color={palette.text}
            />
            {/* Teaches-per-risk, as four pips rather than a word. */}
            {Array.from({ length: 4 }, (_, pip) => (
              <circle
                key={pip}
                cx={CONTENT.right - 94 + pip * 20}
                cy={y + 38}
                r={6}
                fill={pip < family.value ? tone : 'none'}
                stroke={tone}
                strokeWidth={1.3}
                strokeOpacity={0.6}
              />
            ))}
          </g>
        );
      })}

      {/* The cache arithmetic, drawn from frame 0. */}
      <g opacity={active >= 3 ? 1 : 0.45}>
        <rect
          x={CONTENT.left}
          y={stripTop}
          width={CONTENT.right - CONTENT.left}
          height={62}
          rx={10}
          fill={withAlpha(palette.danger, 0.08)}
          stroke={active >= 3 ? palette.danger : palette.border}
          strokeWidth={1.4}
        />
        {[
          { label: 'cache hit rate', value: '95%' },
          { label: 'reaching the database now', value: '5%' },
          { label: 'reaching it without the cache', value: '100%' },
          { label: 'multiple of current load', value: '\u00d720' },
        ].map((cell, i) => (
          <g key={cell.label}>
            <text
              x={CONTENT.left + 92 + i * 288}
              y={stripTop + 30}
              textAnchor="middle"
              fontSize={28}
              fontWeight={700}
              fill={i === 3 ? palette.danger : palette.text}
              style={{ fontFamily: MONO_STACK }}
            >
              {cell.value}
            </text>
            {/* 30 characters is the ceiling on this line at 15px. */}
            <Caption
              x={CONTENT.left + 92 + i * 288}
              y={stripTop + 52}
              lines={[cell.label]}
              size={15}
              color={palette.textMuted}
            />
          </g>
        ))}
      </g>

      <ReadoutBand {...READOUT[active]!} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5 */

// Hand-wrapped: Caption does not wrap, and 38 characters at 17px is the
// ceiling inside one of these three cards.
const OUTCOMES = [
  {
    name: 'It held',
    then: ['Record it, with the date', 'and the conditions.'],
    catch: ['And re-run it later: the system', 'changed, so it is a different', 'experiment now.'],
    tone: 'ok',
  },
  {
    name: 'It failed',
    then: ['Fix it, then re-run the', 'identical experiment.'],
    catch: ['Not a modified one \u2014 that tests', 'your fix against your new', 'understanding, not the failure.'],
    tone: 'accent',
  },
  {
    name: '"We knew that"',
    then: ['The most common outcome,', 'and the most often wasted.'],
    catch: ['A known problem that reproduces', 'on demand is in a different', 'position from one in a backlog.'],
    tone: 'warn',
  },
];

/** Scene 5 — the three endings, and the game-day findings. */
function OutcomeScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const AT = [0, 6.0, 12.0, 18.0] as const;
  const active = AT.reduce<number>((best, at, i) => (seconds >= at ? i : best), 0);

  const cardW = (CONTENT.right - CONTENT.left - 36) / 3;
  const cardTop = 112;
  const toneFor = (name: string) =>
    name === 'ok' ? palette.ok : name === 'accent' ? palette.accent : palette.warn;

  const GAME_DAY = [
    'the runbook names a dashboard that was renamed',
    'the escalation path names someone who left',
    'one person can fail the database over, and is away',
    'two teams each believe the other owns the mitigation',
  ];

  const READOUT = [
    {
      cost: 'all three are useful',
      note: [
        'An experiment ends in one of three states.',
        'The one people throw away is the one they get most often.',
      ],
      tone: palette.textMuted,
    },
    {
      cost: 're-run it identically',
      note: [
        'A modified experiment tests your fix against your new',
        'understanding, rather than against the original failure.',
      ],
      tone: palette.accent,
    },
    {
      cost: 'still a finding',
      note: [
        'A known problem, still present, severe enough to break',
        'a stated hypothesis, and now reproducible on demand.',
      ],
      tone: palette.warn,
    },
    {
      cost: 'and the people',
      note: [
        'None of this is discoverable by injecting faults automatically,',
        'and all of it decides how long the incident lasts.',
      ],
      tone: palette.route,
    },
  ] as const;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'Three endings, and a game day'}
      </Label>

      {OUTCOMES.map((outcome, i) => {
        const tone = toneFor(outcome.tone);
        const lit = active === 0 ? 0.85 : active - 1 === i - 1 && active <= 2 ? 1 : active === 3 ? 0.4 : i === active - 1 ? 1 : 0.42;
        return (
          <g key={outcome.name} opacity={active === 0 ? 0.85 : active === 3 ? 0.4 : lit}>
            <rect
              x={CONTENT.left + i * (cardW + 18)}
              y={cardTop}
              width={cardW}
              height={196}
              rx={10}
              fill={withAlpha(tone, 0.08)}
              stroke={tone}
              strokeWidth={1.5}
            />
            <Label
              x={CONTENT.left + i * (cardW + 18) + cardW / 2}
              y={cardTop + 40}
              size={26}
              weight={700}
              color={tone}
            >
              {outcome.name}
            </Label>
            {/* 38 characters is the ceiling on these lines at 17px. */}
            <Caption
              x={CONTENT.left + i * (cardW + 18) + 20}
              y={cardTop + 76}
              lines={outcome.then}
              size={17}
              anchor="start"
              color={palette.text}
              lineHeight={1.45}
            />
            <Caption
              x={CONTENT.left + i * (cardW + 18) + 20}
              y={cardTop + 136}
              lines={outcome.catch}
              size={16}
              anchor="start"
              color={palette.textMuted}
              lineHeight={1.4}
            />
          </g>
        );
      })}

      {/* The game-day findings, held from frame 0. */}
      <Label
        x={CONTENT.left}
        y={340}
        size={20}
        weight={650}
        color={active >= 3 ? palette.route : palette.textMuted}
        anchor="start"
      >
        {'What a game day finds, which no automated injection will'}
      </Label>
      {GAME_DAY.map((finding, i) => (
        <g key={finding} opacity={active >= 3 ? 1 : 0.45}>
          <rect
            x={CONTENT.left + (i % 2) * ((CONTENT.right - CONTENT.left) / 2 + 8)}
            y={358 + Math.floor(i / 2) * 76}
            width={(CONTENT.right - CONTENT.left) / 2 - 8}
            height={60}
            rx={9}
            fill={withAlpha(palette.route, 0.08)}
            stroke={active >= 3 ? withAlpha(palette.route, 0.7) : palette.border}
            strokeWidth={1.3}
          />
          {/* 50 characters is the ceiling on this line at 18px. */}
          <Caption
            x={CONTENT.left + (i % 2) * ((CONTENT.right - CONTENT.left) / 2 + 8) + 20}
            y={358 + Math.floor(i / 2) * 76 + 36}
            lines={[finding]}
            size={18}
            anchor="start"
            color={palette.text}
          />
        </g>
      ))}

      <ReadoutBand {...READOUT[active]!} />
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
        {'Faults without predictions'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={312}
        lines={['are not experiments. They are incidents', 'with better timing \u2014 which is something,', 'and much less than the practice is worth.']}
        size={32}
        color={palette.text}
        lineHeight={1.4}
      />
      <rect
        x={CONTENT.centreX - 38}
        y={452}
        width={76}
        height={3}
        rx={2}
        fill={palette.accent}
        opacity={beat(frame, 0.5, 0.3, 14)}
      />
    </Stage>
  );
}

export default function ChaosEngineering() {
  void interpolate;

  return (
    <LessonVideo title={title} eyebrow="Reliability and Operations" cues={cues}>
      <Scene from={2.4} durationInSeconds={18} name="trade-off">
        <TradeOffScene />
      </Scene>

      <Scene from={20.4} durationInSeconds={24} name="experiment">
        <ExperimentScene />
      </Scene>

      <Scene from={44.4} durationInSeconds={24} name="ladder">
        <LadderScene />
      </Scene>

      <Scene from={68.4} durationInSeconds={24} name="injection">
        <InjectionScene />
      </Scene>

      <Scene from={92.4} durationInSeconds={24} name="outcomes">
        <OutcomeScene />
      </Scene>

      <Scene from={116.4} durationInSeconds={8.2} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
