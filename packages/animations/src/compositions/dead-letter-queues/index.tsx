import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  FONT,
  Label,
  MONO_STACK,
  Stage,
  countUp,
  fadeIn,
  heldEmphasis,
  riseIn,
  usePalette,
  withAlpha,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CONTENT, FPS, HEIGHT, WIDTH } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Dead-Letter Queues and Poison Messages';
export const durationInFrames = narrationDuration(cues);
export { cues };

/* ------------------------------------------------------------------ scene 1
 * One queue, two policies. The narration talks through this diagram for
 * thirty-four seconds, so it is one scene: the retry limit arriving is a
 * change drawn on the queue, not a cut to a second queue (D-028).
 *
 * The dead-letter queue is on screen from the first frame as an empty outline,
 * so the moment the message is moved aside it fills a slot the viewer has
 * already been looking at.
 */
const CELLS = 10;
const CELL_W = 92;
const CELL_GAP = 8;
const CELLS_LEFT =
  CONTENT.left + (CONTENT.right - CONTENT.left - (CELLS * CELL_W + (CELLS - 1) * CELL_GAP)) / 2;
const CELL_Y = CONTENT.top + 150;
const ROW_Y = CONTENT.top + 318;
const STAT_Y = CONTENT.top + 478;
const cellX = (i: number) => CELLS_LEFT + i * (CELL_W + CELL_GAP);

/** Seconds into the scene at which the retry limit is introduced. */
const LIMIT_AT = 27.1;

function PoisonScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const limited = seconds >= LIMIT_AT;
  const sinceLimit = Math.max(0, seconds - LIMIT_AT);

  // Beat one: attempts climb and the backlog with them. Beat two: the limit
  // is five, the message moves aside, and the queue drains.
  const attempts = limited ? 5 : Math.min(912, Math.floor(seconds * 34) + 1);
  const drained = limited ? Math.min(CELLS - 1, Math.floor(sinceLimit * 2.4)) : 0;
  const waiting = limited ? CELLS - 1 - drained : CELLS - 1;
  const movedAside = limited && sinceLimit > 0.4;
  const hours = limited ? Math.max(0, 4 - sinceLimit * 1.4) : Math.min(4, seconds * 0.15);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label
        x={CONTENT.left}
        y={CONTENT.top + 14}
        size={FONT.heading}
        color={palette.textMuted}
        anchor="start"
      >
        {'Orders queue'}
      </Label>
      <g>
        <rect
          x={CONTENT.right - 268}
          y={CONTENT.top - 4}
          width={268}
          height={36}
          rx={7}
          fill={withAlpha(limited ? palette.ok : palette.danger, 0.14)}
          stroke={limited ? palette.ok : palette.danger}
          strokeWidth={1.8}
        />
        <Label
          x={CONTENT.right - 134}
          y={CONTENT.top + 14}
          size={16}
          weight={700}
          color={limited ? palette.ok : palette.danger}
        >
          {limited ? 'retry limit: 5 attempts' : 'retry limit: none'}
        </Label>
      </g>

      {Array.from({ length: CELLS }, (_, i) => {
        const poison = i === 0;
        const gone = poison ? movedAside : i <= drained && limited;
        const colour = poison ? palette.danger : palette.queue;
        return (
          <g key={i} opacity={gone ? 0.25 : 1}>
            <rect
              x={cellX(i)}
              y={CELL_Y - 30}
              width={CELL_W}
              height={60}
              rx={7}
              fill={gone ? 'none' : withAlpha(colour, poison ? 0.26 : 0.16)}
              stroke={colour}
              strokeWidth={poison ? 2.4 : 1.6}
            />
            <text
              x={cellX(i) + CELL_W / 2}
              y={CELL_Y + 5}
              textAnchor="middle"
              fontSize={14}
              fontWeight={poison ? 700 : 500}
              fill={poison ? palette.danger : palette.text}
              style={{ fontFamily: MONO_STACK }}
            >
              {poison ? 'ord 4417' : `ord ${4418 + i}`}
            </text>
            {poison ? (
              <Label
                x={cellX(i) + CELL_W / 2}
                y={CELL_Y - 46}
                size={13}
                weight={700}
                color={palette.danger}
              >
                {'country: "UK "'}
              </Label>
            ) : null}
          </g>
        );
      })}

      {/* The consumer, and the attempt counter beside it. */}
      <rect
        x={CONTENT.left}
        y={ROW_Y - 46}
        width={300}
        height={106}
        rx={10}
        fill={withAlpha(palette.compute, 0.14)}
        stroke={palette.compute}
        strokeWidth={1.8}
      />
      <Label
        x={CONTENT.left + 24}
        y={ROW_Y - 14}
        size={19}
        weight={700}
        color={palette.text}
        anchor="start"
      >
        {'Order consumer'}
      </Label>
      <Label x={CONTENT.left + 24} y={ROW_Y + 14} size={14} color={palette.ok} anchor="start">
        {'healthy · consuming steadily'}
      </Label>
      <Arrow
        from={{ x: cellX(0) + CELL_W / 2, y: CELL_Y + 36 }}
        to={{ x: CONTENT.left + 150, y: ROW_Y - 54 }}
        progress={1}
        color={palette.danger}
        width={2}
      />

      <rect
        x={CONTENT.left + 332}
        y={ROW_Y - 46}
        width={300}
        height={106}
        rx={10}
        fill={withAlpha(palette.danger, 0.1)}
        stroke={palette.danger}
        strokeWidth={1.8}
      />
      <Label
        x={CONTENT.left + 356}
        y={ROW_Y - 18}
        size={14}
        color={palette.textMuted}
        anchor="start"
      >
        {'delivery attempts, same message'}
      </Label>
      <text
        x={CONTENT.left + 356}
        y={ROW_Y + 22}
        fontSize={30}
        fontWeight={700}
        fill={palette.danger}
        style={{ fontFamily: MONO_STACK }}
      >
        {String(attempts)}
      </text>

      {/* The dead-letter queue: an outline from the first frame, filled on the
          beat the limit arrives. */}
      <rect
        x={CONTENT.left + 664}
        y={ROW_Y - 46}
        width={424}
        height={106}
        rx={10}
        fill={movedAside ? withAlpha(palette.warn, 0.14) : 'none'}
        stroke={movedAside ? palette.warn : palette.border}
        strokeWidth={movedAside ? 2.2 : 1.6}
        strokeDasharray={movedAside ? undefined : '9 8'}
      />
      <Label
        x={CONTENT.left + 688}
        y={ROW_Y - 16}
        size={17}
        weight={700}
        color={movedAside ? palette.warn : palette.textMuted}
        anchor="start"
      >
        {'Dead-letter queue'}
      </Label>
      <text
        x={CONTENT.left + 688}
        y={ROW_Y + 16}
        fontSize={15}
        fill={movedAside ? palette.text : palette.textMuted}
        style={{ fontFamily: MONO_STACK }}
      >
        {movedAside ? 'ord 4417 — 5 attempts, moved aside' : 'empty'}
      </text>
      {movedAside ? (
        <Arrow
          from={{ x: CONTENT.left + 640, y: ROW_Y }}
          to={{ x: CONTENT.left + 656, y: ROW_Y }}
          progress={1}
          color={palette.warn}
          width={2.4}
        />
      ) : null}

      {(
        [
          {
            label: 'orders waiting behind it',
            value: String(waiting),
            colour: waiting > 0 ? palette.danger : palette.ok,
          },
          {
            label: 'age of the oldest',
            value: `${hours.toFixed(1)} h`,
            colour: hours > 0.5 ? palette.danger : palette.ok,
          },
          {
            label: 'what the dashboard shows',
            value: limited ? 'healthy, and true' : 'healthy',
            colour: limited ? palette.ok : palette.warn,
          },
        ] as const
      ).map((stat, i) => (
        <g key={stat.label} transform={`translate(${CONTENT.left + i * 382} ${STAT_Y})`}>
          <rect x={0} y={-18} width={3} height={44} rx={2} fill={palette.border} />
          <Label x={16} y={-2} size={14} color={palette.textMuted} anchor="start">
            {stat.label}
          </Label>
          <text
            x={16}
            y={26}
            fontSize={22}
            fontWeight={700}
            fill={stat.colour}
            style={{ fontFamily: MONO_STACK }}
          >
            {stat.value}
          </text>
        </g>
      ))}
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2
 * The envelope. Complete at frame 0, because the claim is that the body alone
 * is not enough — which needs both halves on screen to be visible.
 */
const BODY_LINES = [
  '{',
  '  "order_id": 4417,',
  '  "total_cents": 3990,',
  '  "country": "UK ",',
  '  "placed_at": "02:14:07Z"',
  '}',
];

const DIAGNOSIS = [
  { field: 'error', value: 'NoTaxRate: country "UK "' },
  { field: 'attempts', value: '5, first 02:14:07, last 02:18:41' },
  { field: 'source', value: 'orders-queue, msg 9f21-c4' },
  { field: 'consumer', value: 'order-worker 2.14.0' },
  { field: 'correlation', value: 'trace 8ab1…09' },
];

const CARD_LEFT = CONTENT.left + 40;
const CARD_W = CONTENT.right - CONTENT.left - 80;
const CARD_TOP = CONTENT.top + 56;
const CARD_H = 392;
const CARD_SPLIT = CARD_LEFT + 452;

function EnvelopeScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const diagnosis = heldEmphasis(frame, 6 * FPS, 0.45, 16);
  const unchanged = heldEmphasis(frame, 12 * FPS, 0.45, 14);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'The body is what you already had'}
      </Label>

      <rect
        x={CARD_LEFT}
        y={CARD_TOP}
        width={CARD_W}
        height={CARD_H}
        rx={12}
        fill={withAlpha(palette.warn, 0.05)}
        stroke={palette.warn}
        strokeWidth={2}
      />
      <line
        x1={CARD_SPLIT}
        y1={CARD_TOP + 16}
        x2={CARD_SPLIT}
        y2={CARD_TOP + CARD_H - 16}
        stroke={palette.border}
        strokeWidth={1.4}
      />

      <Label
        x={CARD_LEFT + 28}
        y={CARD_TOP + 38}
        size={19}
        weight={700}
        color={palette.text}
        anchor="start"
      >
        {'Original message'}
      </Label>
      {BODY_LINES.map((line, i) => (
        <text
          key={line}
          x={CARD_LEFT + 28}
          y={CARD_TOP + 86 + i * 30}
          fontSize={17}
          fill={line.includes('country') ? palette.danger : palette.textMuted}
          style={{ fontFamily: MONO_STACK }}
        >
          {line}
        </text>
      ))}
      <g opacity={unchanged}>
        <rect
          x={CARD_LEFT + 28}
          y={CARD_TOP + CARD_H - 86}
          width={392}
          height={56}
          rx={8}
          fill={withAlpha(palette.ok, 0.12)}
          stroke={palette.ok}
          strokeWidth={1.6}
        />
        <Label
          x={CARD_LEFT + 48}
          y={CARD_TOP + CARD_H - 58}
          size={16}
          weight={600}
          color={palette.ok}
          anchor="start"
        >
          {'kept byte for byte, so it can be replayed'}
        </Label>
      </g>

      <g opacity={diagnosis}>
        <Label
          x={CARD_SPLIT + 32}
          y={CARD_TOP + 38}
          size={19}
          weight={700}
          color={palette.warn}
          anchor="start"
        >
          {'What has to travel with it'}
        </Label>
        {DIAGNOSIS.map((row, i) => (
          <g key={row.field}>
            <rect
              x={CARD_SPLIT + 32}
              y={CARD_TOP + 68 + i * 62}
              width={3}
              height={42}
              rx={2}
              fill={palette.warn}
            />
            <Label
              x={CARD_SPLIT + 48}
              y={CARD_TOP + 84 + i * 62}
              size={14}
              color={palette.textMuted}
              anchor="start"
            >
              {row.field}
            </Label>
            <text
              x={CARD_SPLIT + 48}
              y={CARD_TOP + 108 + i * 62}
              fontSize={16}
              fill={palette.text}
              style={{ fontFamily: MONO_STACK }}
            >
              {row.value}
            </text>
          </g>
        ))}
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3
 * Redrive on the left, the silent failure on the right. Both complete at
 * frame 0; the cue moves emphasis to the chart.
 */
const STEPS = [
  { n: '1', text: 'Fix the defect', note: 'or the replay comes straight back' },
  {
    n: '2',
    text: 'Check the consumer repeats safely',
    note: 'some of the work may already be done',
  },
  {
    n: '3',
    text: 'Redrive at a rate, not all at once',
    note: 'four hours of backlog is a load spike',
  },
];

const DEPTH_POINTS = [0, 0, 0, 1, 1, 3, 6, 11, 19, 26, 31, 38, 47, 58, 66, 71, 79];

function RedriveScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const chart = heldEmphasis(frame, 6 * FPS, 0.45, 16);

  const panelW = 520;
  const gap = 48;
  const left = CONTENT.left + (CONTENT.right - CONTENT.left - (2 * panelW + gap)) / 2;
  const top = CONTENT.top + 50;
  const height = 468;
  const rightX = left + panelW + gap;
  const chartX = rightX + 36;
  const chartW = panelW - 72;
  const chartTop = top + 124;
  const chartH = 206;

  const points = DEPTH_POINTS.map(
    (d, i) =>
      `${chartX + (i / (DEPTH_POINTS.length - 1)) * chartW},${chartTop + chartH - (d / 95) * chartH}`,
  ).join(' ');

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'Put them back carefully, and watch the depth'}
      </Label>

      <rect
        x={left}
        y={top}
        width={panelW}
        height={height}
        rx={12}
        fill={withAlpha(palette.ok, 0.06)}
        stroke={palette.ok}
        strokeWidth={2}
      />
      <Label x={left + 26} y={top + 38} size={21} weight={700} color={palette.ok} anchor="start">
        {'Redrive, in this order'}
      </Label>
      {STEPS.map((step, i) => (
        <g key={step.n}>
          <circle
            cx={left + 46}
            cy={top + 124 + i * 124}
            r={18}
            fill={withAlpha(palette.ok, 0.22)}
          />
          <Label x={left + 46} y={top + 124 + i * 124} size={17} weight={700} color={palette.ok}>
            {step.n}
          </Label>
          <Label
            x={left + 78}
            y={top + 114 + i * 124}
            size={18}
            weight={600}
            color={palette.text}
            anchor="start"
          >
            {step.text}
          </Label>
          <Label
            x={left + 78}
            y={top + 138 + i * 124}
            size={14}
            color={palette.textMuted}
            anchor="start"
          >
            {step.note}
          </Label>
        </g>
      ))}

      <g opacity={chart}>
        <rect
          x={rightX}
          y={top}
          width={panelW}
          height={height}
          rx={12}
          fill={withAlpha(palette.danger, 0.06)}
          stroke={palette.danger}
          strokeWidth={2}
        />
        <Label
          x={rightX + 26}
          y={top + 38}
          size={21}
          weight={700}
          color={palette.danger}
          anchor="start"
        >
          {'Dead-letter depth, one week'}
        </Label>
        <Label x={rightX + 26} y={top + 66} size={14} color={palette.textMuted} anchor="start">
          {'no alarm on this queue'}
        </Label>
        <rect
          x={chartX}
          y={chartTop}
          width={chartW}
          height={chartH}
          rx={6}
          fill={withAlpha(palette.grid, 0.6)}
          stroke={palette.border}
          strokeWidth={1}
        />
        <polyline
          points={points}
          fill="none"
          stroke={palette.danger}
          strokeWidth={2.8}
          strokeLinejoin="round"
        />
        <text
          x={chartX + 14}
          y={chartTop + 30}
          textAnchor="start"
          fontSize={20}
          fontWeight={700}
          fill={palette.danger}
          style={{ fontFamily: MONO_STACK }}
        >
          {`${Math.round(countUp(frame, 10, 40, 79))} messages`}
        </text>
        <rect
          x={rightX + 26}
          y={top + height - 76}
          width={panelW - 52}
          height={50}
          rx={8}
          fill={withAlpha(palette.ok, 0.12)}
          stroke={palette.ok}
          strokeWidth={1.6}
        />
        <Label
          x={rightX + panelW / 2}
          y={top + height - 51}
          size={16}
          weight={700}
          color={palette.ok}
        >
          {'Every dashboard green, the whole week'}
        </Label>
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4 */
function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const { opacity, dy } = riseIn(frame, 2, 20, 18);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <g opacity={opacity} transform={`translate(0 ${dy})`}>
        <Label x={CONTENT.centreX} y={244} size={FONT.heading} color={palette.accent}>
          {'A dead-letter queue is not finished when it is created'}
        </Label>
        <Caption
          x={CONTENT.centreX}
          y={316}
          lines={['It needs an owner,', 'and an alarm on its depth.']}
          size={40}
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

export default function DeadLetterQueues() {
  return (
    <LessonVideo title={title} eyebrow="Async Systems" cues={cues}>
      <Scene from={2.4} durationInSeconds={34} name="poison-and-limit">
        <PoisonScene />
      </Scene>

      <Scene from={36.4} durationInSeconds={18} name="the-envelope">
        <EnvelopeScene />
      </Scene>

      <Scene from={54.4} durationInSeconds={16} name="redrive-and-depth">
        <RedriveScene />
      </Scene>

      <Scene from={70.4} durationInSeconds={7.8} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
