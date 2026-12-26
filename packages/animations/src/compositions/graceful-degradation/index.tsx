import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  Client,
  FONT,
  Label,
  MONO_STACK,
  Queue,
  Server,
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

export const title = 'Graceful Degradation and Load Shedding';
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

const FEATURES = [
  { name: 'complete a purchase', share: 6, value: 'critical' },
  { name: 'view a cart', share: 9, value: 'critical' },
  { name: 'search', share: 18, value: 'standard' },
  { name: 'product page', share: 24, value: 'standard' },
  { name: 'recommendations', share: 16, value: 'bulk' },
  { name: 'recently viewed', share: 14, value: 'bulk' },
  { name: '"also bought"', share: 13, value: 'bulk' },
] as const;

/**
 * Scene 1 — an equal share of a capacity that is not enough.
 *
 * The seven features are drawn as one stacked bar against the capacity line
 * from frame 0, so the comparison is complete before the first cue; the beats
 * only move the emphasis along it.
 */
function DividingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const AT = [0, 5.6, 11.6, 18.0] as const;
  const active = AT.reduce<number>((best, at, i) => (seconds >= at ? i : best), 0);

  const left = CONTENT.left + 40;
  const right = CONTENT.right - 40;
  const barY = 188;
  const barH = 92;
  const capacityShare = 25; // of the 100 units of demand, a quarter can be served
  const capacityX = left + ((right - left) * capacityShare) / 100;

  // The capacity stroke draws straight over whatever is beneath it, and the bar
  // it crosses carries its share and its name centred almost exactly under it.
  // A label the stroke would land in moves into the served side of its bar —
  // the side with room — and every other label stays centred. Half-widths are
  // estimated from the glyph count and checked on the rendered frames.
  const clearOfCapacity = (centre: number, text: string, size: number, perChar: number) => {
    const half = (text.length * size * perChar) / 2;
    return capacityX > centre - half - 10 && capacityX < centre + half + 10
      ? capacityX - half - 12
      : centre;
  };

  let offset = 0;
  const placed = FEATURES.map((f) => {
    const x = left + ((right - left) * offset) / 100;
    const w = ((right - left) * f.share) / 100;
    offset += f.share;
    return { ...f, x, w };
  });

  const tone = (value: string) =>
    value === 'critical' ? palette.danger : value === 'standard' ? palette.route : palette.cache;

  const READOUT = [
    {
      cost: '4\u00d7 peak demand',
      note: [
        'The site is up, in the sense that it returns responses.',
        'What it returns is a quarter of everything, very slowly.',
      ],
      tone: palette.warn,
    },
    {
      cost: 'carts: 18 s',
      note: [
        'Every request is handed an equal share of a capacity',
        'that is not enough for any of them to finish in time.',
      ],
      tone: palette.danger,
    },
    {
      cost: 'carousel: 40 ms',
      note: [
        'The cheapest work is also the work that completes.',
        'It is rendering perfectly on every page nobody can buy from.',
      ],
      tone: palette.cache,
    },
    {
      cost: 'nothing was chosen',
      note: [
        'Something gets shed at four times capacity either way.',
        'The only question is whether you picked what.',
      ],
      tone: palette.accent,
    },
  ] as const;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'Dividing, not choosing'}
      </Label>

      <Label x={left} y={barY - 16} size={19} weight={650} color={palette.text} anchor="start">
        {'one peak hour of demand, by what it is for'}
      </Label>

      {placed.map((feature, i) => {
        const emphasised =
          (active === 1 && i < 2) || (active === 2 && i >= 4) || active === 0 || active === 3;
        const nameSize = feature.w > 140 ? 17 : 15;
        const centre = feature.x + feature.w / 2;
        return (
          <g key={feature.name} opacity={emphasised ? 1 : 0.4}>
            <rect
              x={feature.x}
              y={barY}
              width={feature.w - 2}
              height={barH}
              rx={5}
              fill={withAlpha(tone(feature.value), 0.55)}
              stroke={tone(feature.value)}
              strokeWidth={1.4}
            />
            {/* The share is the width; the name goes beneath, turned where it
                would not otherwise fit. */}
            {/* The two narrowest bars get the lower row, or their names run
                into each other. */}
            <text
              x={clearOfCapacity(centre, feature.name, nameSize, 0.56)}
              y={barY + barH + (feature.w < 120 && i % 2 === 1 ? 46 : 24)}
              textAnchor="middle"
              fontSize={nameSize}
              fill={palette.textMuted}
            >
              {feature.name}
            </text>
            <text
              x={clearOfCapacity(centre, `${feature.share}%`, 20, 0.68)}
              y={barY + barH / 2 + 8}
              textAnchor="middle"
              fontSize={20}
              fontWeight={700}
              fill={palette.bg}
              style={{ fontFamily: MONO_STACK }}
            >
              {`${feature.share}%`}
            </text>
          </g>
        );
      })}

      {/* What there is room for, drawn over the whole bar from frame 0. */}
      <line
        x1={capacityX}
        y1={barY - 6}
        x2={capacityX}
        y2={barY + barH + 56}
        stroke={palette.ok}
        strokeWidth={2.4}
      />
      <Label
        x={capacityX + 14}
        y={barY + barH + 76}
        size={18}
        weight={700}
        color={palette.ok}
        anchor="start"
      >
        {'capacity ends here \u2014 everything to the left of this line is what can be served'}
      </Label>

      {/* What actually happened, held from frame 0 and lit on its beat. */}
      <g opacity={active >= 3 ? 1 : 0.5}>
        <rect
          x={left}
          y={barY + 194}
          width={right - left}
          height={96}
          rx={10}
          fill={palette.surface}
          stroke={active >= 3 ? palette.accent : palette.border}
          strokeWidth={1.4}
        />
        {[
          { label: 'what a queue sheds', detail: 'whatever arrived when it was full' },
          { label: 'what finishes first', detail: 'whatever was cheapest to produce' },
          { label: 'what you wanted kept', detail: 'the 15% that is somebody paying' },
        ].map((row, i) => (
          <g key={row.label}>
            <Label
              x={left + 28 + i * 362}
              y={barY + 226}
              size={19}
              weight={650}
              color={i === 2 ? palette.ok : palette.danger}
              anchor="start"
            >
              {row.label}
            </Label>
            {/* 34 characters is the ceiling on this line at 17px. */}
            <Caption
              x={left + 28 + i * 362}
              y={barY + 254}
              lines={[row.detail]}
              size={17}
              anchor="start"
              color={palette.textMuted}
            />
          </g>
        ))}
      </g>

      <ReadoutBand {...READOUT[active]!} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2 */

/** Scene 2 — the ranked list, with a mechanism and an owner on every line. */
function ListScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const MECHANISM = 5.6;
  const OWNER = 11.6;
  const phase: 'rank' | 'mechanism' | 'owner' =
    seconds >= OWNER ? 'owner' : seconds >= MECHANISM ? 'mechanism' : 'rank';

  const ROWS = [
    { name: 'complete a purchase', off: 'never', mech: '\u2014', owner: '\u2014', keep: true },
    { name: 'view a cart', off: 'never', mech: '\u2014', owner: '\u2014', keep: true },
    { name: 'search', off: 'top 10 only, no facets', mech: 'result cap', owner: 'search PM', keep: true },
    { name: 'product page', off: 'cached copy, 5 min old', mech: 'TTL override', owner: 'catalogue PM', keep: true },
    { name: 'recommendations', off: 'generic bestsellers', mech: 'feature flag', owner: 'growth PM', keep: false },
    { name: 'recently viewed', off: 'section hidden', mech: 'feature flag', owner: 'growth PM', keep: false },
    { name: '"also bought"', off: 'section hidden', mech: 'feature flag', owner: 'growth PM', keep: false },
  ];

  const rowH = 46;
  const top = stackTop(7, rowH, 8) - 24;

  const READOUT: Record<typeof phase, { cost: string; note: string[]; tone: string }> = {
    rank: {
      cost: 'ranked, in advance',
      note: [
        'Written down on a day when nothing is on fire.',
        'The alternative is a tired engineer inventing it at 3 a.m.',
      ],
      tone: palette.textMuted,
    },
    mechanism: {
      cost: 'a lever, not a wish',
      note: [
        'Each line needs something an operator can actually pull:',
        'a flag, a cap, a TTL override, a breaker threshold.',
      ],
      tone: palette.accent,
    },
    owner: {
      cost: 'agreed, by a name',
      note: [
        '"We hid the recommendations" is a product change',
        'that happened to be triggered by CPU.',
      ],
      tone: palette.ok,
    },
  };

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'The list you write first'}
      </Label>

      {['feature', 'what it looks like, off', 'the lever', 'who agreed'].map((header, i) => (
        <Label
          key={header}
          x={CONTENT.left + 22 + [0, 332, 650, 866][i]!}
          y={top - 14}
          size={16}
          weight={650}
          color={
            (i === 2 && phase === 'mechanism') || (i === 3 && phase === 'owner')
              ? palette.accent
              : palette.textMuted
          }
          anchor="start"
        >
          {header}
        </Label>
      ))}

      {ROWS.map((row, i) => {
        const y = top + i * (rowH + 8);
        const tone = row.keep ? palette.ok : palette.cache;
        return (
          <g key={row.name}>
            <rect
              x={CONTENT.left}
              y={y}
              width={CONTENT.right - CONTENT.left}
              height={rowH}
              rx={7}
              fill={withAlpha(tone, 0.07)}
              stroke={palette.border}
              strokeWidth={1.2}
            />
            <text
              x={CONTENT.left + 22}
              y={y + 30}
              fontSize={19}
              fontWeight={650}
              fill={palette.text}
            >
              {row.name}
            </text>
            <text
              x={CONTENT.left + 354}
              y={y + 30}
              fontSize={18}
              fill={row.off === 'never' ? palette.ok : palette.textMuted}
            >
              {row.off}
            </text>
            <text
              x={CONTENT.left + 672}
              y={y + 30}
              fontSize={18}
              fill={phase === 'mechanism' ? palette.accent : palette.textMuted}
              opacity={phase === 'rank' ? 0.4 : 1}
              style={{ fontFamily: MONO_STACK }}
            >
              {row.mech}
            </text>
            <text
              x={CONTENT.left + 888}
              y={y + 30}
              fontSize={18}
              fill={phase === 'owner' ? palette.ok : palette.textMuted}
              opacity={phase === 'owner' ? 1 : 0.4}
            >
              {row.owner}
            </text>
          </g>
        );
      })}

      <ReadoutBand {...READOUT[phase]} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3 */

const PIPELINE = [
  { stage: 'edge', costMs: 1 },
  { stage: 'queue', costMs: 180 },
  { stage: 'worker', costMs: 40 },
  { stage: 'db connection', costMs: 1_800 },
];

/** Scene 3 — the same rejection, at two different prices. */
function SheddingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const LATE = 0;
  const EARLY = 11.6;
  const phase: 'late' | 'early' = seconds >= EARLY ? 'early' : 'late';
  void LATE;

  // Equal-width stages: the costs span 1 ms to 1 800 ms, so drawing them to
  // scale makes the edge box a sliver and its label unreadable. The scale lives
  // in the cumulative bar under each row instead, which is where it is the point.
  const left = CONTENT.left + 216;
  const right = CONTENT.right - 150;
  const total = PIPELINE.reduce((n, s2) => n + s2.costMs, 0);
  const boxW = (right - left - 3 * 16) / 4;

  const READOUT: Record<typeof phase, { cost: string; note: string[]; tone: string }> = {
    late: {
      cost: '2 021 ms, then no',
      note: [
        'Queued, dispatched, handed a connection, abandoned.',
        'Almost the full cost of a success, and nothing produced.',
      ],
      tone: palette.danger,
    },
    early: {
      cost: '1 ms, then no',
      note: [
        'Two thousand times cheaper, and the caller finds out at once,',
        'which is also what stops it from retrying blind.',
      ],
      tone: palette.ok,
    },
  };

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'Where a refusal happens is what it costs'}
      </Label>

      {/* Both paths are on screen from frame 0; the beat moves which is lit. */}
      {(['late', 'early'] as const).map((which, row) => {
        const y = 150 + row * 158;
        const lit = phase === which ? 1 : 0.42;
        const tone = which === 'late' ? palette.danger : palette.ok;
        const stopAfter = which === 'late' ? PIPELINE.length : 1;
        const spentMs = PIPELINE.slice(0, stopAfter).reduce((n, s2) => n + s2.costMs, 0);
        return (
          <g key={which} opacity={lit}>
            <Label
              x={left - 24}
              y={y + 34}
              size={21}
              weight={650}
              color={palette.text}
              anchor="end"
            >
              {which === 'late' ? 'timed out' : 'refused at the edge'}
            </Label>
            {PIPELINE.map((stage, i) => {
              const x = left + i * (boxW + 16);
              const spent = i < stopAfter;
              return (
                <g key={stage.stage}>
                  <rect
                    x={x}
                    y={y}
                    width={boxW}
                    height={62}
                    rx={7}
                    fill={spent ? withAlpha(tone, 0.5) : 'none'}
                    stroke={spent ? tone : palette.border}
                    strokeWidth={1.4}
                    strokeDasharray={spent ? undefined : '6 5'}
                  />
                  <Label
                    x={x + boxW / 2}
                    y={y + 26}
                    size={18}
                    weight={650}
                    color={spent ? palette.text : palette.textMuted}
                  >
                    {stage.stage}
                  </Label>
                  <text
                    x={x + boxW / 2}
                    y={y + 50}
                    textAnchor="middle"
                    fontSize={17}
                    fontWeight={700}
                    fill={spent ? tone : palette.textMuted}
                    style={{ fontFamily: MONO_STACK }}
                  >
                    {`${stage.costMs} ms`}
                  </text>
                  {i < PIPELINE.length - 1 ? (
                    <line
                      x1={x + boxW + 2}
                      y1={y + 31}
                      x2={x + boxW + 14}
                      y2={y + 31}
                      stroke={i < stopAfter - 1 ? tone : palette.border}
                      strokeWidth={1.6}
                    />
                  ) : null}
                </g>
              );
            })}
            {/* The same two numbers, to scale. */}
            <rect
              x={left}
              y={y + 80}
              width={right - left}
              height={20}
              rx={4}
              fill="none"
              stroke={palette.border}
              strokeWidth={1.2}
            />
            <rect
              x={left}
              y={y + 80}
              width={Math.max(2.5, ((right - left) * spentMs) / total)}
              height={20}
              rx={4}
              fill={tone}
            />
            <text
              x={right + 18}
              y={y + 42}
              fontSize={25}
              fontWeight={700}
              fill={tone}
              style={{ fontFamily: MONO_STACK }}
            >
              {which === 'late' ? '2 021 ms' : '1 ms'}
            </text>
          </g>
        );
      })}

      {/* What to shed on, present from frame 0. */}
      <g opacity={phase === 'early' ? 1 : 0.5}>
        <rect
          x={CONTENT.left}
          y={444}
          width={CONTENT.right - CONTENT.left}
          height={54}
          rx={9}
          fill={withAlpha(palette.accent, 0.08)}
          stroke={phase === 'early' ? withAlpha(palette.accent, 0.7) : palette.border}
          strokeWidth={1.4}
        />
        <Label x={CONTENT.centreX} y={477} size={19} weight={650} color={palette.text}>
          {'Shed on queue depth or concurrency \u2014 not CPU, which lags and sits at 100% for good reasons'}
        </Label>
      </g>

      <ReadoutBand {...READOUT[phase]} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4 */

const CLASSES = [
  { name: 'critical', example: 'checkout, payment callbacks', share: 15, tone: 'ok' },
  { name: 'control', example: 'health checks, config pulls', share: 5, tone: 'accent' },
  { name: 'standard', example: 'search, product pages', share: 42, tone: 'route' },
  { name: 'bulk', example: 'prefetch, analytics exports', share: 38, tone: 'cache' },
] as const;

/** Scene 4 — priority classes, and the reserved allowance for control traffic. */
function PriorityScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const SHED = 5.6;
  const CONTROL = 11.6;
  const phase: 'classes' | 'shed' | 'control' =
    seconds >= CONTROL ? 'control' : seconds >= SHED ? 'shed' : 'classes';

  const left = CONTENT.left + 40;
  const right = CONTENT.right - 40;
  const rowH = 76;
  const top = stackTop(4, rowH, 18) - 42;
  const toneFor = (name: string) =>
    name === 'ok'
      ? palette.ok
      : name === 'accent'
        ? palette.accent
        : name === 'route'
          ? palette.route
          : palette.cache;

  const READOUT: Record<typeof phase, { cost: string; note: string[]; tone: string }> = {
    classes: {
      cost: 'labelled at the edge',
      note: [
        'The service under load knows only that it has a request.',
        'Carry the class explicitly; do not infer it from the endpoint.',
      ],
      tone: palette.textMuted,
    },
    shed: {
      cost: 'shed from the bottom',
      note: [
        'Bulk first and for longest, then standard.',
        'This is deliberately not fair, and fairness is a separate control.',
      ],
      tone: palette.cache,
    },
    control: {
      cost: 'reserve for control',
      note: [
        'Health checks must get through under exactly the conditions',
        'that break everything else, or you are removed from rotation.',
      ],
      tone: palette.accent,
    },
  };

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'Choosing whom to refuse'}
      </Label>

      {CLASSES.map((cls, i) => {
        const y = top + i * (rowH + 18);
        const tone = toneFor(cls.tone);
        const shedding = phase !== 'classes' && (cls.name === 'bulk' || cls.name === 'standard');
        const lit = phase === 'control' ? (cls.name === 'control' ? 1 : 0.45) : 1;
        return (
          <g key={cls.name} opacity={lit}>
            <rect
              x={left}
              y={y}
              width={right - left}
              height={rowH}
              rx={9}
              fill={withAlpha(tone, 0.07)}
              stroke={phase === 'control' && cls.name === 'control' ? tone : palette.border}
              strokeWidth={phase === 'control' && cls.name === 'control' ? 2.2 : 1.3}
            />
            <text
              x={left + 24}
              y={y + 46}
              fontSize={25}
              fontWeight={700}
              fill={tone}
              style={{ fontFamily: MONO_STACK }}
            >
              {cls.name}
            </text>
            <Label
              x={left + 200}
              y={y + 40}
              size={18}
              color={palette.textMuted}
              anchor="start"
            >
              {cls.example}
            </Label>
            {/* The share of load, drawn whole and then struck through. */}
            <rect
              x={left + 530}
              y={y + 20}
              width={((right - left - 640) * cls.share) / 50}
              height={36}
              rx={5}
              fill={withAlpha(tone, shedding ? 0.2 : 0.62)}
              stroke={tone}
              strokeWidth={1.3}
              strokeDasharray={shedding ? '6 4' : undefined}
            />
            <text
              x={right - 24}
              y={y + 46}
              textAnchor="end"
              fontSize={20}
              fontWeight={700}
              fill={shedding ? palette.danger : tone}
              style={{ fontFamily: MONO_STACK }}
            >
              {shedding ? 'shed' : 'served'}
            </text>
          </g>
        );
      })}

      <Label
        x={CONTENT.centreX}
        y={top + 4 * (rowH + 18) + 10}
        size={19}
        color={palette.textMuted}
      >
        {'If one tenant must not be able to fill the critical class, you need per-tenant limits as well'}
      </Label>

      <ReadoutBand {...READOUT[phase]} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5 */

const ANSWERS = [
  { kind: 'A static fallback', detail: 'Generic bestsellers, built hourly, served from the edge.', tone: 'cache' },
  { kind: 'A stale value', detail: 'Past its TTL, which beats an error and beats a 20 s wait.', tone: 'ok' },
  { kind: 'A partial answer', detail: 'The page without the block, and a field saying so.', tone: 'route' },
  { kind: 'A brownout', detail: 'Fewer results for everyone, instead of nothing for a few.', tone: 'accent' },
];

/** Scene 5 — the cheaper answers, which are not refusals at all. */
function FallbackScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const AT = [0, 5.6, 11.6] as const;
  const active = AT.reduce<number>((best, at, i) => (seconds >= at ? i : best), 0);

  const cardW = (CONTENT.right - CONTENT.left - 24) / 2;
  const cardH = 160;
  const top = stackTop(2, cardH, 22) - 30;
  const toneFor = (name: string) =>
    name === 'cache'
      ? palette.cache
      : name === 'ok'
        ? palette.ok
        : name === 'route'
          ? palette.route
          : palette.accent;

  const READOUT = [
    {
      cost: 'cheaper, not refused',
      note: [
        'Rejection is the blunt instrument.',
        'Usually a less expensive version of the answer exists.',
      ],
      tone: palette.textMuted,
    },
    {
      cost: 'per field, not service',
      note: [
        'Yesterday\u2019s exchange rate is fine; yesterday\u2019s balance is not.',
        'Which applies is a judgement about what the field is for.',
      ],
      tone: palette.ok,
    },
    {
      cost: 'everyone, a bit worse',
      note: [
        'Sometimes right, and sometimes exactly wrong \u2014 degrading',
        'every checkout is worse than refusing a few exports.',
      ],
      tone: palette.accent,
    },
  ] as const;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'Degrade the answer, not only the request'}
      </Label>

      {ANSWERS.map((answer, i) => {
        const tone = toneFor(answer.tone);
        const lit = active === 0 ? 0.8 : active === 1 && i < 3 ? 1 : active === 2 && i === 3 ? 1 : 0.45;
        return (
          <g key={answer.kind} opacity={lit}>
            <rect
              x={CONTENT.left + (i % 2) * (cardW + 24)}
              y={top + Math.floor(i / 2) * (cardH + 22)}
              width={cardW}
              height={cardH}
              rx={10}
              fill={withAlpha(tone, 0.08)}
              stroke={withAlpha(tone, 0.6)}
              strokeWidth={1.6}
            />
            <Label
              x={CONTENT.left + (i % 2) * (cardW + 24) + 24}
              y={top + Math.floor(i / 2) * (cardH + 22) + 44}
              size={27}
              weight={700}
              color={tone}
              anchor="start"
            >
              {answer.kind}
            </Label>
            {/* 58 characters is the ceiling on this line at 19px. */}
            <Caption
              x={CONTENT.left + (i % 2) * (cardW + 24) + 24}
              y={top + Math.floor(i / 2) * (cardH + 22) + 86}
              lines={[answer.detail]}
              size={19}
              anchor="start"
              color={palette.text}
            />
            <rect
              x={CONTENT.left + (i % 2) * (cardW + 24) + 24}
              y={top + Math.floor(i / 2) * (cardH + 22) + cardH - 36}
              width={cardW - 48}
              height={3}
              rx={2}
              fill={tone}
              opacity={0.4}
            />
            <Label
              x={CONTENT.left + (i % 2) * (cardW + 24) + 24}
              y={top + Math.floor(i / 2) * (cardH + 22) + cardH - 14}
              size={16}
              color={palette.textMuted}
              anchor="start"
            >
              {i === 3 ? 'every user, slightly worse' : 'the user may not notice at all'}
            </Label>
          </g>
        );
      })}

      <ReadoutBand {...READOUT[active]!} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 6 */

/** Scene 6 — why a degraded system reads as a healthy one. */
function VisibilityScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const WHY = 5.6;
  const FIX = 11.6;
  const phase: 'dash' | 'why' | 'fix' = seconds >= FIX ? 'fix' : seconds >= WHY ? 'why' : 'dash';

  const PANELS = [
    { metric: 'p99 latency', before: '1 840 ms', after: '210 ms', good: true },
    { metric: 'error rate', before: '4.1%', after: '0.3%', good: true },
    { metric: 'CPU', before: '96%', after: '61%', good: true },
    { metric: 'orders / min', before: '1 420', after: '390', good: false },
  ];

  const cardW = (CONTENT.right - CONTENT.left - 36) / 4;
  const cardTop = 118;

  const FIXES = [
    'name the metric after the feature: recommendations_disabled',
    'put the degraded state in the response, so one request shows it',
    'give every manual switch an expiry, so it comes back by itself',
  ];

  const READOUT: Record<typeof phase, { cost: string; note: string[]; tone: string }> = {
    dash: {
      cost: 'three of four improved',
      note: [
        'Latency down, errors down, CPU down.',
        'The service looks better than it did an hour ago.',
      ],
      tone: palette.ok,
    },
    why: {
      cost: 'orders: \u221273%',
      note: [
        'The expensive work is not happening, so latency is good.',
        'Shed requests return a clean 503 and fallbacks a clean 200.',
      ],
      tone: palette.danger,
    },
    fix: {
      cost: 'or it becomes permanent',
      note: [
        'Someone turns the carousel off in an incident, the graphs improve,',
        'and eighteen months later nobody knows why it is off.',
      ],
      tone: palette.accent,
    },
  };

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'A degraded system reads as a healthy one'}
      </Label>

      {PANELS.map((panel, i) => {
        const tone = panel.good ? palette.ok : palette.danger;
        const lit = phase === 'dash' ? 1 : panel.good ? 0.45 : 1;
        return (
          <g key={panel.metric} opacity={lit}>
            <rect
              x={CONTENT.left + i * (cardW + 12)}
              y={cardTop}
              width={cardW}
              height={150}
              rx={10}
              fill={palette.surface}
              stroke={phase !== 'dash' && !panel.good ? tone : palette.border}
              strokeWidth={phase !== 'dash' && !panel.good ? 2.2 : 1.3}
            />
            <Label
              x={CONTENT.left + i * (cardW + 12) + cardW / 2}
              y={cardTop + 32}
              size={18}
              color={palette.textMuted}
            >
              {panel.metric}
            </Label>
            <text
              x={CONTENT.left + i * (cardW + 12) + cardW / 2}
              y={cardTop + 78}
              textAnchor="middle"
              fontSize={16}
              fill={palette.textMuted}
              style={{ fontFamily: MONO_STACK, textDecoration: 'line-through' }}
            >
              {panel.before}
            </text>
            <text
              x={CONTENT.left + i * (cardW + 12) + cardW / 2}
              y={cardTop + 122}
              textAnchor="middle"
              fontSize={32}
              fontWeight={700}
              fill={tone}
              style={{ fontFamily: MONO_STACK }}
            >
              {panel.after}
            </text>
          </g>
        );
      })}

      {/* The three habits that keep it visible, drawn from frame 0. */}
      {FIXES.map((fix, i) => (
        <g key={fix} opacity={phase === 'fix' ? 1 : 0.42}>
          <rect
            x={CONTENT.left}
            y={304 + i * 66}
            width={CONTENT.right - CONTENT.left}
            height={54}
            rx={9}
            fill={withAlpha(palette.accent, 0.08)}
            stroke={phase === 'fix' ? withAlpha(palette.accent, 0.7) : palette.border}
            strokeWidth={1.4}
          />
          <text
            x={CONTENT.left + 24}
            y={304 + i * 66 + 34}
            fontSize={21}
            fontWeight={700}
            fill={palette.accent}
            style={{ fontFamily: MONO_STACK }}
          >
            {`${i + 1}`}
          </text>
          {/* 66 characters is the ceiling on this line at 20px. */}
          <Caption
            x={CONTENT.left + 58}
            y={304 + i * 66 + 34}
            lines={[fix]}
            size={20}
            anchor="start"
            color={palette.text}
          />
        </g>
      ))}

      <ReadoutBand {...READOUT[phase]} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 7 */

function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={248} size={FONT.heading} color={palette.accent}>
        {'Something gets shed either way'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={312}
        lines={['The only question is whether', 'you were the one who chose.']}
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

export default function GracefulDegradation() {
  void Arrow;
  void Client;
  void Queue;
  void Server;
  void interpolate;

  return (
    <LessonVideo title={title} eyebrow="Reliability and Operations" cues={cues}>
      <Scene from={2.4} durationInSeconds={24} name="dividing">
        <DividingScene />
      </Scene>

      <Scene from={26.4} durationInSeconds={18} name="list">
        <ListScene />
      </Scene>

      <Scene from={44.4} durationInSeconds={18} name="shedding">
        <SheddingScene />
      </Scene>

      <Scene from={62.4} durationInSeconds={18} name="priority">
        <PriorityScene />
      </Scene>

      <Scene from={80.4} durationInSeconds={18} name="fallbacks">
        <FallbackScene />
      </Scene>

      <Scene from={98.4} durationInSeconds={18} name="visibility">
        <VisibilityScene />
      </Scene>

      <Scene from={116.4} durationInSeconds={8.2} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
