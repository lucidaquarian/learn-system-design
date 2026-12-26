import { AbsoluteFill, useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  Database,
  FONT,
  Label,
  MONO_STACK,
  QuorumCalculator,
  Stage,
  heldEmphasis,
  usePalette,
  withAlpha,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CAPTION_BAND_HEIGHT, CONTENT, FPS, HEIGHT, WIDTH } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Quorums and Tunable Consistency';
export const durationInFrames = narrationDuration(cues);
export { cues };

const beat = (frame: number, atSeconds: number, rest = 0.42, duration = 16) =>
  heldEmphasis(frame, atSeconds * FPS, rest, duration);

/** Five replicas in a row, shared by three scenes. */
const REPLICAS = 5;
const replicaX = (i: number) => 240 + i * 200;

/** A bracket over or under a run of replicas. */
function Band({
  from,
  to,
  y,
  height,
  tone,
  text,
  opacity = 1,
}: {
  from: number;
  to: number;
  y: number;
  height: number;
  tone: string;
  text: string;
  opacity?: number;
}) {
  const x1 = replicaX(from) - 78;
  const x2 = replicaX(to) + 78;
  return (
    <g opacity={opacity}>
      <rect
        x={x1}
        y={y}
        width={x2 - x1}
        height={height}
        rx={9}
        fill={withAlpha(tone, 0.14)}
        stroke={tone}
        strokeWidth={1.7}
      />
      <Label x={(x1 + x2) / 2} y={y + height / 2} size={20} weight={650} color={tone}>
        {text}
      </Label>
    </g>
  );
}

/* ------------------------------------------------------------------ scene 1 */

const NUMBERS: readonly { key: string; title: string; lines: readonly string[] }[] = [
  { key: 'N', title: 'N = 5', lines: ['replicas hold', 'each key'] },
  { key: 'W', title: 'W', lines: ['must acknowledge', 'a write'] },
  { key: 'R', title: 'R', lines: ['must answer', 'a read'] },
];

/** The three numbers, and the hole they can leave between them. */
function ThreeNumbersScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  // Scene starts at 2.4s. The numbers land at 8s, the hole at 14s.
  const numbers = beat(frame, 5.6, 0.42, 16);
  const hole = beat(frame, 11.6, 0.3, 16);

  const cardW = 352;
  const gap = 28;
  const x0 = (WIDTH - (3 * cardW + 2 * gap)) / 2;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 8} size={FONT.heading} color={palette.textMuted}>
        {'No leader to ask, so the client chooses'}
      </Label>

      <Band
        from={0}
        to={1}
        y={110}
        height={34}
        tone={palette.data}
        text="W = 2 took the write"
        opacity={0.35 + 0.65 * hole}
      />
      {Array.from({ length: REPLICAS }, (_, i) => (
        <Database
          key={i}
          x={replicaX(i)}
          y={206}
          width={118}
          height={90}
          label={`replica ${i + 1}`}
          color={i < 2 ? palette.data : i > 2 ? palette.client : undefined}
          dimmed={i === 2}
        />
      ))}
      <Band
        from={3}
        to={4}
        y={274}
        height={34}
        tone={palette.client}
        text="R = 2 answer the read"
        opacity={0.35 + 0.65 * hole}
      />

      <Label
        x={CONTENT.centreX}
        y={344}
        size={23}
        weight={700}
        color={palette.danger}
        opacity={0.3 + 0.7 * hole}
      >
        {'No replica in common, so the read can miss the write entirely'}
      </Label>

      {NUMBERS.map((item, i) => {
        const x = x0 + i * (cardW + gap);
        return (
          <g key={item.key} opacity={0.42 + 0.58 * numbers}>
            <rect
              x={x}
              y={386}
              width={cardW}
              height={158}
              rx={12}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.5}
            />
            <text
              x={x + cardW / 2}
              y={432}
              textAnchor="middle"
              fontSize={34}
              fontWeight={700}
              fill={palette.accent}
              style={{ fontFamily: MONO_STACK }}
            >
              {item.title}
            </text>
            <Caption
              x={x + cardW / 2}
              y={470}
              lines={[...item.lines]}
              size={19}
              color={palette.text}
              lineHeight={1.5}
            />
          </g>
        );
      })}

      <Label x={CONTENT.centreX} y={578} size={19} color={palette.textMuted}>
        {'Chosen per request, not once per cluster'}
      </Label>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2 */

interface PresetBeat {
  at: number;
  preset: string;
}

/**
 * Three settings of one diagram, so it is one `<Scene>`.
 *
 * Only the bands and the version chips change between the beats; the five
 * replicas underneath never move. Cutting between three scenes would rebuild
 * the row three times to make three captions.
 */
const PRESET_BEATS: readonly PresetBeat[] = [
  // 20-38.5s: the overlap rule, and the default quorum.
  { at: 0, preset: 'quorum' },
  // 38.5-51.5s: two and two, which is not a quorum.
  { at: 18.5, preset: 'trap' },
  // 51.5-64s: write to all, read from one.
  { at: 31.5, preset: 'read-fast' },
];

function PresetScene() {
  const frame = useCurrentFrame();
  const seconds = frame / FPS;

  let index = 0;
  for (let i = 0; i < PRESET_BEATS.length; i += 1) {
    if (seconds >= (PRESET_BEATS[i] as PresetBeat).at) index = i;
  }
  const current = PRESET_BEATS[index] as PresetBeat;

  return (
    <AbsoluteFill
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: 8,
        paddingBottom: CAPTION_BAND_HEIGHT - 26,
      }}
    >
      <div style={{ width: 1180, height: 641 }}>
        <QuorumCalculator
          presentation
          staticFrame={frame - Math.round(current.at * FPS)}
          preset={current.preset}
        />
      </div>
    </AbsoluteFill>
  );
}

/* ------------------------------------------------------------------ scene 3 */

const REPAIRS: readonly { title: string; lines: readonly string[] }[] = [
  { title: 'Read repair', lines: ['A read finds an old version', 'and writes the new one back.'] },
  { title: 'Anti-entropy', lines: ['A background pass compares', 'replicas and copies the gaps.'] },
  { title: 'Hinted handoff', lines: ['Another node takes the write', 'and delivers it later.'] },
];

/** How replicas catch up, and what a sloppy quorum does with the third one. */
function RepairScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  // Scene starts at 64s. Sloppy lands at 70s, the lost guarantee at 77s.
  const SLOPPY = 6;
  const LOST = 13;
  const sloppy = beat(frame, SLOPPY, 0.35, 16);
  const lost = beat(frame, LOST, 0.3, 16);
  const sloppyOn = seconds >= SLOPPY;

  const cardW = 352;
  const gap = 28;
  const x0 = (WIDTH - (3 * cardW + 2 * gap)) / 2;
  const hintX = 1046;
  const rowY = 186;
  // The five owners are packed to the left so the hint holder sits clear of
  // them: the arrow must not cross replica 5 on its way out.
  const ownerX = (i: number) => 152 + i * 162;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 6} size={FONT.heading} color={palette.textMuted}>
        {'Replica 4 is down. The write still has to go somewhere'}
      </Label>

      {Array.from({ length: REPLICAS }, (_, i) => {
        const down = i === 3;
        return (
          <g key={i}>
            <Database
              x={ownerX(i)}
              y={rowY}
              width={104}
              height={84}
              label={`replica ${i + 1}`}
              status={down ? 'danger' : undefined}
              dimmed={down}
            />
          </g>
        );
      })}

      {/* The hint holder is outlined from the first frame, so the reveal fills
          a slot the viewer is already looking at. */}
      <rect
        x={hintX - 102}
        y={rowY - 54}
        width={204}
        height={132}
        rx={12}
        fill={sloppyOn ? withAlpha(palette.warn, 0.1) : 'none'}
        stroke={palette.warn}
        strokeWidth={1.7}
        strokeDasharray={sloppy > 0.9 ? undefined : '9 7'}
        opacity={0.45 + 0.55 * sloppy}
      />
      <Label
        x={hintX}
        y={rowY - 30}
        size={16}
        weight={650}
        color={palette.warn}
        opacity={0.45 + 0.55 * sloppy}
      >
        {'node 9'}
      </Label>
      <Label
        x={hintX}
        y={rowY + 2}
        size={17}
        weight={600}
        color={palette.warn}
        opacity={0.45 + 0.55 * sloppy}
      >
        {'holds a hint'}
      </Label>
      <Label
        x={hintX}
        y={rowY + 34}
        size={15}
        color={palette.textMuted}
        opacity={0.45 + 0.55 * sloppy}
      >
        {'does not own the key'}
      </Label>
      {/* Routed above the row: a straight line from replica 4 would run
          through replica 5 on its way to the hint holder. */}
      <Arrow
        from={{ x: ownerX(3), y: rowY - 52 }}
        to={{ x: hintX - 108, y: rowY - 52 }}
        color={palette.warn}
        width={2}
        opacity={0.35 + 0.65 * sloppy}
      />
      <Label
        x={(ownerX(3) + hintX - 108) / 2}
        y={rowY - 72}
        size={15}
        weight={600}
        color={palette.warn}
        opacity={0.35 + 0.65 * sloppy}
      >
        {'write redirected'}
      </Label>
      <Label x={ownerX(2)} y={rowY + 80} size={16} color={palette.textMuted}>
        {'the five replicas that own this key'}
      </Label>

      <Label
        x={CONTENT.centreX}
        y={300}
        size={22}
        weight={700}
        color={palette.danger}
        opacity={0.28 + 0.72 * lost}
      >
        {'A read of the five owners can complete without ever seeing that write'}
      </Label>

      {REPAIRS.map((item, i) => {
        const x = x0 + i * (cardW + gap);
        const lit = i === 2 ? 0.42 + 0.58 * sloppy : 1;
        return (
          <g key={item.title} opacity={lit}>
            <rect
              x={x}
              y={340}
              width={cardW}
              height={172}
              rx={12}
              fill={palette.surface}
              stroke={i === 2 && sloppyOn ? palette.warn : palette.border}
              strokeWidth={1.5}
            />
            <Label x={x + cardW / 2} y={380} size={22} weight={650} color={palette.text}>
              {item.title}
            </Label>
            <Caption
              x={x + cardW / 2}
              y={422}
              lines={[...item.lines]}
              size={17}
              color={palette.textMuted}
              lineHeight={1.5}
            />
          </g>
        );
      })}

      <Caption
        x={CONTENT.centreX}
        y={560}
        lines={['A sloppy quorum counts that hint toward W, and buys write availability with it.']}
        size={21}
        color={palette.text}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4 */

/** Two writes, two quorums, and no order between them. */
function RaceScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const VERDICT = 2.5;
  const verdict = beat(frame, VERDICT, 0.35, 16);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 8} size={FONT.heading} color={palette.textMuted}>
        {'Two writes, and both of them reach a quorum'}
      </Label>

      <Band from={0} to={2} y={128} height={38} tone={palette.data} text="write x = red, W = 3" />
      {Array.from({ length: REPLICAS }, (_, i) => (
        <Database
          key={i}
          x={replicaX(i)}
          y={244}
          width={118}
          height={92}
          label={`replica ${i + 1}`}
          color={i === 2 ? palette.warn : i < 2 ? palette.data : palette.edge}
          highlight={i === 2 ? 1 : 0}
        />
      ))}
      <Label x={replicaX(2)} y={330} size={16} weight={650} color={palette.warn}>
        {'holds both'}
      </Label>
      <Band from={2} to={4} y={356} height={38} tone={palette.edge} text="write x = blue, W = 3" />

      <Caption
        x={CONTENT.centreX}
        y={452}
        lines={[
          'Both writes were acknowledged. Both satisfy R + W > N.',
          'Nothing in the quorum rule says which one is newer.',
        ]}
        size={24}
        color={palette.text}
        lineHeight={1.5}
        opacity={0.3 + 0.7 * verdict}
      />
      <Label
        x={CONTENT.centreX}
        y={548}
        size={21}
        weight={650}
        color={palette.danger}
        opacity={0.3 + 0.7 * verdict}
      >
        {'The conflict rule decides, not the arithmetic'}
      </Label>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5 */

function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={240} size={FONT.heading} color={palette.accent}>
        {'Read the configuration as a sentence'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={304}
        lines={[
          'How many machines can be down before this stops?',
          'Can a read miss a write that was acknowledged?',
          'And when two writes race, who decides?',
        ]}
        size={31}
        color={palette.text}
        lineHeight={1.45}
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

export default function Quorums() {
  return (
    <LessonVideo title={title} eyebrow="Distributed Theory" cues={cues}>
      <Scene from={2.4} durationInSeconds={17.6} name="three-numbers">
        <ThreeNumbersScene />
      </Scene>

      <Scene from={20} durationInSeconds={44} name="presets">
        <PresetScene />
      </Scene>

      <Scene from={64} durationInSeconds={19.5} name="repair">
        <RepairScene />
      </Scene>

      <Scene from={83.5} durationInSeconds={6.5} name="race">
        <RaceScene />
      </Scene>

      <Scene from={90} durationInSeconds={7.7} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
