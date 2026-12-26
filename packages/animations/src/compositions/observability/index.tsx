import { useCurrentFrame } from 'remotion';
import {
  Caption,
  FONT,
  Label,
  MONO_STACK,
  Stage,
  TRACES,
  criticalPath,
  heldEmphasis,
  interpolate,
  selfTime,
  spanDepth,
  usePalette,
  withAlpha,
  type Span,
  type SpanKind,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CONTENT, FPS, HEIGHT, WIDTH, stackTop } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Metrics, Logs, and Traces';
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
 * Scene 1 — the three signals, as a complete set with the emphasis moving.
 *
 * All three columns are drawn at frame 0, including their example data, so the
 * frame carries the whole comparison from the first beat and the cue only
 * decides which column is lit.
 */
function ThreeSignalsScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const AT = [4.0, 9.6, 15.6, 21.6] as const;
  const active = AT.reduce<number>((best, at, i) => (seconds >= at ? i : best), -1);

  const COLUMNS = [
    {
      title: 'Metrics',
      question: 'Is it broken, and since when?',
      tone: palette.ok,
      sample: ['checkout_p99_ms  4 012', 'error_rate       0.8%', 'rps              1 240'],
      cost: ['cheap: a million requests', 'become six numbers'],
      limit: ['but the individual request', 'is already gone'],
    },
    {
      title: 'Logs',
      question: 'What happened in this service?',
      tone: palette.cache,
      sample: ['event charge_failed', 'order_id a91', 'latency_ms 2 041'],
      cost: ['expensive at volume,', 'exact about one thing'],
      limit: ['but one service at a time,', 'unless you joined them'],
    },
    {
      title: 'Traces',
      question: 'Where did the time go, across the system?',
      tone: palette.route,
      sample: ['gateway   486 ms', '\u2514 pricing  412 ms', '  \u2514 fx     374 ms'],
      cost: ['the only signal that', 'crosses a service boundary'],
      limit: ['but sampled: the one', 'you want may not be kept'],
    },
  ];

  const colW = (CONTENT.right - CONTENT.left - 36) / 3;
  const colX = (i: number) => CONTENT.left + i * (colW + 18);
  const colTop = 118;
  const colH = 376;

  const READOUT =
    active < 0
      ? {
          cost: 'p99: 400 ms \u2192 4 s',
          note: [
            'Eleven people, nine log streams, one dashboard per service.',
            'Everything needed to find this is already being collected.',
          ],
          tone: palette.danger,
        }
      : active === 3
        ? {
            cost: '40 minutes',
            note: [
              'A trace question, asked of a wall of dashboards.',
              'The signal was never missing. The question was.',
            ],
            tone: palette.warn,
          }
        : {
            cost: COLUMNS[active]!.title.toLowerCase(),
            note: [COLUMNS[active]!.cost.join(' '), COLUMNS[active]!.limit.join(' ')],
            tone: COLUMNS[active]!.tone,
          };

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'Three signals, three questions'}
      </Label>

      {COLUMNS.map((column, i) => {
        const lit = active < 0 ? 0.66 : active === i ? 1 : 0.42;
        return (
          <g key={column.title} opacity={lit}>
            <rect
              x={colX(i)}
              y={colTop}
              width={colW}
              height={colH}
              rx={10}
              fill={withAlpha(column.tone, 0.07)}
              stroke={active === i ? column.tone : palette.border}
              strokeWidth={active === i ? 2.2 : 1.3}
            />
            <Label
              x={colX(i) + colW / 2}
              y={colTop + 40}
              size={30}
              weight={700}
              color={column.tone}
            >
              {column.title}
            </Label>
            {/* 34 characters is the ceiling on these lines at 18px. */}
            <Caption
              x={colX(i) + colW / 2}
              y={colTop + 76}
              lines={column.question.split(', ')}
              size={18}
              color={palette.text}
              lineHeight={1.45}
            />
            <rect
              x={colX(i) + 20}
              y={colTop + 142}
              width={colW - 40}
              height={110}
              rx={8}
              fill={palette.bg}
              stroke={palette.border}
              strokeWidth={1.2}
            />
            {column.sample.map((line, j) => (
              <text
                key={line}
                x={colX(i) + 36}
                y={colTop + 174 + j * 30}
                fontSize={17}
                fill={column.tone}
                style={{ fontFamily: MONO_STACK }}
              >
                {line}
              </text>
            ))}
            {/* 30 characters is the ceiling on these lines at 17px. */}
            <Caption
              x={colX(i) + colW / 2}
              y={colTop + 286}
              lines={[...column.cost]}
              size={17}
              color={palette.textMuted}
              lineHeight={1.45}
            />
            <Caption
              x={colX(i) + colW / 2}
              y={colTop + 344}
              lines={[...column.limit]}
              size={17}
              color={palette.warn}
              lineHeight={1.45}
            />
          </g>
        );
      })}

      <ReadoutBand {...READOUT} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2 */

const LABEL_SETS = [
  { labels: ['endpoint', 'status'], values: [40, 6], safe: true },
  { labels: ['endpoint', 'status', 'region'], values: [40, 6, 3], safe: true },
  { labels: ['endpoint', 'status', 'region', 'user_id'], values: [40, 6, 3, 4_000_000], safe: false },
];

/** Scene 2 — cardinality, as a multiplication the viewer can watch happen. */
function CardinalityScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const ADD = 5.6;
  const BREAK = 11.6;
  const phase: 'safe' | 'add' | 'break' =
    seconds >= BREAK ? 'break' : seconds >= ADD ? 'add' : 'safe';
  const shownSets = phase === 'safe' ? 2 : 3;

  // Laid out explicitly: three rows, the chip row, and its one-line gloss, all
  // of which must clear the readout band at 516.
  const rowH = 84;
  const top = 106;
  const fmt = (n: number) => n.toLocaleString('en-GB').replace(/,/g, '\u2009');

  const READOUT: Record<typeof phase, { cost: string; note: string[]; tone: string }> = {
    safe: {
      cost: '720 series',
      note: [
        'A label\u2019s values must be a set you could write on a page.',
        'Forty endpoints, six statuses, three regions: that is the page.',
      ],
      tone: palette.ok,
    },
    add: {
      cost: '2 880 000 000',
      note: [
        'One unbounded label multiplies everything that was already there.',
        'Each series has its own index entry and its own retention.',
      ],
      tone: palette.danger,
    },
    break: {
      cost: 'ingestion stalls',
      note: [
        'It does not fail gently, and it fails in a particular order:',
        'the monitoring you were about to debug with goes first.',
      ],
      tone: palette.danger,
    },
  };

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'One label, nearly three billion series'}
      </Label>

      {LABEL_SETS.map((set, i) => {
        const total = set.values.reduce((n, v) => n * v, 1);
        const y = top + i * (rowH + 14);
        const visible = i < shownSets;
        const lit = !visible ? 0.1 : set.safe ? (phase === 'safe' ? 1 : 0.5) : 1;
        const tone = set.safe ? palette.ok : palette.danger;
        return (
          <g key={set.labels.join()} opacity={lit}>
            <rect
              x={CONTENT.left}
              y={y}
              width={CONTENT.right - CONTENT.left}
              height={rowH}
              rx={9}
              fill={palette.surface}
              stroke={visible && !set.safe ? tone : palette.border}
              strokeWidth={visible && !set.safe ? 2 : 1.3}
            />
            {set.labels.map((label, j) => (
              <g key={label}>
                <rect
                  x={CONTENT.left + 24 + j * 196}
                  y={y + 22}
                  width={176}
                  height={42}
                  rx={6}
                  fill={withAlpha(j === 3 ? palette.danger : palette.route, 0.16)}
                  stroke={j === 3 ? palette.danger : palette.route}
                  strokeWidth={1.3}
                />
                <text
                  x={CONTENT.left + 112 + j * 196}
                  y={y + 42}
                  textAnchor="middle"
                  fontSize={17}
                  fill={j === 3 ? palette.danger : palette.route}
                  style={{ fontFamily: MONO_STACK }}
                >
                  {label}
                </text>
                <text
                  x={CONTENT.left + 112 + j * 196}
                  y={y + 60}
                  textAnchor="middle"
                  fontSize={14}
                  fill={palette.textMuted}
                  style={{ fontFamily: MONO_STACK }}
                >
                  {fmt(set.values[j]!)}
                </text>
              </g>
            ))}
            <text
              x={CONTENT.right - 24}
              y={y + 52}
              textAnchor="end"
              fontSize={26}
              fontWeight={700}
              fill={tone}
              style={{ fontFamily: MONO_STACK }}
            >
              {fmt(total)}
            </text>
          </g>
        );
      })}

      {/* Where each kind of data belongs, present from frame 0. */}
      <Label x={CONTENT.left} y={top + 3 * (rowH + 14) + 28} size={19} weight={650} color={palette.text} anchor="start">
        {'Unbounded by nature:'}
      </Label>
      {['user_id', 'request_id', 'full URL path', 'email', 'raw error text'].map((item, i) => (
        <g key={item} opacity={phase === 'break' ? 1 : 0.55}>
          <rect
            x={CONTENT.left + 214 + i * 182}
            y={top + 3 * (rowH + 14) + 10}
            width={168}
            height={34}
            rx={6}
            fill={withAlpha(palette.cache, 0.12)}
            stroke={palette.cache}
            strokeWidth={1.2}
          />
          <text
            x={CONTENT.left + 298 + i * 182}
            y={top + 3 * (rowH + 14) + 32}
            textAnchor="middle"
            fontSize={16}
            fill={palette.cache}
            style={{ fontFamily: MONO_STACK }}
          >
            {item}
          </text>
        </g>
      ))}
      <Label
        x={CONTENT.centreX}
        y={top + 3 * (rowH + 14) + 72}
        size={18}
        color={palette.textMuted}
      >
        {'these are log and trace fields, where high cardinality is the point'}
      </Label>

      <ReadoutBand {...READOUT[phase]} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3 */

const KIND_COLOUR = (palette: ReturnType<typeof usePalette>, kind: SpanKind): string =>
  kind === 'edge'
    ? palette.edge
    : kind === 'cache'
      ? palette.cache
      : kind === 'data'
        ? palette.data
        : palette.compute;

/**
 * Scene 3 — one slow trace, read across four beats.
 *
 * The whole tree is drawn from the first frame. The beats move a highlight on
 * to the span that owns the time and then on to the header that carried the
 * trace id, so nothing is ever built in front of the viewer.
 */
function TraceScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const AT = [0, 5.6, 11.6, 18.0] as const;
  const active = AT.reduce<number>((best, at, i) => (seconds >= at ? i : best), 0);

  const trace = TRACES.slow;
  const spans = trace.spans;
  const total = spans[0]!.durationMs;
  const path = criticalPath(spans);
  const worst = spans.reduce((a, b) => (selfTime(spans, a) > selfTime(spans, b) ? a : b));

  const left = CONTENT.left + 320;
  const right = CONTENT.right - 110;
  const top = 126;
  const rowH = 36;
  const sx = (ms: number) => left + (ms / total) * (right - left);

  const READOUT = [
    {
      cost: `${total} ms total`,
      note: [
        'One request, every service it touched, in one object.',
        'A span is a unit of work with a start, a length and a parent.',
      ],
      tone: palette.textMuted,
    },
    {
      cost: 'not uniformly slow',
      note: [
        'Auth, cart and the database are as fast as they were yesterday.',
        'Only one branch of this tree has changed at all.',
      ],
      tone: palette.route,
    },
    {
      cost: `${Math.round((selfTime(spans, worst) / total) * 100)}% in one span`,
      note: [
        `${worst.service} ${worst.operation}: ${Math.round(selfTime(spans, worst))} ms of its own time.`,
        'That is the currency conversion that stopped being cached.',
      ],
      tone: palette.danger,
    },
    {
      cost: 'traceparent: 00-\u2026',
      note: [
        'The trace id rides in a header through every call,',
        'and the first service that drops it orphans everything below.',
      ],
      tone: palette.accent,
    },
  ] as const;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'One slow request, end to end'}
      </Label>

      {/* The millisecond axis, drawn before the bars it measures. */}
      {[0, 100, 200, 300, 400].map((ms) => (
        <g key={ms}>
          <line
            x1={sx(ms)}
            y1={top - 10}
            x2={sx(ms)}
            y2={top + spans.length * rowH + 4}
            stroke={palette.border}
            strokeWidth={1}
            strokeOpacity={0.5}
          />
          <text x={sx(ms)} y={top - 18} textAnchor="middle" fontSize={14} fill={palette.textMuted}>
            {`${ms} ms`}
          </text>
        </g>
      ))}

      {spans.map((span: Span, i) => {
        const depth = spanDepth(spans, span);
        const y = top + i * rowH;
        const onPath = path.has(span.id);
        const isWorst = span.id === worst.id;
        const tone = KIND_COLOUR(palette, span.kind);
        const lit = active === 0 ? 0.92 : active === 1 ? (onPath ? 1 : 0.4) : isWorst ? 1 : 0.42;
        return (
          <g key={span.id} opacity={lit}>
            <text
              x={CONTENT.left + 14 + depth * 18}
              y={y + 22}
              fontSize={16}
              fill={palette.text}
              style={{ fontFamily: MONO_STACK }}
            >
              {`${span.service}`}
            </text>
            <text
              x={left - 16}
              y={y + 22}
              textAnchor="end"
              fontSize={15}
              fill={palette.textMuted}
            >
              {span.operation}
            </text>
            <rect
              x={sx(span.start)}
              y={y + 7}
              width={Math.max(3, sx(span.start + span.durationMs) - sx(span.start))}
              height={22}
              rx={4}
              fill={withAlpha(tone, 0.75)}
              stroke={isWorst && active >= 2 ? palette.danger : tone}
              strokeWidth={isWorst && active >= 2 ? 2.4 : 1.1}
            />
            <text
              x={right + 14}
              y={y + 23}
              fontSize={16}
              fontWeight={isWorst ? 700 : 400}
              fill={isWorst && active >= 2 ? palette.danger : palette.textMuted}
              style={{ fontFamily: MONO_STACK }}
            >
              {`${span.durationMs}`}
            </text>
          </g>
        );
      })}
      <text
        x={right + 14}
        y={top - 18}
        fontSize={14}
        fill={palette.textMuted}
        style={{ fontFamily: MONO_STACK }}
      >
        {'ms'}
      </text>

      {/* The header that makes the tree possible, held at reduced emphasis
          until the beat that is about it. */}
      <g opacity={active >= 3 ? 1 : 0.4}>
        <rect
          x={CONTENT.left}
          y={top + spans.length * rowH + 8}
          width={CONTENT.right - CONTENT.left}
          height={44}
          rx={8}
          fill={palette.bg}
          stroke={active >= 3 ? palette.accent : palette.border}
          strokeWidth={active >= 3 ? 2 : 1.3}
        />
        <text
          x={CONTENT.left + 20}
          y={top + spans.length * rowH + 36}
          fontSize={18}
          fill={palette.accent}
          style={{ fontFamily: MONO_STACK }}
        >
          {'traceparent: 00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01'}
        </text>
      </g>

      <ReadoutBand {...READOUT[active]!} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4 */

/** Scene 4 — the order to ask the questions in. */
function DrillScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const STEPS = [
    {
      question: 'Is it broken?',
      signal: 'Metrics',
      detail: 'Error rate and latency, on the handful of endpoints that matter.',
      tone: palette.ok,
    },
    {
      question: 'Which part?',
      signal: 'Traces',
      detail: 'Cross-service time only shows up in something that crosses services.',
      tone: palette.route,
    },
    {
      question: 'What exactly?',
      signal: 'Logs',
      detail: 'That service\u2019s own events, joined across nine streams by one id.',
      tone: palette.cache,
    },
  ];

  const AT = [0, 5.6, 11.6] as const;
  const active = AT.reduce<number>((best, at, i) => (seconds >= at ? i : best), 0);

  const rowH = 118;
  const top = stackTop(3, rowH, 22) - 24;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'Start from the symptom'}
      </Label>

      {STEPS.map((step, i) => {
        const y = top + i * (rowH + 22);
        const lit = active === i ? 1 : 0.5;
        return (
          <g key={step.question} opacity={lit}>
            <rect
              x={CONTENT.left}
              y={y}
              width={CONTENT.right - CONTENT.left}
              height={rowH}
              rx={10}
              fill={withAlpha(step.tone, 0.08)}
              stroke={active === i ? step.tone : palette.border}
              strokeWidth={active === i ? 2.2 : 1.3}
            />
            <text
              x={CONTENT.left + 28}
              y={y + 58}
              fontSize={40}
              fontWeight={700}
              fill={withAlpha(step.tone, 0.45)}
              style={{ fontFamily: MONO_STACK }}
            >
              {`${i + 1}`}
            </text>
            <Label
              x={CONTENT.left + 86}
              y={y + 44}
              size={30}
              weight={700}
              color={palette.text}
              anchor="start"
            >
              {step.question}
            </Label>
            {/* 66 characters is the ceiling on this line at 19px. */}
            <Caption
              x={CONTENT.left + 86}
              y={y + 82}
              lines={[step.detail]}
              size={19}
              anchor="start"
              color={palette.textMuted}
            />
            <rect
              x={CONTENT.right - 190}
              y={y + 32}
              width={160}
              height={48}
              rx={8}
              fill={withAlpha(step.tone, 0.18)}
              stroke={step.tone}
              strokeWidth={1.4}
            />
            <Label x={CONTENT.right - 110} y={y + 56} size={23} weight={700} color={step.tone}>
              {step.signal}
            </Label>
          </g>
        );
      })}

      <ReadoutBand
        cost={['is it broken?', 'which part?', 'what exactly?'][active]!}
        note={[
          'Instrument the critical path first, not everything evenly.',
          'The expensive part of an incident is not knowing the question.',
        ]}
        tone={STEPS[active]!.tone}
      />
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
        {'One id, through everything'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={312}
        lines={['A correlation id on the critical path', 'beats perfect coverage everywhere else.']}
        size={36}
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

export default function Observability() {
  void interpolate;

  return (
    <LessonVideo title={title} eyebrow="Reliability and Operations" cues={cues}>
      <Scene from={2.4} durationInSeconds={42} name="three-signals">
        <ThreeSignalsScene />
      </Scene>

      <Scene from={44.4} durationInSeconds={18} name="cardinality">
        <CardinalityScene />
      </Scene>

      <Scene from={62.4} durationInSeconds={24} name="trace">
        <TraceScene />
      </Scene>

      <Scene from={86.4} durationInSeconds={18} name="drill">
        <DrillScene />
      </Scene>

      <Scene from={104.4} durationInSeconds={8.2} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
