import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  FONT,
  Label,
  MONO_STACK,
  Stage,
  heldEmphasis,
  usePalette,
  withAlpha,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CONTENT, FPS, HEIGHT, WIDTH } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Design a Ticket Booking System';
export const durationInFrames = narrationDuration(cues);
export { cues };

/** Scene-local emphasis: `atSeconds` is measured from the scene's own start. */
const seatBeat = (frame: number, atSeconds: number, rest = 0.45, duration = 16) =>
  heldEmphasis(frame, atSeconds * FPS, rest, duration);

/** Monospace line, used for the SQL that carries most of this lesson. */
function Mono({
  x,
  y,
  children,
  size = 18,
  colour,
  anchor = 'middle',
  weight = 400,
  opacity = 1,
}: {
  x: number;
  y: number;
  children: string;
  size?: number;
  colour: string;
  anchor?: 'start' | 'middle' | 'end';
  weight?: number;
  opacity?: number;
}) {
  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      fontSize={size}
      fontWeight={weight}
      fill={colour}
      opacity={opacity}
      style={{ fontFamily: MONO_STACK }}
    >
      {children}
    </text>
  );
}

/* ------------------------------------------------------------------ scene 1 */

/** The check-then-act gap, drawn on two lanes that share one timeline. */
function GapScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const writes = seatBeat(frame, 5.6, 0.3, 16);
  const verdict = seatBeat(frame, 11.6, 0.35, 16);

  const t0 = 240;
  const t1 = 1120;
  const at = (pct: number) => t0 + ((t1 - t0) * pct) / 100;

  const lanes = [
    { name: 'Ana', tone: palette.client, y: 206, read: 10, write: 62 },
    { name: 'Ben', tone: palette.compute, y: 306, read: 16, write: 74 },
  ] as const;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={84} size={FONT.heading} color={palette.textMuted}>
        {'Seat 14F, and the gap nobody wrote down'}
      </Label>

      {/* The shaded gap is drawn from the first frame: it is what the scene is about. */}
      <rect
        x={at(10)}
        y={168}
        width={at(74) - at(10)}
        height={190}
        rx={8}
        fill={withAlpha(palette.warn, 0.1)}
        stroke={palette.warn}
        strokeWidth={1.3}
        strokeDasharray="6 5"
      />
      <Label x={(at(10) + at(74)) / 2} y={150} size={17} weight={650} color={palette.warn}>
        {'check-then-act: both decisions are made inside this window'}
      </Label>

      <Label x={(at(10) + at(74)) / 2} y={262} size={17} color={palette.textMuted}>
        {'no lock is held, no error is raised, and the overlap is never detected'}
      </Label>

      {lanes.map((lane) => (
        <g key={lane.name}>
          <Label x={t0 - 56} y={lane.y + 5} size={20} anchor="end" weight={700} color={lane.tone}>
            {lane.name}
          </Label>
          <line x1={t0 - 40} y1={lane.y} x2={t1} y2={lane.y} stroke={lane.tone} strokeWidth={1.8} opacity={0.55} />

          <circle cx={at(lane.read)} cy={lane.y} r={7} fill={lane.tone} />
          <Mono x={at(lane.read) + 16} y={lane.y - 18} colour={lane.tone} size={16} anchor="start">
            {"SELECT -> 'available'"}
          </Mono>

          <g opacity={writes}>
            <circle cx={at(lane.write)} cy={lane.y} r={7} fill={palette.warn} />
            <Mono x={at(lane.write) - 16} y={lane.y - 18} colour={palette.warn} size={16} anchor="end">
              {"UPDATE -> 'held'"}
            </Mono>
          </g>
        </g>
      ))}

      <g opacity={verdict}>
        <line x1={CONTENT.left} y1={398} x2={CONTENT.right} y2={398} stroke={palette.border} strokeWidth={1.4} />
        <rect
          x={CONTENT.left}
          y={428}
          width={560}
          height={118}
          rx={12}
          fill={palette.surface}
          stroke={palette.danger}
          strokeWidth={1.6}
        />
        <Label x={344} y={460} size={19} weight={700} color={palette.danger}>
          {'The row afterwards'}
        </Label>
        <Mono x={344} y={494} colour={palette.textMuted} size={17}>
          {"14F  status='held'  held_by=Ben"}
        </Mono>
        <Label x={344} y={524} size={16} color={palette.textMuted}>
          {"Ana's claim was overwritten, not rejected"}
        </Label>

        <rect
          x={656}
          y={428}
          width={560}
          height={118}
          rx={12}
          fill={palette.surface}
          stroke={palette.warn}
          strokeWidth={1.6}
        />
        <Label x={936} y={460} size={19} weight={700} color={palette.warn}>
          {'What either side saw'}
        </Label>
        <Caption
          x={936}
          y={492}
          lines={['Two successful statements and no error.', 'The database did exactly what it was asked.']}
          size={16}
          color={palette.textMuted}
          lineHeight={1.5}
        />
      </g>

      <Label x={CONTENT.centreX} y={578} size={21} weight={650} color={palette.accent} opacity={verdict}>
        {'Lost updates are silent. That is what makes them expensive.'}
      </Label>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2 */

/** Fold the read into the write, and the two shapes of losing. */
function ConditionalScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const outcomes = seatBeat(frame, 5.5, 0.35, 16);
  const compare = seatBeat(frame, 11, 0.4, 16);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={84} size={FONT.heading} color={palette.textMuted}>
        {'One statement, and there is no gap to exploit'}
      </Label>

      <rect
        x={CONTENT.left}
        y={126}
        width={CONTENT.right - CONTENT.left}
        height={132}
        rx={12}
        fill={withAlpha(palette.accent, 0.08)}
        stroke={palette.accent}
        strokeWidth={1.7}
      />
      <Mono x={104} y={162} colour={palette.accent} size={19} anchor="start" weight={700}>
        {'UPDATE seats'}
      </Mono>
      <Mono x={104} y={190} colour={palette.text} size={19} anchor="start">
        {"   SET status = 'held', held_by = $user,"}
      </Mono>
      <Mono x={104} y={218} colour={palette.text} size={19} anchor="start">
        {"       hold_expires_at = now() + interval '10 minutes'"}
      </Mono>
      <Mono x={104} y={246} colour={palette.accent} size={19} anchor="start" weight={700}>
        {" WHERE id = '14F' AND status = 'available';"}
      </Mono>

      {[
        { rows: '1 row', verdict: 'the seat is yours', tone: palette.ok },
        { rows: '0 rows', verdict: 'somebody else got it, and you are told now', tone: palette.warn },
      ].map((outcome, i) => (
        <g key={outcome.rows} opacity={outcomes}>
          <rect
            x={CONTENT.left + i * 592}
            y={288}
            width={560}
            height={76}
            rx={10}
            fill={withAlpha(outcome.tone, 0.12)}
            stroke={outcome.tone}
            strokeWidth={1.6}
          />
          <Mono x={CONTENT.left + i * 592 + 24} y={318} colour={outcome.tone} size={20} anchor="start" weight={700}>
            {outcome.rows}
          </Mono>
          <Label
            x={CONTENT.left + i * 592 + 24}
            y={346}
            size={16}
            anchor="start"
            color={palette.textMuted}
          >
            {outcome.verdict}
          </Label>
        </g>
      ))}

      <g opacity={compare}>
        <line x1={CONTENT.left} y1={396} x2={CONTENT.right} y2={396} stroke={palette.border} strokeWidth={1.4} />
        <Label x={CONTENT.centreX} y={428} size={20} weight={650} color={palette.text}>
          {'The question is not which is correct. Both are.'}
        </Label>

        {[
          {
            title: 'Optimistic: the loser is told',
            tone: palette.ok,
            lines: ['No lock across thinking time, no', 'transaction left open, and a fast', 'answer when the seat has gone.'],
          },
          {
            title: 'Pessimistic: the loser waits',
            tone: palette.warn,
            lines: ['Right when the work between read', 'and write is long. Here it is nothing,', 'so a lock buys only a queue.'],
          },
        ].map((card, i) => (
          <g key={card.title}>
            <rect
              x={CONTENT.left + i * 592}
              y={452}
              width={560}
              height={128}
              rx={12}
              fill={palette.surface}
              stroke={card.tone}
              strokeWidth={1.5}
            />
            <Label x={CONTENT.left + i * 592 + 280} y={484} size={19} weight={700} color={card.tone}>
              {card.title}
            </Label>
            <Caption
              x={CONTENT.left + i * 592 + 280}
              y={516}
              lines={card.lines}
              size={16}
              color={palette.textMuted}
              lineHeight={1.5}
            />
          </g>
        ))}
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3 */

/** The hold as a state on the row, and expiry as a predicate. */
function HoldScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const predicate = seatBeat(frame, 6, 0.4, 16);
  const confirm = seatBeat(frame, 10, 0.4, 16);

  const states = [
    { id: 'available', x: 230, tone: palette.ok, sub: 'nobody holds it' },
    { id: 'held', x: 640, tone: palette.cache, sub: 'held_by, hold_expires_at' },
    { id: 'sold', x: 1050, tone: palette.data, sub: 'the ticket exists' },
  ] as const;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={84} size={FONT.heading} color={palette.textMuted}>
        {'A purchase takes minutes, so the hold is data'}
      </Label>

      {states.map((state) => (
        <g key={state.id}>
          <rect
            x={state.x - 125}
            y={150}
            width={250}
            height={88}
            rx={11}
            fill={withAlpha(state.tone, 0.15)}
            stroke={state.tone}
            strokeWidth={1.9}
          />
          <Mono x={state.x} y={188} colour={state.tone} size={21} weight={700}>
            {state.id}
          </Mono>
          <Label x={state.x} y={214} size={14} color={palette.textMuted}>
            {state.sub}
          </Label>
        </g>
      ))}

      <Arrow from={{ x: 360, y: 194 }} to={{ x: 510, y: 194 }} color={palette.textMuted} width={2} label="hold" />
      <Arrow from={{ x: 770, y: 194 }} to={{ x: 920, y: 194 }} color={palette.textMuted} width={2} label="confirm" />
      <Arrow
        from={{ x: 640, y: 244 }}
        to={{ x: 230, y: 244 }}
        via={[
          { x: 640, y: 292 },
          { x: 230, y: 292 },
        ]}
        color={palette.warn}
        width={2}
        label="expire or release"
      />

      <g opacity={predicate}>
        <rect
          x={CONTENT.left}
          y={336}
          width={560}
          height={150}
          rx={12}
          fill={palette.surface}
          stroke={palette.accent}
          strokeWidth={1.6}
        />
        <Label x={344} y={368} size={19} weight={700} color={palette.accent}>
          {'Expiry is a predicate, not a timer'}
        </Label>
        <Mono x={88} y={404} colour={palette.text} size={15} anchor="start">
          {"status = 'available'"}
        </Mono>
        <Mono x={88} y={428} colour={palette.text} size={15} anchor="start">
          {"  OR (status = 'held'"}
        </Mono>
        <Mono x={88} y={452} colour={palette.text} size={15} anchor="start">
          {'      AND hold_expires_at < now())'}
        </Mono>
        <Label x={344} y={476} size={15} color={palette.textMuted}>
          {'so a late sweeper costs nothing'}
        </Label>
      </g>

      <g opacity={confirm}>
        <rect
          x={656}
          y={336}
          width={560}
          height={150}
          rx={12}
          fill={palette.surface}
          stroke={palette.warn}
          strokeWidth={1.6}
        />
        <Label x={936} y={368} size={19} weight={700} color={palette.warn}>
          {'Confirmation is conditional too'}
        </Label>
        <Mono x={690} y={404} colour={palette.text} size={15} anchor="start">
          {"UPDATE ... SET status = 'sold'"}
        </Mono>
        <Mono x={690} y={428} colour={palette.text} size={15} anchor="start">
          {' WHERE held_by = $user'}
        </Mono>
        <Mono x={690} y={452} colour={palette.text} size={15} anchor="start">
          {'   AND hold_expires_at > now()'}
        </Mono>
        <Label x={936} y={476} size={15} color={palette.textMuted}>
          {'a payment at minute eleven sells nobody a seat'}
        </Label>
      </g>

      <Label x={CONTENT.centreX} y={544} size={21} weight={650} color={palette.accent} opacity={confirm}>
        {'The same gap reappears at the end of the flow, and closes the same way'}
      </Label>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4 */

/** The read path: a stale map, and the write as the only authority. */
function MapScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const authority = seatBeat(frame, 6, 0.4, 16);

  const cols = 24;
  const rows = 9;
  const cellW = 18;
  const cellH = 16;
  const mapX = 110;
  const mapY = 170;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={84} size={FONT.heading} color={palette.textMuted}>
        {'A hundred thousand people are watching, and none of them is buying yet'}
      </Label>

      {Array.from({ length: cols * rows }, (_, i) => {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const taken = (col * 7 + row * 5) % 11 < 4;
        return (
          <rect
            key={i}
            x={mapX + col * cellW}
            y={mapY + row * cellH}
            width={cellW - 4}
            height={cellH - 4}
            rx={2}
            fill={taken ? withAlpha(palette.textMuted, 0.4) : withAlpha(palette.ok, 0.55)}
          />
        );
      })}
      <Label x={mapX + (cols * cellW) / 2 - 7} y={mapY + rows * cellH + 30} size={17} color={palette.textMuted}>
        {'60,000 seats, regenerated every second or two'}
      </Label>

      <Arrow from={{ x: 570, y: 236 }} to={{ x: 690, y: 236 }} color={palette.edge} width={2} label="100k/s" />
      <rect
        x={700}
        y={198}
        width={220}
        height={76}
        rx={11}
        fill={withAlpha(palette.edge, 0.15)}
        stroke={palette.edge}
        strokeWidth={1.8}
      />
      <Label x={810} y={228} size={19} weight={650} color={palette.edge}>
        {'edge cache'}
      </Label>
      <Label x={810} y={254} size={14} color={palette.textMuted}>
        {'deliberately stale'}
      </Label>

      <Arrow from={{ x: 930, y: 236 }} to={{ x: 1040, y: 236 }} color={palette.textMuted} width={2} />
      <rect
        x={1050}
        y={198}
        width={150}
        height={76}
        rx={11}
        fill={withAlpha(palette.data, 0.15)}
        stroke={palette.data}
        strokeWidth={1.8}
      />
      <Label x={1125} y={228} size={18} weight={650} color={palette.data}>
        {'seats'}
      </Label>
      <Label x={1125} y={252} size={14} color={palette.textMuted}>
        {'the rows'}
      </Label>

      <g opacity={authority}>
        <line x1={CONTENT.left} y1={360} x2={CONTENT.right} y2={360} stroke={palette.border} strokeWidth={1.4} />
        {[
          {
            title: 'The map narrows the choice',
            tone: palette.ok,
            lines: ['A seat shown free that turns out to be', 'gone is a normal outcome, not an error.', 'Offer the nearest alternative.'],
          },
          {
            title: 'The write decides',
            tone: palette.accent,
            lines: ['Making the map accurate instead -', 'read-through, per-seat invalidation,', 'hold-on-hover - puts the audience', 'onto the contended rows.'],
          },
        ].map((card, i) => (
          <g key={card.title}>
            <rect
              x={CONTENT.left + i * 592}
              y={392}
              width={560}
              height={158}
              rx={12}
              fill={palette.surface}
              stroke={card.tone}
              strokeWidth={1.5}
            />
            <Label x={CONTENT.left + i * 592 + 280} y={424} size={19} weight={700} color={card.tone}>
              {card.title}
            </Label>
            <Caption
              x={CONTENT.left + i * 592 + 280}
              y={456}
              lines={card.lines}
              size={16}
              color={palette.textMuted}
              lineHeight={1.5}
            />
          </g>
        ))}
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5 */

const SEAT_ROOM: readonly string[] = [
  'Entry is ordered and recorded, so a refresh neither loses nor gains a place.',
  'It is enforced at the edge, by a token the purchase endpoints require.',
  'It is sized by the inventory on sale, never by what the servers can take.',
];

/** The arithmetic of a flash sale, and the gate it implies. */
function RoomScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const maths = seatBeat(frame, 6, 0.35, 16);
  const rules = seatBeat(frame, 11, 0.4, 16);

  const stages = [
    { label: 'arrive', value: '100,000', width: 820, tone: palette.danger },
    { label: 'admitted', value: '1,600', width: 170, tone: palette.cache },
    { label: 'seats', value: '1,000', width: 108, tone: palette.ok },
  ] as const;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={84} size={FONT.heading} color={palette.textMuted}>
        {'Ninety-nine per cent of these requests cannot succeed'}
      </Label>

      {stages.map((stage, i) => {
        const y = 144 + i * 86;
        return (
          <g key={stage.label}>
            <Label x={CONTENT.left} y={y + 26} size={18} anchor="start" color={palette.text}>
              {stage.label}
            </Label>
            <rect
              x={244}
              y={y}
              width={stage.width}
              height={52}
              rx={7}
              fill={withAlpha(stage.tone, 0.4)}
              stroke={stage.tone}
              strokeWidth={1.6}
            />
            <Label x={244 + stage.width + 16} y={y + 26} size={19} anchor="start" weight={700} color={stage.tone} mono>
              {stage.value}
            </Label>
          </g>
        );
      })}

      <g opacity={maths}>
        <rect
          x={CONTENT.left}
          y={414}
          width={560}
          height={132}
          rx={12}
          fill={palette.surface}
          stroke={palette.accent}
          strokeWidth={1.6}
        />
        <Label x={344} y={446} size={19} weight={700} color={palette.accent}>
          {'Where 1,600 comes from'}
        </Label>
        <Caption
          x={344}
          y={478}
          lines={['1,000 seats, a ten-minute hold and a', '60% conversion rate: that is what the', 'inventory can absorb, in total.']}
          size={16}
          color={palette.textMuted}
          lineHeight={1.5}
        />
      </g>

      <g opacity={rules}>
        <rect
          x={656}
          y={414}
          width={560}
          height={132}
          rx={12}
          fill={palette.surface}
          stroke={palette.ok}
          strokeWidth={1.6}
        />
        <Label x={936} y={446} size={19} weight={700} color={palette.ok}>
          {'What makes it a queue, not a lobby'}
        </Label>
        {SEAT_ROOM.map((rule, i) => (
          <Label key={rule} x={682} y={476 + i * 24} size={14} anchor="start" color={palette.textMuted}>
            {rule}
          </Label>
        ))}
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 6 */

const SEAT_OUTCOMES: readonly { at: number; title: string; verdict: string; lines: readonly string[] }[] = [
  {
    at: 0,
    title: 'Decline',
    verdict: 'release the hold now',
    lines: ['A definite answer from the provider.', 'The seat goes back immediately', 'and nothing is at risk.'],
  },
  {
    at: 5,
    title: 'Timeout or error',
    verdict: 'keep the hold, reconcile',
    lines: ['Not a failure - an unknown outcome', 'that may have succeeded. Releasing', 'here is how a seat sells twice.'],
  },
  {
    at: 10,
    title: 'Success, too late',
    verdict: 'refund, and say so',
    lines: ['The hold had lapsed and the seat may', 'be gone. Refund automatically rather', 'than confirm what you do not have.'],
  },
];

/** The saga, and the three answers a payment provider can give. */
function PaymentScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const steps = ['hold seat', 'authorise', 'confirm seat', 'capture'] as const;
  const tones = [palette.danger, palette.warn, palette.ok] as const;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={84} size={FONT.heading} color={palette.textMuted}>
        {'Two systems, no transaction, and three possible answers'}
      </Label>

      {steps.map((step, i) => {
        const w = 236;
        const x = CONTENT.left + i * (w + 56);
        return (
          <g key={step}>
            <rect
              x={x}
              y={134}
              width={w}
              height={64}
              rx={10}
              fill={withAlpha(palette.route, 0.15)}
              stroke={palette.route}
              strokeWidth={1.7}
            />
            <Label x={x + w / 2} y={172} size={18} weight={650} color={palette.route}>
              {step}
            </Label>
            {i < steps.length - 1 ? (
              <Arrow from={{ x: x + w + 6, y: 166 }} to={{ x: x + w + 50, y: 166 }} color={palette.textMuted} width={2} />
            ) : null}
          </g>
        );
      })}
      <Label x={CONTENT.centreX} y={228} size={16} color={palette.textMuted}>
        {'each step with a compensating action, and one idempotency key per hold'}
      </Label>

      {SEAT_OUTCOMES.map((outcome, i) => {
        const w = 368;  // 'Timeout or error' at 21px is the widest title: 180px
        const x = CONTENT.left + i * (w + 24);
        const tone = tones[i] as string;
        return (
          <g key={outcome.title} opacity={seatBeat(frame, outcome.at, 0.5, 16)}>
            <rect
              x={x}
              y={266}
              width={w}
              height={212}
              rx={12}
              fill={palette.surface}
              stroke={tone}
              strokeWidth={1.7}
            />
            <Label x={x + w / 2} y={302} size={21} weight={700} color={tone}>
              {outcome.title}
            </Label>
            <line x1={x + 36} y1={322} x2={x + w - 36} y2={322} stroke={palette.border} strokeWidth={1.2} />
            <Label x={x + w / 2} y={352} size={18} weight={650} color={palette.text}>
              {outcome.verdict}
            </Label>
            <Caption
              x={x + w / 2}
              y={394}
              lines={[...outcome.lines]}
              size={16}
              color={palette.textMuted}
              lineHeight={1.55}
            />
          </g>
        );
      })}

      <Label x={CONTENT.centreX} y={530} size={21} weight={650} color={palette.accent}>
        {'A design that treats uncertainty as failure sells the same seat twice'}
      </Label>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 7 */

function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const cards = [
    {
      title: 'Where is the check-then-act gap?',
      lines: ['Every booking system has one. Point at', 'the statement that closes it.'],
      tone: palette.warn,
    },
    {
      title: 'What does a payment timeout do?',
      lines: ['The answer shows whether the design', 'separates failure from uncertainty.'],
      tone: palette.ok,
    },
  ] as const;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={136} size={FONT.heading} color={palette.accent}>
        {'The two questions to ask'}
      </Label>

      {cards.map((card, i) => {
        const w = 560;
        const x = CONTENT.left + i * (w + 32);
        return (
          <g key={card.title} opacity={seatBeat(frame, 0.8 + i * 0.4, 0.3, 14)}>
            <rect
              x={x}
              y={198}
              width={w}
              height={214}
              rx={14}
              fill={palette.surface}
              stroke={card.tone}
              strokeWidth={1.6}
            />
            <Caption x={x + w / 2} y={252} lines={[card.title]} size={25} color={palette.text} lineHeight={1.35} />
            <line x1={x + 48} y1={300} x2={x + w - 48} y2={300} stroke={palette.border} strokeWidth={1.2} />
            <Caption
              x={x + w / 2}
              y={336}
              lines={[...card.lines]}
              size={18}
              color={palette.textMuted}
              lineHeight={1.55}
            />
          </g>
        );
      })}

      <Label x={CONTENT.centreX} y={498} size={19} color={palette.textMuted}>
        {'A seat is a physical place, and no refund produces a second one'}
      </Label>
    </Stage>
  );
}

export default function DesignTicketBooking() {
  return (
    <LessonVideo title={title} eyebrow="More Capstone Designs" cues={cues}>
      <Scene from={2.4} durationInSeconds={17.6} name="gap">
        <GapScene />
      </Scene>

      <Scene from={20} durationInSeconds={16} name="conditional">
        <ConditionalScene />
      </Scene>

      <Scene from={36} durationInSeconds={14} name="hold">
        <HoldScene />
      </Scene>

      <Scene from={50} durationInSeconds={12} name="map">
        <MapScene />
      </Scene>

      <Scene from={62} durationInSeconds={16} name="room">
        <RoomScene />
      </Scene>

      <Scene from={78} durationInSeconds={18} name="payment">
        <PaymentScene />
      </Scene>

      <Scene from={96} durationInSeconds={8.2} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
