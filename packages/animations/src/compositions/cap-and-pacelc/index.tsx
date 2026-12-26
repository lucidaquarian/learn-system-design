import { AbsoluteFill, useCurrentFrame } from 'remotion';
import {
  Arrow,
  CapTriangle,
  Caption,
  Client,
  Database,
  FONT,
  Label,
  MONO_STACK,
  Stage,
  clamp01,
  heldEmphasis,
  usePalette,
  withAlpha,
  type CapNetwork,
  type CapPriority,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CAPTION_BAND_HEIGHT, CONTENT, FPS, HEIGHT, WIDTH } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'CAP and PACELC';
export const durationInFrames = narrationDuration(cues);
export { cues };

/** Scene-local emphasis: on screen from frame 0, foreground on its cue. */
const beat = (frame: number, atSeconds: number, rest = 0.42, duration = 16) =>
  heldEmphasis(frame, atSeconds * FPS, rest, duration);

/* ------------------------------------------------------------------ scene 1 */

/**
 * The incident, and the only two answers to it.
 *
 * Both regions, the link and the pair of answer slots are drawn from the first
 * frame; the cue cuts the link and then fills the slots in. An earlier version
 * revealed the answers one cue at a time and spent eight seconds as two region
 * boxes over an empty lower half.
 */
function PartitionScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  // Seconds from the start of this scene. Narration: 2.4s absolute.
  const CUT = 5.6;
  const ASK = 11.1;
  const ANSWERS = 17.1;

  const cut = seconds >= CUT;
  const cutIn = beat(frame, CUT, 0, 10);
  const ask = beat(frame, ASK, 0.3, 14);
  const answers = beat(frame, ANSWERS, 0.4, 16);

  const regionW = 496;
  const regionY = 108;
  const regionH = 222;
  const westX = CONTENT.left;
  const eastX = CONTENT.right - regionW;
  const linkY = regionY + 136;

  const region = (x: number, name: string, tint: string, value: string, note: string) => (
    <g>
      <rect
        x={x}
        y={regionY}
        width={regionW}
        height={regionH}
        rx={14}
        fill={withAlpha(tint, 0.07)}
        stroke={tint}
        strokeWidth={1.6}
      />
      {/* A 16px caption rather than Region's own 12px corner one: the two region
          names are what this scene is about, not an annotation on it. */}
      <Label x={x + 18} y={regionY + 24} size={16} weight={650} color={tint} anchor="start">
        {name}
      </Label>
      <Client x={x + regionW * 0.26} y={regionY + 72} width={104} height={76} label="client" />
      <Database
        x={x + regionW * 0.72}
        y={linkY}
        width={104}
        height={80}
        label={value}
        highlight={0}
      />
      <Label x={x + regionW * 0.26} y={regionY + 164} size={17} weight={600} color={palette.text}>
        {note}
      </Label>
    </g>
  );

  const card = (x: number, headline: string, tone: string, lines: readonly string[]) => (
    <g>
      <rect
        x={x}
        y={372}
        width={420}
        height={184}
        rx={12}
        fill={palette.surface}
        stroke={tone}
        strokeWidth={1.4 + 0.8 * answers}
        opacity={0.55 + 0.45 * answers}
      />
      <text
        x={x + 210}
        y={424}
        textAnchor="middle"
        fontSize={30}
        fontWeight={700}
        fill={tone}
        opacity={answers}
        style={{ fontFamily: MONO_STACK }}
      >
        {headline}
      </text>
      <Caption
        x={x + 210}
        y={468}
        lines={[...lines]}
        size={19}
        color={palette.text}
        lineHeight={1.5}
        opacity={answers}
      />
    </g>
  );

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 22} size={FONT.heading} color={palette.textMuted}>
        {'One value, two regions'}
      </Label>

      {region(westX, 'Region west', palette.route, 'x = 2', 'wrote x = 2')}
      {region(eastX, 'Region east', palette.edge, 'x = 1', cut ? 'read x = ?' : 'read x')}

      {cut ? null : (
        <Arrow
          from={{ x: westX + regionW, y: linkY }}
          to={{ x: eastX, y: linkY }}
          color={palette.data}
          width={2.4}
          bidirectional
          opacity={0.95}
        />
      )}
      {cut ? (
        <g opacity={cutIn}>
          {/* Two stubs, so the break reads as a gap in the middle rather than
              as a line coming from one side only. */}
          <line
            x1={westX + regionW}
            y1={linkY}
            x2={CONTENT.centreX - 34}
            y2={linkY}
            stroke={palette.danger}
            strokeWidth={2.4}
            opacity={0.6}
          />
          <line
            x1={CONTENT.centreX + 34}
            y1={linkY}
            x2={eastX}
            y2={linkY}
            stroke={palette.danger}
            strokeWidth={2.4}
            opacity={0.6}
          />
          <line
            x1={CONTENT.centreX - 15}
            y1={linkY - 15}
            x2={CONTENT.centreX + 15}
            y2={linkY + 15}
            stroke={palette.danger}
            strokeWidth={3.6}
            strokeLinecap="round"
          />
          <line
            x1={CONTENT.centreX + 15}
            y1={linkY - 15}
            x2={CONTENT.centreX - 15}
            y2={linkY + 15}
            stroke={palette.danger}
            strokeWidth={3.6}
            strokeLinecap="round"
          />
          <Label x={CONTENT.centreX} y={linkY - 42} size={17} weight={650} color={palette.danger}>
            {'link down'}
          </Label>
        </g>
      ) : (
        <Label x={CONTENT.centreX} y={linkY - 36} size={16} color={palette.textMuted}>
          {'replication'}
        </Label>
      )}

      <Label
        x={CONTENT.centreX}
        y={350}
        size={19}
        weight={600}
        color={palette.text}
        opacity={0.35 + 0.65 * ask}
      >
        {'East has two options, and both of them are wrong'}
      </Label>

      {card(200, 'x = 1', palette.warn, ['Answer with the old value.', 'The balance is stale.'])}
      {card(660, 'error', palette.danger, [
        'Refuse to answer at all.',
        'The data is fine; the user is not served.',
      ])}
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2 */

const LETTERS: readonly { key: string; word: string; lines: readonly string[] }[] = [
  {
    key: 'C',
    word: 'Consistency',
    lines: ['Every read reflects the', 'most recent completed write.'],
  },
  {
    key: 'A',
    word: 'Availability',
    lines: ['Every request to a working', 'node gets a non-error reply.'],
  },
  {
    key: 'P',
    word: 'Partition tolerance',
    lines: ['The network drops messages', 'between nodes, arbitrarily.'],
  },
];

/** The three letters, and which of them is not a choice. */
function LettersScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  // Narration: 25.5s absolute, "partition tolerance is not a property".
  const EVENT = 1.4;
  const event = beat(frame, EVENT, 0.3, 16);

  const cardW = 352;
  const gap = 28;
  const x0 = (WIDTH - (3 * cardW + 2 * gap)) / 2;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 22} size={FONT.heading} color={palette.textMuted}>
        {'Three words, and only two of them are choices'}
      </Label>

      {LETTERS.map((letter, i) => {
        const isP = letter.key === 'P';
        const tone = isP ? palette.danger : palette.text;
        const x = x0 + i * (cardW + gap);
        return (
          <g key={letter.key} opacity={isP ? 0.45 + 0.55 * event : 1}>
            <rect
              x={x}
              y={150}
              width={cardW}
              height={286}
              rx={12}
              fill={palette.surface}
              stroke={isP ? palette.danger : palette.border}
              strokeWidth={isP ? 1.6 + event : 1.5}
            />
            <text
              x={x + cardW / 2}
              y={236}
              textAnchor="middle"
              fontSize={78}
              fontWeight={700}
              fill={tone}
              style={{ fontFamily: MONO_STACK }}
            >
              {letter.key}
            </text>
            <Label x={x + cardW / 2} y={288} size={23} weight={650} color={tone}>
              {letter.word}
            </Label>
            <Caption
              x={x + cardW / 2}
              y={330}
              lines={[...letter.lines]}
              size={17}
              color={palette.textMuted}
              lineHeight={1.5}
            />
          </g>
        );
      })}

      {/* The verdict sits in a slot that is outlined from the first frame. */}
      <rect
        x={x0}
        y={466}
        width={3 * cardW + 2 * gap}
        height={92}
        rx={12}
        fill={event > 0.5 ? withAlpha(palette.danger, 0.08) : 'none'}
        stroke={palette.danger}
        strokeWidth={1.8}
        strokeDasharray={event > 0.92 ? undefined : '9 7'}
        opacity={0.45 + 0.55 * event}
      />
      <Caption
        x={CONTENT.centreX}
        y={502}
        lines={[
          'A partition is an event, not a design option. A fibre is cut and it happens to you.',
          'All you choose is what a node does the moment it cannot reach its peers.',
        ]}
        size={20}
        color={palette.text}
        lineHeight={1.5}
        opacity={0.35 + 0.65 * event}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3 */

interface CornerBeat {
  /** Seconds from the start of this scene. */
  at: number;
  network: CapNetwork;
  priority: CapPriority;
  headline: string;
}

/**
 * One diagram across four beats, so it is one `<Scene>`.
 *
 * Split into four, the video would cut to a freshly built pair of regions on
 * every beat — and three of the four beats change only which corner is lit,
 * which is precisely the "redrew an identical diagram to swap a caption"
 * defect D-028 records.
 */
const CORNER_BEATS: readonly CornerBeat[] = [
  { at: 0, network: 'healthy', priority: 'consistency', headline: 'Healthy: have both' },
  { at: 6.5, network: 'healthy', priority: 'speed', headline: 'Healthy: prefer latency' },
  { at: 19.5, network: 'partitioned', priority: 'consistency', headline: 'Partitioned: refuse' },
  {
    at: 32.5,
    network: 'partitioned',
    priority: 'speed',
    headline: 'Partitioned: answer alone',
  },
];

/** Frames the headline takes to clear, and to return on the next beat. */
const BEAT_TEXT = 8;

function CornersScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  let index = 0;
  for (let i = 0; i < CORNER_BEATS.length; i += 1) {
    if (seconds >= (CORNER_BEATS[i] as CornerBeat).at) index = i;
  }
  const current = CORNER_BEATS[index] as CornerBeat;
  const next = CORNER_BEATS[index + 1];

  const sinceBeat = frame - Math.round(current.at * FPS);
  const untilNext = next ? Math.round(next.at * FPS) - frame : Number.POSITIVE_INFINITY;
  const headline = clamp01(Math.min(sinceBeat / BEAT_TEXT, untilNext / BEAT_TEXT, 1));

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'flex-start', paddingTop: 22 }}>
        <div
          style={{
            opacity: headline,
            fontSize: 26,
            fontWeight: 700,
            color: current.network === 'partitioned' ? palette.danger : palette.ok,
          }}
        >
          {current.headline}
        </div>
      </AbsoluteFill>

      <AbsoluteFill
        style={{
          alignItems: 'center',
          justifyContent: 'center',
          paddingTop: 44,
          paddingBottom: CAPTION_BAND_HEIGHT - 16,
        }}
      >
        <div style={{ width: 1096, height: 596 }}>
          <CapTriangle
            presentation
            staticFrame={frame - Math.round(current.at * FPS)}
            network={current.network}
            priority={current.priority}
          />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
}

/* ------------------------------------------------------------------ scene 4 */

interface Quadrant {
  letters: string;
  row: 0 | 1;
  col: 0 | 1;
  systems: readonly string[];
}

const QUADRANTS: readonly Quadrant[] = [
  { letters: 'PC', row: 0, col: 0, systems: ['etcd, ZooKeeper', 'HBase, Spanner'] },
  { letters: 'PA', row: 0, col: 1, systems: ['Cassandra, Riak', 'DynamoDB'] },
  { letters: 'EC', row: 1, col: 0, systems: ['Spanner strong reads', 'quorum reads'] },
  { letters: 'EL', row: 1, col: 1, systems: ['read replicas', 'Cassandra at ONE'] },
];

/** PACELC as a grid, and the note that a row is a default rather than a fact. */
function PacelcScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  // Narration: 77.5s absolute; "tunable per request" lands at 84.0s.
  const TUNABLE = 6.5;
  const tunable = beat(frame, TUNABLE, 0.35, 16);

  const cellW = 412;
  const cellH = 164;
  const gap = 22;
  const gridX = 318;
  const gridY = 188;
  const cellX = (col: number) => gridX + col * (cellW + gap);
  const cellY = (row: number) => gridY + row * (cellH + gap);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <text
        x={CONTENT.centreX}
        y={CONTENT.top + 24}
        textAnchor="middle"
        fontSize={25}
        fontWeight={700}
        fill={palette.text}
        style={{ fontFamily: MONO_STACK }}
      >
        {'if (P) then A or C, else L or C'}
      </text>

      <Label x={cellX(0) + cellW / 2} y={164} size={19} weight={650} color={palette.accent}>
        {'Choose consistency'}
      </Label>
      <Label x={cellX(1) + cellW / 2} y={164} size={19} weight={650} color={palette.accent}>
        {'Choose the other thing'}
      </Label>

      {QUADRANTS.map((q) => {
        const lit = q.row === 0 ? palette.danger : palette.ok;
        return (
          <g key={q.letters}>
            <rect
              x={cellX(q.col)}
              y={cellY(q.row)}
              width={cellW}
              height={cellH}
              rx={12}
              fill={palette.surface}
              stroke={lit}
              strokeWidth={1.6}
            />
            <text
              x={cellX(q.col) + 34}
              y={cellY(q.row) + 62}
              fontSize={42}
              fontWeight={700}
              fill={lit}
              style={{ fontFamily: MONO_STACK }}
            >
              {q.letters}
            </text>
            <Caption
              x={cellX(q.col) + cellW - 28}
              y={cellY(q.row) + 54}
              lines={[...q.systems]}
              size={19}
              anchor="end"
              color={palette.text}
              lineHeight={1.5}
            />
            <Label
              x={cellX(q.col) + 34}
              y={cellY(q.row) + 118}
              size={16}
              anchor="start"
              color={palette.textMuted}
            >
              {q.row === 0
                ? q.col === 0
                  ? 'minority side refuses'
                  : 'both sides serve, and diverge'
                : q.col === 0
                  ? 'confirm before answering'
                  : 'answer from the nearest copy'}
            </Label>
          </g>
        );
      })}

      {/* Row labels, left of the grid. */}
      <Label x={gridX - 28} y={cellY(0) + cellH / 2} size={23} weight={650} anchor="end">
        {'During a partition'}
      </Label>
      <Label x={gridX - 28} y={cellY(1) + cellH / 2} size={23} weight={650} anchor="end">
        {'Else'}
      </Label>

      <Caption
        x={CONTENT.centreX}
        y={HEIGHT - CAPTION_BAND_HEIGHT - 44}
        lines={[
          'Most of these are a flag on a query, not a property of the product.',
          'Cassandra sits in two of these rows depending on how you call it.',
        ]}
        size={20}
        color={palette.text}
        lineHeight={1.5}
        opacity={0.4 + 0.6 * tunable}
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
      <Label x={CONTENT.centreX} y={236} size={FONT.heading} color={palette.accent}>
        {'The question to ask'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={300}
        lines={[
          'When half the system cannot see the other half,',
          'which half keeps taking money — and what do',
          'the users on the other side see on their screen?',
        ]}
        size={34}
        color={palette.text}
        lineHeight={1.45}
      />
      <rect
        x={CONTENT.centreX - 38}
        y={462}
        width={76}
        height={3}
        rx={2}
        fill={palette.accent}
        opacity={beat(frame, 0.5, 0.3, 14)}
      />
    </Stage>
  );
}

export default function CapAndPacelc() {
  return (
    <LessonVideo title={title} eyebrow="Distributed Theory" cues={cues}>
      <Scene from={2.4} durationInSeconds={23.1} name="partition">
        <PartitionScene />
      </Scene>

      <Scene from={25.5} durationInSeconds={6.5} name="letters">
        <LettersScene />
      </Scene>

      <Scene from={32} durationInSeconds={45.5} name="corners">
        <CornersScene />
      </Scene>

      <Scene from={77.5} durationInSeconds={13} name="pacelc">
        <PacelcScene />
      </Scene>

      <Scene from={90.5} durationInSeconds={8.2} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
