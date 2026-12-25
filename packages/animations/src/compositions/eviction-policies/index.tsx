import { AbsoluteFill, useCurrentFrame } from 'remotion';
import {
  Caption,
  EVICTION_STEP_FRAMES,
  EVICTION_STREAMS,
  EvictionSimulator,
  FONT,
  Label,
  MONO_STACK,
  Stage,
  fadeIn,
  heldEmphasis,
  riseIn,
  usePalette,
  withAlpha,
  type EvictionPolicy,
  type EvictionWorkload,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CAPTION_BAND_HEIGHT, CONTENT, FPS, HEIGHT, WIDTH, stackTop } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'LRU, LFU, and Friends';
export const durationInFrames = narrationDuration(cues);
export { cues };

/* ------------------------------------------------------------------ scene 1
 * One cache, four answers. The slots and all four policy cards are drawn from
 * frame 0; the cue moves a ring onto the entry that policy would throw away.
 * Revealing a policy per cue would leave three quarters of the frame empty
 * under a heading that promises four.
 */
interface SlotState {
  key: string;
  used: number;
  seen: number;
  added: number;
}

const SLOTS: readonly SlotState[] = [
  { key: 'k1', used: 18, seen: 12, added: 1 },
  { key: 'k2', used: 20, seen: 3, added: 6 },
  { key: 'k3', used: 9, seen: 7, added: 2 },
  { key: 'k4', used: 19, seen: 1, added: 17 },
];

interface PolicyCard {
  name: string;
  bet: string[];
  /** Index into SLOTS, or null where the policy has no opinion. */
  victim: number | null;
  /** Seconds into the scene where the cue names this policy. */
  at: number;
}

const POLICY_CARDS: readonly PolicyCard[] = [
  { name: 'LRU', bet: ['Least recently used.', 'Recency predicts reuse.'], victim: 2, at: 11.6 },
  { name: 'LFU', bet: ['Least frequently used.', 'Popularity is stable.'], victim: 3, at: 17.6 },
  { name: 'FIFO', bet: ['Oldest resident goes.', 'A hit costs nothing.'], victim: 0, at: 23.6 },
  { name: 'Random', bet: ['Any entry goes.', 'No metadata at all.'], victim: null, at: 23.6 },
];

const SLOT_W = 230;
const SLOT_GAP = 20;
const SLOT_H = 136;
const SLOT_LEFT = (WIDTH - (SLOT_W * 4 + SLOT_GAP * 3)) / 2;
const SLOT_TOP = 136;
const CARD_H = 134;
const CARD_TOP = SLOT_TOP + SLOT_H + 70;
const slotX = (i: number) => SLOT_LEFT + i * (SLOT_W + SLOT_GAP);

function ChoiceScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const cardEmphasis = POLICY_CARDS.map((c) => heldEmphasis(frame, c.at * FPS, 0.45, 16));
  const ringFor = (slot: number) =>
    Math.max(
      ...POLICY_CARDS.map((c, i) => (c.victim === slot ? (cardEmphasis[i] as number) : 0)),
      0,
    );

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={62} size={FONT.heading} color={palette.textMuted}>
        {'The cache is full and k9 arrives. Which entry goes?'}
      </Label>
      <Label x={CONTENT.centreX} y={98} size={FONT.caption} color={palette.textMuted}>
        {'Nothing here can be computed from the future, so every policy guesses from the past'}
      </Label>

      {SLOTS.map((slot, i) => {
        const ring = ringFor(i);
        const picked = ring > 0.5;
        const tag = POLICY_CARDS.find((c) => c.victim === i);
        return (
          <g key={slot.key}>
            <rect
              x={slotX(i)}
              y={SLOT_TOP}
              width={SLOT_W}
              height={SLOT_H}
              rx={10}
              fill={withAlpha(picked ? palette.danger : palette.cache, 0.09)}
              stroke={picked ? palette.danger : palette.cache}
              strokeWidth={picked ? 2.5 : 1.5}
              opacity={picked ? 1 : 0.75}
            />
            <text
              x={slotX(i) + SLOT_W / 2}
              y={SLOT_TOP + 48}
              textAnchor="middle"
              fontSize={34}
              fontWeight={700}
              fill={palette.text}
              style={{ fontFamily: MONO_STACK }}
            >
              {slot.key}
            </text>
            <Caption
              x={slotX(i) + SLOT_W / 2}
              y={SLOT_TOP + 78}
              lines={[
                `last used: step ${slot.used}`,
                `times seen: ${slot.seen}`,
                `added: step ${slot.added}`,
              ]}
              size={14}
            />
            {tag ? (
              <Label
                x={slotX(i) + SLOT_W / 2}
                y={SLOT_TOP - 18}
                size={FONT.sublabel}
                weight={700}
                color={palette.danger}
                opacity={ring}
              >
                {`${tag.name} evicts this`}
              </Label>
            ) : null}
          </g>
        );
      })}

      <line
        x1={SLOT_LEFT}
        y1={524}
        x2={SLOT_LEFT + SLOT_W * 4 + SLOT_GAP * 3}
        y2={524}
        stroke={palette.border}
        strokeWidth={1.5}
      />
      <Caption
        x={CONTENT.centreX}
        y={554}
        lines={[
          'The unbeatable policy evicts whatever is wanted furthest in the future.',
          'It is called Belady\u2019s optimal algorithm, and it needs the one thing nobody has.',
        ]}
        size={16}
        opacity={heldEmphasis(frame, 5.6 * FPS)}
      />

      {POLICY_CARDS.map((card, i) => (
        <g key={card.name} opacity={cardEmphasis[i]}>
          <rect
            x={slotX(i)}
            y={CARD_TOP}
            width={SLOT_W}
            height={CARD_H}
            rx={10}
            fill={withAlpha(palette.accent, 0.06)}
            stroke={(cardEmphasis[i] as number) > 0.9 ? palette.accent : palette.border}
            strokeWidth={1.5}
          />
          <Label
            x={slotX(i) + 20}
            y={CARD_TOP + 34}
            size={22}
            weight={700}
            color={palette.text}
            anchor="start"
          >
            {card.name}
          </Label>
          <Caption x={slotX(i) + 20} y={CARD_TOP + 64} lines={card.bet} size={15} anchor="start" />
          <Label
            x={slotX(i) + 20}
            y={CARD_TOP + CARD_H - 20}
            size={FONT.sublabel}
            weight={700}
            color={palette.danger}
            anchor="start"
          >
            {card.victim === null
              ? 'evicts: any of them'
              : `evicts: ${(SLOTS[card.victim] as SlotState).key}`}
          </Label>
        </g>
      ))}
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2
 * One simulator, three runs. The stream, the slots and the comparison bars are
 * the same object throughout, so the runs are beats inside one scene rather
 * than three scenes that rebuild an identical layout.
 */
interface RunBeat {
  at: number;
  until: number;
  policy: EvictionPolicy;
  workload: EvictionWorkload;
}

const RUNS: readonly RunBeat[] = [
  { at: 0, until: 6.5, policy: 'lru', workload: 'hot' },
  { at: 6.5, until: 20, policy: 'lru', workload: 'scan' },
  { at: 20, until: 33, policy: 'lfu', workload: 'scan' },
];

function RunScene() {
  const frame = useCurrentFrame();
  const seconds = frame / FPS;

  let index = 0;
  for (let i = 0; i < RUNS.length; i += 1) {
    if (seconds >= (RUNS[i] as RunBeat).at) index = i;
  }
  const beat = RUNS[index] as RunBeat;

  // Each run is fitted to the beat it belongs to, so a stream always finishes
  // exactly as its narration does rather than stalling on the last request.
  const streamFrames = EVICTION_STREAMS[beat.workload].length * EVICTION_STEP_FRAMES;
  const beatFrames = Math.round((beat.until - beat.at) * FPS);
  const since = frame - Math.round(beat.at * FPS);
  const local = Math.min(streamFrames - 1, Math.floor((since * streamFrames) / beatFrames));

  return (
    <AbsoluteFill
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: 36,
        paddingBottom: CAPTION_BAND_HEIGHT,
      }}
    >
      <div style={{ width: 1010, height: 579 }}>
        <EvictionSimulator
          presentation
          staticFrame={local}
          policy={beat.policy}
          workload={beat.workload}
        />
      </div>
    </AbsoluteFill>
  );
}

/* ------------------------------------------------------------------ scene 3
 * What production actually runs. Four cards, complete at frame 0.
 */
interface Approximation {
  title: string;
  lines: string[];
  at: number;
}

const APPROXIMATIONS: readonly Approximation[] = [
  {
    title: 'Exact LRU is contended',
    lines: [
      'Every hit unlinks an entry and moves it to',
      'the head of a shared ordering, on the',
      'hottest path in the system.',
    ],
    at: 0,
  },
  {
    title: 'So: sample, do not sort',
    lines: [
      'Redis picks a handful of keys — five by',
      'default — and evicts the oldest of that',
      'sample. Most of the benefit, none of the lock.',
    ],
    at: 6.5,
  },
  {
    title: 'Or sweep a reference bit',
    lines: [
      'CLOCK, or second chance: one bit per entry',
      'and a hand going round. Page caches and',
      'buffer pools have run it for decades.',
    ],
    at: 6.5,
  },
  {
    title: 'And decide what to admit',
    lines: [
      'On a miss, ask whether the arriving value',
      'beats the one it would displace. A scan then',
      'admits nothing, so it evicts nothing.',
    ],
    at: 13,
  },
];

const A_W = 540;
const A_H = 168;
const A_GAP_X = 40;
const A_GAP_Y = 40;
const A_LEFT = (WIDTH - (A_W * 2 + A_GAP_X)) / 2;
const A_TOP = stackTop(2, A_H, A_GAP_Y) + 12;

function ApproximationScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={64} size={FONT.heading} color={palette.textMuted}>
        {'Nothing implements these exactly'}
      </Label>

      {APPROXIMATIONS.map((card, i) => {
        const x = A_LEFT + (i % 2) * (A_W + A_GAP_X);
        const y = A_TOP + Math.floor(i / 2) * (A_H + A_GAP_Y);
        const emphasis = heldEmphasis(frame, card.at * FPS, 0.45, 16);
        const accent = i === 0 ? palette.warn : i === 3 ? palette.ok : palette.accent;
        return (
          <g key={card.title} opacity={emphasis}>
            <rect
              x={x}
              y={y}
              width={A_W}
              height={A_H}
              rx={10}
              fill={withAlpha(accent, 0.07)}
              stroke={emphasis > 0.9 ? accent : palette.border}
              strokeWidth={emphasis > 0.9 ? 2 : 1.5}
            />
            <rect x={x} y={y + 16} width={3} height={A_H - 32} rx={2} fill={accent} />
            <Label x={x + 26} y={y + 40} size={20} weight={700} color={palette.text} anchor="start">
              {card.title}
            </Label>
            <Caption x={x + 26} y={y + 76} lines={card.lines} size={16} anchor="start" />
          </g>
        );
      })}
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
          {'A cache guesses twice'}
        </Label>
        <Caption
          x={CONTENT.centreX}
          y={312}
          lines={['Once when something arrives,', 'and once when something has to go.']}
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

export default function EvictionPolicies() {
  return (
    <LessonVideo title={title} eyebrow="Caching" cues={cues}>
      <Scene from={2.4} durationInSeconds={29.6} name="which-entry-goes">
        <ChoiceScene />
      </Scene>

      <Scene from={32} durationInSeconds={33} name="three-runs">
        <RunScene />
      </Scene>

      <Scene from={65} durationInSeconds={19.5} name="approximations">
        <ApproximationScene />
      </Scene>

      <Scene from={84.5} durationInSeconds={7.7} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
