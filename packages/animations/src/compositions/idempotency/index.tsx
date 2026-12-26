import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  FONT,
  Label,
  MONO_STACK,
  Stage,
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

export const title = 'Idempotency Keys and Deduplication';
export const durationInFrames = narrationDuration(cues);
export { cues };

/* ---------------------------------------------------------------- shared
 * Both sequence scenes use the same three lifelines, so the retry in scene 3
 * lands on a diagram the viewer has already learned to read.
 */
const LANES = [
  { x: 206, label: 'Payment app', colour: 'client' as const },
  { x: 640, label: 'Payments API', colour: 'compute' as const },
  { x: 1074, label: 'Card network', colour: 'data' as const },
];
const LANE_HEAD = CONTENT.top + 56;
const LANE_TOP = LANE_HEAD + 34;

function Lifelines({ bottom }: { bottom: number }) {
  const palette = usePalette();
  return (
    <g>
      {LANES.map((lane) => (
        <g key={lane.label}>
          <rect
            x={lane.x - 110}
            y={LANE_HEAD - 24}
            width={220}
            height={48}
            rx={8}
            fill={withAlpha(palette[lane.colour], 0.16)}
            stroke={palette[lane.colour]}
            strokeWidth={1.8}
          />
          <Label x={lane.x} y={LANE_HEAD} size={17} weight={700} color={palette.text}>
            {lane.label}
          </Label>
          <line
            x1={lane.x}
            y1={LANE_TOP}
            x2={lane.x}
            y2={bottom}
            stroke={palette.border}
            strokeWidth={1.4}
          />
        </g>
      ))}
    </g>
  );
}

interface Message {
  from: number;
  to: number;
  y: number;
  label: string;
  tone: 'normal' | 'bad' | 'good';
  /** Below 1, the message does not arrive. */
  reach?: number;
}

function Messages({ messages, opacity }: { messages: readonly Message[]; opacity: number }) {
  const palette = usePalette();
  return (
    <g opacity={opacity}>
      {messages.map((m) => {
        const fromX = LANES[m.from]?.x as number;
        const toX = LANES[m.to]?.x as number;
        const colour =
          m.tone === 'bad' ? palette.danger : m.tone === 'good' ? palette.ok : palette.textMuted;
        const reach = m.reach ?? 1;
        const endX = fromX + (toX - fromX) * reach;
        return (
          <g key={`${m.y}-${m.label}`}>
            <Arrow
              from={{ x: fromX + (toX > fromX ? 6 : -6), y: m.y }}
              to={{ x: endX, y: m.y }}
              progress={1}
              color={colour}
              width={2.2}
            />
            <Label
              x={(fromX + endX) / 2}
              y={m.y - 15}
              size={15}
              weight={m.tone === 'bad' ? 700 : 500}
              color={m.tone === 'normal' ? palette.text : colour}
            >
              {m.label}
            </Label>
            {reach < 1 ? (
              <g>
                <line
                  x1={endX - 8}
                  y1={m.y - 8}
                  x2={endX + 8}
                  y2={m.y + 8}
                  stroke={palette.danger}
                  strokeWidth={2.4}
                />
                <line
                  x1={endX + 8}
                  y1={m.y - 8}
                  x2={endX - 8}
                  y2={m.y + 8}
                  stroke={palette.danger}
                  strokeWidth={2.4}
                />
              </g>
            ) : null}
          </g>
        );
      })}
    </g>
  );
}

/* ------------------------------------------------------------------ scene 1
 * The double charge. Every message is drawn from frame 0; the cue moves the
 * emphasis down the sequence rather than revealing it a line at a time.
 */
const FIRST_PASS: readonly Message[] = [
  { from: 0, to: 1, y: LANE_TOP + 48, label: 'POST /charges  $40', tone: 'normal' },
  { from: 1, to: 2, y: LANE_TOP + 98, label: 'charge', tone: 'normal' },
  { from: 2, to: 1, y: LANE_TOP + 148, label: 'ok — ch_1', tone: 'good' },
];
const LOST_RESPONSE: readonly Message[] = [
  { from: 1, to: 0, y: LANE_TOP + 198, label: '200 OK', tone: 'bad', reach: 0.52 },
];
const RETRY_PASS: readonly Message[] = [
  { from: 0, to: 1, y: LANE_TOP + 266, label: 'POST /charges  $40  (retry)', tone: 'bad' },
  { from: 1, to: 2, y: LANE_TOP + 316, label: 'charge, again', tone: 'bad' },
];

function DoubleChargeScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const lost = heldEmphasis(frame, 5 * FPS, 0.5, 14);
  const retry = heldEmphasis(frame, 9.8 * FPS, 0.4, 16);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'Nobody wrote a bug'}
      </Label>
      <Lifelines bottom={LANE_TOP + 352} />
      <Messages messages={FIRST_PASS} opacity={1} />
      <Messages messages={LOST_RESPONSE} opacity={lost} />
      <Messages messages={RETRY_PASS} opacity={retry} />

      <g opacity={retry}>
        <rect
          x={CONTENT.centreX - 260}
          y={LANE_TOP + 374}
          width={520}
          height={66}
          rx={10}
          fill={withAlpha(palette.danger, 0.12)}
          stroke={palette.danger}
          strokeWidth={2}
        />
        <Label x={CONTENT.centreX} y={LANE_TOP + 407} size={26} weight={700} color={palette.danger}>
          {'Two charges. $80 taken.'}
        </Label>
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2
 * Assignment against accumulation, as two complete columns. The whole point
 * is the comparison, so both are on screen from the first frame.
 */
interface Op {
  code: string;
  twice: string;
}

const SAFE: readonly Op[] = [
  { code: "SET status = 'shipped'", twice: 'still shipped' },
  { code: 'PUT /documents/41', twice: 'the body, once' },
  { code: 'SADD followers 9012', twice: 'one member' },
  { code: 'DELETE /sessions/abc', twice: 'still gone' },
];
const UNSAFE: readonly Op[] = [
  { code: 'balance = balance + 50', twice: 'wrong by 50' },
  { code: 'INSERT INTO ledger', twice: 'two rows' },
  { code: 'POST /charges', twice: 'two charges' },
  { code: 'LPUSH queue job', twice: 'two jobs' },
];

const OP_PANEL_W = 520;
const OP_GAP = 48;
const OP_LEFT = CONTENT.left + (CONTENT.right - CONTENT.left - (2 * OP_PANEL_W + OP_GAP)) / 2;
const OP_TOP = CONTENT.top + 44;
const OP_H = 432;

function OperationsScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const unsafeEmphasis = heldEmphasis(frame, 12 * FPS, 0.5, 16);

  const column = (
    ops: readonly Op[],
    index: number,
    head: string,
    rule: string,
    accent: string,
    opacity: number,
  ) => {
    const x = OP_LEFT + index * (OP_PANEL_W + OP_GAP);
    return (
      <g opacity={opacity}>
        <rect
          x={x}
          y={OP_TOP}
          width={OP_PANEL_W}
          height={OP_H}
          rx={12}
          fill={withAlpha(accent, 0.07)}
          stroke={accent}
          strokeWidth={2}
        />
        <Label x={x + 26} y={OP_TOP + 36} size={22} weight={700} color={accent} anchor="start">
          {head}
        </Label>
        <Label x={x + 26} y={OP_TOP + 62} size={14} color={palette.textMuted} anchor="start">
          {rule}
        </Label>
        {ops.map((op, i) => (
          <g key={op.code}>
            <text
              x={x + 26}
              y={OP_TOP + 116 + i * 84}
              fontSize={17}
              fill={palette.text}
              style={{ fontFamily: MONO_STACK }}
            >
              {op.code}
            </text>
            <Label x={x + 26} y={OP_TOP + 140 + i * 84} size={15} color={accent} anchor="start">
              {`applied twice → ${op.twice}`}
            </Label>
          </g>
        ))}
      </g>
    );
  };

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'Assignment repeats safely. Accumulation does not.'}
      </Label>
      {column(
        SAFE,
        0,
        'Already idempotent',
        'the result comes from the input alone',
        palette.ok,
        1,
      )}
      {column(
        UNSAFE,
        1,
        'Needs a key',
        'the result comes from the current state too',
        palette.danger,
        unsafeEmphasis,
      )}
      <Caption
        x={CONTENT.centreX}
        y={OP_TOP + OP_H + 42}
        lines={['Where both forms are available, the idempotent one is free — choose it first']}
        size={19}
        color={palette.text}
        opacity={heldEmphasis(frame, 15 * FPS, 0.45, 14)}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3
 * The key, on the same three lifelines. Both passes are drawn from frame 0 and
 * the cue walks down them, so the retry is a change of emphasis on a diagram
 * the viewer already has rather than a second diagram.
 */
const KEY_FIRST: readonly Message[] = [
  { from: 0, to: 1, y: LANE_TOP + 44, label: 'POST /charges   key idem_7f3a', tone: 'normal' },
  { from: 1, to: 2, y: LANE_TOP + 92, label: 'charge', tone: 'normal' },
  { from: 1, to: 0, y: LANE_TOP + 140, label: '200 OK — ch_1', tone: 'bad', reach: 0.52 },
];
const KEY_RETRY: readonly Message[] = [
  { from: 0, to: 1, y: LANE_TOP + 254, label: 'POST /charges   key idem_7f3a', tone: 'normal' },
  { from: 1, to: 0, y: LANE_TOP + 348, label: '200 OK — ch_1, from the store', tone: 'good' },
];

function KeyScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const stored = heldEmphasis(frame, 12 * FPS, 0.45, 16);
  const retry = heldEmphasis(frame, 18 * FPS, 0.4, 16);

  const storeY = LANE_TOP + 186;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'One key, made when the user tapped Pay'}
      </Label>
      <Lifelines bottom={LANE_TOP + 372} />
      <Messages messages={KEY_FIRST} opacity={1} />

      {/* The key store: the outcome, committed under the key itself. */}
      <g opacity={stored}>
        <rect
          x={LANES[1]!.x - 250}
          y={storeY - 24}
          width={500}
          height={48}
          rx={8}
          fill={withAlpha(palette.data, 0.16)}
          stroke={palette.data}
          strokeWidth={1.8}
        />
        <text
          x={LANES[1]!.x}
          y={storeY + 6}
          textAnchor="middle"
          fontSize={16}
          fill={palette.text}
          style={{ fontFamily: MONO_STACK }}
        >
          {'idem_7f3a → done, ch_1'}
        </text>
        {/* Two lines: on one line this copy runs into the Card network lifeline
            at x=1074. From x=902 at size 14 the ceiling is about 23 characters. */}
        <Label
          x={LANES[1]!.x + 262}
          y={storeY - 10}
          size={14}
          color={palette.textMuted}
          anchor="start"
        >
          {'the outcome,'}
        </Label>
        <Label
          x={LANES[1]!.x + 262}
          y={storeY + 10}
          size={14}
          color={palette.textMuted}
          anchor="start"
        >
          {'stored by key'}
        </Label>
      </g>

      <g opacity={retry}>
        <Messages messages={KEY_RETRY} opacity={1} />
        {/* The call that is not made. */}
        <Arrow
          from={{ x: LANES[1]!.x + 6, y: LANE_TOP + 300 }}
          to={{ x: LANES[2]!.x - 6, y: LANE_TOP + 300 }}
          progress={0.4}
          color={palette.textMuted}
          width={2}
          dashed
        />
        <Label
          x={(LANES[1]!.x + LANES[2]!.x) / 2}
          y={LANE_TOP + 285}
          size={15}
          weight={700}
          color={palette.ok}
        >
          {'key already seen — no second charge'}
        </Label>
      </g>

      <g opacity={retry}>
        <rect
          x={CONTENT.centreX - 240}
          y={LANE_TOP + 392}
          width={480}
          height={60}
          rx={10}
          fill={withAlpha(palette.ok, 0.12)}
          stroke={palette.ok}
          strokeWidth={2}
        />
        <Label x={CONTENT.centreX} y={LANE_TOP + 422} size={24} weight={700} color={palette.ok}>
          {'One charge. $40 taken.'}
        </Label>
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4
 * The window, against three retries that really happen. All three verdict
 * panels are drawn at frame 0; the cue moves emphasis to the two that fail.
 */
const AX_LEFT = 180;
const AX_RIGHT = 1180;
const AX_Y = CONTENT.top + 118;
const minuteX = (m: number) => AX_LEFT + (m / 60) * (AX_RIGHT - AX_LEFT);

const RETRIES = [
  { at: 1, name: 'Client retry', when: 'after 1 minute', short: true },
  { at: 12, name: 'Backoff retry', when: 'after 12 minutes', short: false },
  { at: 45, name: 'Dead-letter replay', when: 'after 45 minutes', short: false },
] as const;

const V_PANEL_W = 368;
const V_GAP = 24;
const V_LEFT = CONTENT.left + (CONTENT.right - CONTENT.left - (3 * V_PANEL_W + 2 * V_GAP)) / 2;
const V_TOP = CONTENT.top + 254;

function WindowScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const failures = heldEmphasis(frame, 6 * FPS, 0.45, 16);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'The window has to outlast the slowest retry'}
      </Label>

      {/* The axis and the two windows. */}
      <line
        x1={AX_LEFT}
        y1={AX_Y}
        x2={AX_RIGHT}
        y2={AX_Y}
        stroke={palette.border}
        strokeWidth={1.6}
      />
      <rect
        x={AX_LEFT}
        y={AX_Y - 26}
        width={minuteX(5) - AX_LEFT}
        height={52}
        rx={6}
        fill={withAlpha(palette.warn, 0.28)}
        stroke={palette.warn}
        strokeWidth={1.8}
      />
      <Label
        x={minuteX(5) + 10}
        y={AX_Y - 62}
        size={15}
        weight={700}
        color={palette.warn}
        anchor="start"
      >
        {'5-minute window ends here'}
      </Label>
      <rect
        x={AX_LEFT}
        y={AX_Y - 44}
        width={AX_RIGHT - AX_LEFT}
        height={88}
        rx={8}
        fill="none"
        stroke={palette.ok}
        strokeWidth={1.8}
      />
      <Label x={AX_RIGHT - 12} y={AX_Y - 60} size={15} weight={700} color={palette.ok} anchor="end">
        {'24-hour window runs off this axis'}
      </Label>
      {/* Ends just left of the axis origin: start-anchored at AX_LEFT the label
          runs under the leader dropping from the 1-minute tick at x = 197. */}
      <Label x={AX_LEFT - 6} y={AX_Y + 62} size={13} color={palette.textMuted} anchor="end" mono>
        {'0 min'}
      </Label>
      <Label x={AX_RIGHT} y={AX_Y + 62} size={13} color={palette.textMuted} anchor="end" mono>
        {'60 min'}
      </Label>

      {RETRIES.map((retry, i) => {
        const x = minuteX(retry.at);
        const inside = retry.at <= 5;
        return (
          <g key={retry.name} opacity={inside ? 1 : failures}>
            <line
              x1={x}
              y1={AX_Y - 44}
              x2={x}
              y2={AX_Y + 44}
              stroke={inside ? palette.ok : palette.danger}
              strokeWidth={2.4}
            />
            <circle cx={x} cy={AX_Y} r={7} fill={inside ? palette.ok : palette.danger} />
            <Arrow
              from={{ x, y: AX_Y + 48 }}
              to={{ x: V_LEFT + i * (V_PANEL_W + V_GAP) + V_PANEL_W / 2, y: V_TOP - 10 }}
              progress={1}
              color={palette.border}
              width={1.4}
              head={false}
            />
          </g>
        );
      })}

      {RETRIES.map((retry, i) => {
        const inside = retry.at <= 5;
        const x = V_LEFT + i * (V_PANEL_W + V_GAP);
        return (
          <g key={retry.name} opacity={inside ? 1 : failures}>
            <rect
              x={x}
              y={V_TOP}
              width={V_PANEL_W}
              height={276}
              rx={11}
              fill={withAlpha(inside ? palette.ok : palette.danger, 0.08)}
              stroke={inside ? palette.ok : palette.danger}
              strokeWidth={1.8}
            />
            <Label
              x={x + 22}
              y={V_TOP + 40}
              size={19}
              weight={700}
              color={palette.text}
              anchor="start"
            >
              {retry.name}
            </Label>
            <Label x={x + 22} y={V_TOP + 68} size={14} color={palette.textMuted} anchor="start">
              {retry.when}
            </Label>
            <line
              x1={x + 22}
              y1={V_TOP + 92}
              x2={x + V_PANEL_W - 22}
              y2={V_TOP + 92}
              stroke={palette.border}
              strokeWidth={1}
            />
            <Label x={x + 22} y={V_TOP + 134} size={14} color={palette.textMuted} anchor="start">
              {'with a 5-minute window'}
            </Label>
            <Label
              x={x + 22}
              y={V_TOP + 164}
              size={18}
              weight={700}
              color={inside ? palette.ok : palette.danger}
              anchor="start"
            >
              {inside ? 'deduplicated' : 'charged again'}
            </Label>
            <Label x={x + 22} y={V_TOP + 212} size={14} color={palette.textMuted} anchor="start">
              {'with a 24-hour window'}
            </Label>
            <Label
              x={x + 22}
              y={V_TOP + 242}
              size={18}
              weight={700}
              color={palette.ok}
              anchor="start"
            >
              {'deduplicated'}
            </Label>
          </g>
        );
      })}
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5 */
function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const { opacity, dy } = riseIn(frame, 2, 20, 18);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <g opacity={opacity} transform={`translate(0 ${dy})`}>
        <Label x={CONTENT.centreX} y={244} size={FONT.heading} color={palette.accent}>
          {'Two numbers, written down'}
        </Label>
        <Caption
          x={CONTENT.centreX}
          y={312}
          lines={['How long do you remember a key,', 'and how late can a retry arrive?']}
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

export default function Idempotency() {
  return (
    <LessonVideo title={title} eyebrow="Async Systems" cues={cues}>
      <Scene from={2.4} durationInSeconds={14} name="double-charge">
        <DoubleChargeScene />
      </Scene>

      <Scene from={16.4} durationInSeconds={18} name="safe-and-unsafe">
        <OperationsScene />
      </Scene>

      <Scene from={34.4} durationInSeconds={24} name="the-key">
        <KeyScene />
      </Scene>

      <Scene from={58.4} durationInSeconds={14} name="the-window">
        <WindowScene />
      </Scene>

      <Scene from={72.4} durationInSeconds={7.8} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
