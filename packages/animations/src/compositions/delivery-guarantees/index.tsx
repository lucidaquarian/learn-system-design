import { AbsoluteFill, useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  Client,
  DeliveryGuarantees,
  FONT,
  Label,
  Server,
  Stage,
  fadeIn,
  heldEmphasis,
  riseIn,
  usePalette,
  withAlpha,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CAPTION_BAND_HEIGHT, CONTENT, FPS, HEIGHT, WIDTH } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'At-Most, At-Least, Exactly-Once';
export const durationInFrames = narrationDuration(cues);
export { cues };

/* ------------------------------------------------------------------ scene 1
 * The ambiguity the whole lesson rests on, drawn as two worlds that produce
 * the same observation. Both are complete from frame 0, because the claim is
 * that they are indistinguishable and a viewer cannot compare one picture.
 */
const W_PANEL = 520;
const W_GAP = 48;
const W_LEFT = CONTENT.left + (CONTENT.right - CONTENT.left - (2 * W_PANEL + W_GAP)) / 2;
const W_TOP = CONTENT.top + 40;
const W_H = 350;

interface World {
  title: string;
  /** How far the outbound arrow gets, 0..1. */
  outbound: number;
  /** How far the acknowledgement gets. 0 means it was never sent. */
  ack: number;
  applied: boolean;
}

const WORLDS: readonly [World, World] = [
  { title: 'World A — the message never arrived', outbound: 0.55, ack: 0, applied: false },
  { title: 'World B — the acknowledgement was lost', outbound: 1, ack: 0.55, applied: true },
];

function AmbiguityScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  // Cue 3 (12.4s, i.e. 10s into the scene) is the punchline. It is held at
  // reduced emphasis from the first frame rather than withheld.
  const verdict = heldEmphasis(frame, 10 * FPS, 0.45, 16);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'Two worlds, and the sender cannot tell them apart'}
      </Label>

      {WORLDS.map((world, i) => {
        const x = W_LEFT + i * (W_PANEL + W_GAP);
        const midY = W_TOP + 140;
        const senderX = x + 96;
        const receiverX = x + W_PANEL - 104;
        return (
          <g key={world.title}>
            <rect
              x={x}
              y={W_TOP}
              width={W_PANEL}
              height={W_H}
              rx={12}
              fill={withAlpha(palette.border, 0.14)}
              stroke={palette.border}
              strokeWidth={1.5}
            />
            <Label
              x={x + 24}
              y={W_TOP + 32}
              size={17}
              weight={700}
              color={palette.text}
              anchor="start"
            >
              {world.title}
            </Label>

            <Client x={senderX} y={midY} label="Sender" width={92} height={66} />
            <Server
              x={receiverX}
              y={midY}
              label="Receiver"
              width={108}
              height={66}
              status={world.applied ? 'ok' : undefined}
            />

            <Arrow
              from={{ x: senderX + 54, y: midY - 14 }}
              to={{ x: receiverX - 60, y: midY - 14 }}
              progress={world.outbound}
              color={world.outbound < 1 ? palette.danger : palette.client}
              width={2.2}
            />
            {world.outbound < 1 ? (
              <Label
                x={senderX + 54 + (receiverX - 60 - senderX - 54) * world.outbound + 16}
                y={midY - 36}
                size={14}
                color={palette.danger}
                anchor="start"
              >
                {'lost'}
              </Label>
            ) : null}

            {world.applied ? (
              <>
                <Arrow
                  from={{ x: receiverX - 60, y: midY + 16 }}
                  to={{ x: senderX + 54, y: midY + 16 }}
                  progress={world.ack}
                  color={palette.danger}
                  width={2.2}
                />
                <Label
                  x={receiverX - 60 - (receiverX - 60 - senderX - 54) * world.ack - 16}
                  y={midY + 38}
                  size={14}
                  color={palette.danger}
                  anchor="end"
                >
                  {'ack lost'}
                </Label>
              </>
            ) : null}

            <Label
              x={x + W_PANEL / 2}
              y={W_TOP + W_H - 48}
              size={16}
              weight={600}
              color={world.applied ? palette.ok : palette.danger}
            >
              {world.applied ? 'Work was done' : 'Work was not done'}
            </Label>
          </g>
        );
      })}

      <g opacity={verdict}>
        <rect
          x={W_LEFT}
          y={W_TOP + W_H + 34}
          width={2 * W_PANEL + W_GAP}
          height={88}
          rx={10}
          fill={withAlpha(palette.accent, 0.1)}
          stroke={palette.accent}
          strokeWidth={2}
        />
        <Label
          x={CONTENT.centreX}
          y={W_TOP + W_H + 84}
          size={24}
          weight={700}
          color={palette.accent}
        >
          {'What the sender observes in both: no acknowledgement'}
        </Label>
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2
 * The widget, owned by m1a-api-design and reused unchanged. It runs its own
 * at-least-once pass: six messages, one lost acknowledgement, one duplicate.
 */
const DG_RUN = 150;

function RunScene() {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{ alignItems: 'center', justifyContent: 'center', paddingBottom: CAPTION_BAND_HEIGHT }}
    >
      <div style={{ width: 996, height: 544 }}>
        <DeliveryGuarantees presentation staticFrame={Math.min(frame, DG_RUN)} />
      </div>
    </AbsoluteFill>
  );
}

/* ------------------------------------------------------------------ scene 3
 * The three names as a table, and underneath, the chain the guarantee is
 * actually made of. Both are drawn at frame 0; the cue moves the emphasis
 * from the columns to the chain.
 */
const ROWS = [
  { label: 'Retries?', values: ['No', 'Yes, until acknowledged', 'Yes, until acknowledged'] },
  { label: 'Can lose a message', values: ['Yes', 'No', 'No'] },
  { label: 'Can apply it twice', values: ['No', 'Yes', 'No — the copy is discarded'] },
  { label: 'Bought where', values: ['The sender', 'The sender', 'The receiver'] },
  {
    label: 'Reach for it when',
    values: ['A sample is cheap', 'Nothing may be lost', 'A repeat would be seen'],
  },
] as const;

const COL_LABEL_X = 88;
const COL_X = [300, 596, 892] as const;
const COL_W = 288;
const HEAD_Y = CONTENT.top + 60;
const ROW_H = 52;
const CHAIN_Y = CONTENT.top + 408;

const HEADS = ['At most once', 'At least once', 'Effectively once'] as const;

const CHAIN = [
  { title: 'Producer', note: 'can append twice' },
  { title: 'Broker', note: 'can lose an acked write' },
  { title: 'Consumer', note: 'can reprocess a batch' },
  { title: 'Side effects', note: 'outside every guarantee' },
] as const;

function TableScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  // "Exactly-once delivery is not a third option" lands 6.1s in; "bought at
  // the receiver" 19.1s in. Every cell is on screen before either.
  const thirdColumn = heldEmphasis(frame, 6.1 * FPS, 0.5, 16);
  const chain = heldEmphasis(frame, 19.1 * FPS, 0.45, 16);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'Three names, two guarantees'}
      </Label>

      {HEADS.map((head, c) => {
        const accent = c === 2 ? palette.accent : c === 1 ? palette.ok : palette.warn;
        return (
          <g key={head} opacity={c === 2 ? thirdColumn : 1}>
            <rect
              x={COL_X[c]}
              y={HEAD_Y - 26}
              width={COL_W}
              height={ROW_H * ROWS.length + 72}
              rx={10}
              fill={withAlpha(accent, 0.06)}
              stroke={accent}
              strokeWidth={c === 2 ? 2 : 1.4}
            />
            <Label
              x={(COL_X[c] as number) + COL_W / 2}
              y={HEAD_Y + 2}
              size={21}
              weight={700}
              color={accent}
            >
              {head}
            </Label>
          </g>
        );
      })}

      {ROWS.map((row, r) => {
        const y = HEAD_Y + 44 + r * ROW_H;
        return (
          <g key={row.label}>
            <Label
              x={COL_LABEL_X}
              y={y + ROW_H / 2}
              size={16}
              weight={600}
              color={palette.textMuted}
              anchor="start"
            >
              {row.label}
            </Label>
            {row.values.map((value, c) => (
              <g key={c} opacity={c === 2 ? thirdColumn : 1}>
                <Label
                  x={(COL_X[c] as number) + COL_W / 2}
                  y={y + ROW_H / 2}
                  size={16}
                  color={palette.text}
                >
                  {value}
                </Label>
              </g>
            ))}
            <line
              x1={COL_LABEL_X}
              y1={y}
              x2={1184}
              y2={y}
              stroke={palette.border}
              strokeWidth={1}
              opacity={0.55}
            />
          </g>
        );
      })}

      {/* The chain. Four hops, each with its own way of breaking the promise. */}
      <g opacity={chain}>
        {CHAIN.map((hop, i) => {
          const w = 258;
          const x = COL_LABEL_X + i * (w + 22);
          const last = i === CHAIN.length - 1;
          const accent = last ? palette.danger : palette.route;
          return (
            <g key={hop.title}>
              <rect
                x={x}
                y={CHAIN_Y}
                width={w}
                height={72}
                rx={9}
                fill={withAlpha(accent, 0.1)}
                stroke={accent}
                strokeWidth={last ? 2.2 : 1.6}
              />
              <Label
                x={x + 18}
                y={CHAIN_Y + 28}
                size={17}
                weight={700}
                color={palette.text}
                anchor="start"
              >
                {hop.title}
              </Label>
              <Label
                x={x + 18}
                y={CHAIN_Y + 52}
                size={14}
                color={last ? palette.danger : palette.textMuted}
                anchor="start"
              >
                {hop.note}
              </Label>
              {i < CHAIN.length - 1 ? (
                <Arrow
                  from={{ x: x + w + 2, y: CHAIN_Y + 36 }}
                  to={{ x: x + w + 20, y: CHAIN_Y + 36 }}
                  progress={1}
                  color={palette.route}
                  width={1.6}
                  head={false}
                />
              ) : null}
            </g>
          );
        })}
        <Caption
          x={CONTENT.centreX}
          y={CHAIN_Y + 104}
          lines={['The weakest hop sets the guarantee, and the last hop is code you write']}
          size={17}
          color={palette.text}
        />
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4
 * The decision, as two priced columns. Complete at frame 0; the cue moves the
 * emphasis and then brings up the verdict.
 */
const COSTS: readonly { head: string; colour: 'danger' | 'warn'; items: readonly string[] }[] = [
  {
    head: 'What a duplicate costs',
    colour: 'danger',
    items: [
      'A second payout to a merchant',
      'A second notification at 3am',
      'A card charged twice',
      'A counter that drifts upward forever',
    ],
  },
  {
    head: 'What a loss costs',
    colour: 'warn',
    items: [
      'One missing sample in ten million',
      'A cursor position nobody reads',
      'An order that was never fulfilled',
      'A ledger that no longer balances',
    ],
  },
];

function ChoiceScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const second = heldEmphasis(frame, 4.1 * FPS, 0.5, 16);
  const verdict = heldEmphasis(frame, 9.5 * FPS, 0.4, 14);

  const panelW = 520;
  const gap = 48;
  const left = CONTENT.left + (CONTENT.right - CONTENT.left - (2 * panelW + gap)) / 2;
  const top = CONTENT.top + 40;
  const height = 396;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'Price both failures, then choose one'}
      </Label>

      {COSTS.map((column, i) => {
        const accent = column.colour === 'danger' ? palette.danger : palette.warn;
        const x = left + i * (panelW + gap);
        return (
          <g key={column.head} opacity={i === 1 ? second : 1}>
            <rect
              x={x}
              y={top}
              width={panelW}
              height={height}
              rx={12}
              fill={withAlpha(accent, 0.08)}
              stroke={accent}
              strokeWidth={2}
            />
            <Label x={x + 26} y={top + 38} size={22} weight={700} color={accent} anchor="start">
              {column.head}
            </Label>
            {column.items.map((item, r) => (
              <g key={item}>
                <rect x={x + 26} y={top + 86 + r * 70} width={3} height={30} rx={2} fill={accent} />
                <Label
                  x={x + 44}
                  y={top + 101 + r * 70}
                  size={17}
                  color={palette.text}
                  anchor="start"
                >
                  {item}
                </Label>
              </g>
            ))}
          </g>
        );
      })}

      <g opacity={verdict}>
        <Caption
          x={CONTENT.centreX}
          y={top + height + 52}
          lines={[
            'Pick the failure you can live with — then make the other one impossible at the receiver',
          ]}
          size={22}
          color={palette.accent}
        />
      </g>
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
          {'The only unacceptable answer'}
        </Label>
        <Caption
          x={CONTENT.centreX}
          y={312}
          lines={['“I am not sure which guarantee', 'this path actually has.”']}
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

export default function DeliveryGuaranteesLesson() {
  return (
    <LessonVideo title={title} eyebrow="Async Systems" cues={cues}>
      <Scene from={2.4} durationInSeconds={14} name="the-ambiguity">
        <AmbiguityScene />
      </Scene>

      <Scene from={16.4} durationInSeconds={18} name="at-least-once">
        <RunScene />
      </Scene>

      <Scene from={34.4} durationInSeconds={28} name="three-names">
        <TableScene />
      </Scene>

      <Scene from={62.4} durationInSeconds={14} name="the-choice">
        <ChoiceScene />
      </Scene>

      <Scene from={76.4} durationInSeconds={7.8} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
