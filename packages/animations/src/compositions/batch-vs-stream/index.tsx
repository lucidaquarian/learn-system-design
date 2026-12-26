import { AbsoluteFill, useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  FONT,
  Label,
  QueueVsStream,
  Stage,
  fadeIn,
  heldEmphasis,
  riseIn,
  usePalette,
  withAlpha,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CAPTION_BAND_HEIGHT, CONTENT, FPS, HEIGHT, WIDTH, stackTop } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Batch and Stream Processing';
export const durationInFrames = narrationDuration(cues);
export { cues };

/* ------------------------------------------------------------------ scene 1
 * The same function, two shapes of input. Both columns are complete at frame 0
 * because the whole claim is the comparison.
 */
const COLUMNS = [
  {
    head: 'Batch, at 02:00',
    colour: 'data' as const,
    input: 'yesterday’s files — bounded',
    output: '24 rows per region, then done',
    props: [
      'One answer, and the job produced it',
      'A crash is a rerun',
      'A fix repairs yesterday too',
    ],
  },
  {
    head: 'Streaming, continuously',
    colour: 'queue' as const,
    input: 'an event stream — unbounded',
    output: 'a running count, updated forever',
    props: [
      'The answer so far, by definition',
      'A crash leaves state to reconcile',
      'A fix repairs only the future',
    ],
  },
];

const COL_W = 520;
const COL_GAP = 48;
const COL_LEFT = CONTENT.left + (CONTENT.right - CONTENT.left - (2 * COL_W + COL_GAP)) / 2;
const COL_TOP = CONTENT.top + 54;
const COL_H = 400;

function TwoShapesScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'Orders per hour, per region — the same function twice'}
      </Label>

      {COLUMNS.map((col, i) => {
        const x = COL_LEFT + i * (COL_W + COL_GAP);
        const colour = palette[col.colour];
        const emphasis = heldEmphasis(frame, (6 + i * 6) * FPS, 0.5, 14);
        return (
          <g key={col.head} opacity={emphasis}>
            <rect
              x={x}
              y={COL_TOP}
              width={COL_W}
              height={COL_H}
              rx={12}
              fill={withAlpha(colour, 0.07)}
              stroke={colour}
              strokeWidth={2}
            />
            <Label x={x + 26} y={COL_TOP + 38} size={23} weight={700} color={colour} anchor="start">
              {col.head}
            </Label>
            <Label x={x + 26} y={COL_TOP + 78} size={14} color={palette.textMuted} anchor="start">
              {'input'}
            </Label>
            <Label x={x + 26} y={COL_TOP + 104} size={18} color={palette.text} anchor="start">
              {col.input}
            </Label>
            <Label x={x + 26} y={COL_TOP + 144} size={14} color={palette.textMuted} anchor="start">
              {'output'}
            </Label>
            <Label x={x + 26} y={COL_TOP + 170} size={18} color={palette.text} anchor="start">
              {col.output}
            </Label>
            <line
              x1={x + 26}
              y1={COL_TOP + 196}
              x2={x + COL_W - 26}
              y2={COL_TOP + 196}
              stroke={palette.border}
              strokeWidth={1}
            />
            {col.props.map((p, j) => (
              <g key={p}>
                <circle cx={x + 36} cy={COL_TOP + 232 + j * 58} r={4} fill={colour} />
                <Label
                  x={x + 54}
                  y={COL_TOP + 232 + j * 58}
                  size={17}
                  color={palette.text}
                  anchor="start"
                >
                  {p}
                </Label>
              </g>
            ))}
          </g>
        );
      })}
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2
 * The widget, across two beats: a stream being consumed, then the same records
 * read again from the beginning — which is what "rerun yesterday" means.
 */
const RUN = 156;

function ReplayScene() {
  const frame = useCurrentFrame();
  const seconds = frame / FPS;
  const rewound = seconds >= 11;
  const since = rewound ? frame - Math.round(11 * FPS) : frame;

  return (
    <AbsoluteFill
      style={{ alignItems: 'center', justifyContent: 'center', paddingBottom: CAPTION_BAND_HEIGHT }}
    >
      <div style={{ width: 1110, height: 543 }}>
        <QueueVsStream
          presentation
          staticFrame={Math.min(since, RUN)}
          model="stream"
          rewound={rewound}
        />
      </div>
    </AbsoluteFill>
  );
}

/* ------------------------------------------------------------------ scene 3
 * Two clocks. Both axes and every record are drawn at frame 0; the cue moves
 * the emphasis to the straggler and then to the verdicts.
 */
interface Record {
  /** Minutes past 13:00. */
  event: number;
  /** Minutes past 13:00 at which the system saw it. */
  seen: number;
  late: boolean;
}

const RECORDS: readonly Record[] = [
  { event: 6, seen: 8, late: false },
  { event: 19, seen: 22, late: false },
  { event: 33, seen: 35, late: false },
  { event: 44, seen: 47, late: false },
  { event: 58, seen: 66, late: true },
  { event: 71, seen: 74, late: false },
  { event: 92, seen: 95, late: false },
];

const AX_LEFT = CONTENT.left + 152;
const AX_RIGHT = CONTENT.right - 40;
const SPAN = 120;
const EVENT_Y = CONTENT.top + 118;
const SEEN_Y = CONTENT.top + 268;
const minX = (m: number) => AX_LEFT + (m / SPAN) * (AX_RIGHT - AX_LEFT);

function ClocksScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const straggler = heldEmphasis(frame, 6 * FPS, 0.42, 16);
  const verdict = heldEmphasis(frame, 18 * FPS, 0.4, 16);

  const axis = (y: number, label: string, colour: string) => (
    <g>
      <Label x={CONTENT.left} y={y} size={18} weight={700} color={colour} anchor="start">
        {label}
      </Label>
      <line x1={AX_LEFT} y1={y} x2={AX_RIGHT} y2={y} stroke={palette.border} strokeWidth={1.6} />
      {[0, 60, 120].map((m) => (
        <g key={m}>
          <line
            x1={minX(m)}
            y1={y - 28}
            x2={minX(m)}
            y2={y + 28}
            stroke={palette.border}
            strokeWidth={1.2}
          />
          <Label x={minX(m)} y={y + 46} size={13} color={palette.textMuted} mono>
            {`${13 + m / 60}:00`}
          </Label>
        </g>
      ))}
    </g>
  );

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'When it happened, and when you saw it'}
      </Label>

      {/* The 13:00-14:00 window, on the event-time axis. */}
      <rect
        x={minX(0)}
        y={EVENT_Y - 28}
        width={minX(60) - minX(0)}
        height={56}
        rx={6}
        fill={withAlpha(palette.queue, 0.18)}
        stroke={palette.queue}
        strokeWidth={1.6}
      />
      <Label x={minX(30)} y={EVENT_Y - 46} size={15} weight={700} color={palette.queue}>
        {'window 13:00 – 14:00'}
      </Label>

      {axis(EVENT_Y, 'Event time', palette.text)}
      {axis(SEEN_Y, 'Processing time', palette.textMuted)}

      {RECORDS.map((r) => (
        <g key={r.event} opacity={r.late ? straggler : 1}>
          <circle
            cx={minX(r.event)}
            cy={EVENT_Y}
            r={8}
            fill={r.late ? palette.danger : palette.compute}
          />
          <circle
            cx={minX(r.seen)}
            cy={SEEN_Y}
            r={8}
            fill={r.late ? palette.danger : palette.compute}
          />
          <Arrow
            from={{ x: minX(r.event), y: EVENT_Y + 14 }}
            to={{ x: minX(r.seen), y: SEEN_Y - 14 }}
            progress={1}
            color={r.late ? palette.danger : palette.border}
            width={r.late ? 2.2 : 1.3}
            head={false}
          />
        </g>
      ))}
      <g opacity={straggler}>
        <Label x={minX(58)} y={EVENT_Y - 46} size={14} weight={700} color={palette.danger}>
          {'placed 13:58'}
        </Label>
        <Label x={minX(74)} y={SEEN_Y + 72} size={14} weight={700} color={palette.danger}>
          {'seen 14:06'}
        </Label>
      </g>

      <g opacity={verdict}>
        {(
          [
            {
              head: 'Grouped by processing time',
              body: [
                'the figure depends on your own lag, and a replay',
                'puts the whole day in one bucket',
              ],
              colour: palette.danger,
            },
            {
              head: 'Grouped by event time',
              body: [
                'the figure matches the batch job, the finance',
                'report, and the customer’s own records',
              ],
              colour: palette.ok,
            },
          ] as const
        ).map((v, i) => (
          <g key={v.head}>
            <rect
              x={CONTENT.left + i * 592}
              y={CONTENT.bottom - 128}
              width={560}
              height={112}
              rx={11}
              fill={withAlpha(v.colour, 0.08)}
              stroke={v.colour}
              strokeWidth={1.8}
            />
            <Label
              x={CONTENT.left + i * 592 + 24}
              y={CONTENT.bottom - 96}
              size={19}
              weight={700}
              color={v.colour}
              anchor="start"
            >
              {v.head}
            </Label>
            <Caption
              x={CONTENT.left + i * 592 + 24}
              y={CONTENT.bottom - 66}
              lines={[...v.body]}
              size={15}
              color={palette.text}
              anchor="start"
              lineHeight={1.6}
            />
          </g>
        ))}
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4
 * The watermark trade, as two settings of the same window. Complete at frame 0.
 */
const SETTINGS = [
  {
    head: 'Tolerance: 1 minute',
    emitted: '14:01',
    counted: '98.2%',
    late: '1.8% dropped',
    tone: 'warn' as const,
    mark: 61,
  },
  {
    head: 'Tolerance: 1 hour',
    emitted: '15:00',
    counted: '99.97%',
    late: '0.03% dropped',
    tone: 'route' as const,
    mark: 120,
  },
];

function WatermarkScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const second = heldEmphasis(frame, 7 * FPS, 0.45, 16);
  const verdict = heldEmphasis(frame, 14 * FPS, 0.4, 14);

  const panelH = 158;
  const top = stackTop(2, panelH, 20) - 20;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'A watermark is a decision about when to stop waiting'}
      </Label>

      {SETTINGS.map((s, i) => {
        const colour = palette[s.tone];
        const y = top + i * (panelH + 20);
        const barLeft = CONTENT.left + 230;
        const barRight = CONTENT.right - 330;
        const markX = barLeft + (s.mark / 130) * (barRight - barLeft);
        return (
          <g key={s.head} opacity={i === 1 ? second : 1}>
            <rect
              x={CONTENT.left}
              y={y}
              width={CONTENT.right - CONTENT.left}
              height={panelH}
              rx={12}
              fill={withAlpha(colour, 0.07)}
              stroke={colour}
              strokeWidth={2}
            />
            <Label
              x={CONTENT.left + 26}
              y={y + 44}
              size={21}
              weight={700}
              color={colour}
              anchor="start"
            >
              {s.head}
            </Label>
            <Label
              x={CONTENT.left + 26}
              y={y + 74}
              size={14}
              color={palette.textMuted}
              anchor="start"
            >
              {'before closing the window'}
            </Label>

            <rect
              x={barLeft}
              y={y + 56}
              width={(barRight - barLeft) * (60 / 130)}
              height={44}
              rx={6}
              fill={withAlpha(palette.queue, 0.2)}
              stroke={palette.queue}
              strokeWidth={1.4}
            />
            <Label x={barLeft + 16} y={y + 78} size={14} color={palette.text} anchor="start">
              {'13:00 – 14:00'}
            </Label>
            <line
              x1={markX}
              y1={y + 40}
              x2={markX}
              y2={y + 116}
              stroke={colour}
              strokeWidth={2.6}
            />
            <Label x={markX} y={y + 132} size={14} weight={700} color={colour}>
              {`emitted ${s.emitted}`}
            </Label>

            <Label
              x={CONTENT.right - 26}
              y={y + 60}
              size={20}
              weight={700}
              color={palette.text}
              anchor="end"
              mono
            >
              {s.counted}
            </Label>
            <Label
              x={CONTENT.right - 26}
              y={y + 86}
              size={14}
              color={palette.textMuted}
              anchor="end"
            >
              {'of records counted'}
            </Label>
            <Label
              x={CONTENT.right - 26}
              y={y + 118}
              size={16}
              weight={600}
              color={palette.danger}
              anchor="end"
            >
              {s.late}
            </Label>
          </g>
        );
      })}

      <g opacity={verdict}>
        <rect
          x={CONTENT.left}
          y={CONTENT.bottom - 118}
          width={CONTENT.right - CONTENT.left}
          height={102}
          rx={12}
          fill={withAlpha(palette.accent, 0.08)}
          stroke={palette.accent}
          strokeWidth={2}
        />
        <Label
          x={CONTENT.centreX}
          y={CONTENT.bottom - 86}
          size={21}
          weight={700}
          color={palette.accent}
        >
          {'No setting is both fast and complete'}
        </Label>
        <Caption
          x={CONTENT.centreX}
          y={CONTENT.bottom - 52}
          lines={[
            'Drop and count the drops, emit a correction, or hold a grace period — all three are legitimate',
          ]}
          size={17}
          color={palette.text}
        />
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5 */
const BATCH_WHEN = [
  'Nobody acts on the result before the next run',
  'The computation needs the whole set — deciles, global ranks, a median',
  'The input is genuinely periodic, like a daily file from a provider',
  'Correctness must be exactly reproducible — audit, billing, regulation',
];

function BatchScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const rowH = 76;
  const top = stackTop(BATCH_WHEN.length, rowH, 14) + 16;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'When a nightly batch job is the right answer'}
      </Label>
      {BATCH_WHEN.map((line, i) => {
        const y = top + i * (rowH + 14);
        return (
          <g key={line} opacity={heldEmphasis(frame, (1 + i) * 14, 0.6, 12)}>
            <rect
              x={CONTENT.left}
              y={y}
              width={CONTENT.right - CONTENT.left}
              height={rowH}
              rx={11}
              fill={withAlpha(palette.data, 0.08)}
              stroke={palette.data}
              strokeWidth={1.8}
            />
            <circle
              cx={CONTENT.left + 42}
              cy={y + rowH / 2}
              r={16}
              fill={withAlpha(palette.data, 0.22)}
            />
            <Label
              x={CONTENT.left + 42}
              y={y + rowH / 2}
              size={16}
              weight={700}
              color={palette.data}
            >
              {String(i + 1)}
            </Label>
            <Label
              x={CONTENT.left + 78}
              y={y + rowH / 2}
              size={20}
              color={palette.text}
              anchor="start"
            >
              {line}
            </Label>
          </g>
        );
      })}
      <Label
        x={CONTENT.centreX}
        y={CONTENT.bottom - 24}
        size={17}
        weight={600}
        color={palette.warn}
      >
        {
          'Streaming’s cost is not CPU — it is that every operational problem becomes a correctness problem'
        }
      </Label>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 6 */
function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const { opacity, dy } = riseIn(frame, 2, 20, 18);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <g opacity={opacity} transform={`translate(0 ${dy})`}>
        <Label x={CONTENT.centreX} y={244} size={FONT.heading} color={palette.accent}>
          {'Store the raw events. Compute them twice.'}
        </Label>
        <Caption
          x={CONTENT.centreX}
          y={312}
          lines={['The fast answer for the dashboard,', 'and let the slower answer win.']}
          size={38}
          color={palette.text}
          lineHeight={1.4}
        />
        <rect
          x={CONTENT.centreX - 38}
          y={430}
          width={76}
          height={3}
          rx={2}
          fill={palette.accent}
          opacity={fadeIn(frame, 16, 14)}
        />
      </g>
    </Stage>
  );
}

export default function BatchVsStream() {
  return (
    <LessonVideo title={title} eyebrow="Async Systems" cues={cues}>
      <Scene from={2.4} durationInSeconds={18} name="two-shapes">
        <TwoShapesScene />
      </Scene>

      <Scene from={20.4} durationInSeconds={20} name="rerun-the-day">
        <ReplayScene />
      </Scene>

      <Scene from={40.4} durationInSeconds={25} name="two-clocks">
        <ClocksScene />
      </Scene>

      <Scene from={65.4} durationInSeconds={20} name="the-watermark">
        <WatermarkScene />
      </Scene>

      <Scene from={85.4} durationInSeconds={7} name="when-batch-wins">
        <BatchScene />
      </Scene>

      <Scene from={92.4} durationInSeconds={7.4} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
