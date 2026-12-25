import { AbsoluteFill, useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  Client,
  FONT,
  Label,
  MONO_STACK,
  RAFT_FRAMES,
  RaftElection,
  Server,
  Stage,
  heldEmphasis,
  usePalette,
  withAlpha,
  type RaftScenario,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CAPTION_BAND_HEIGHT, CONTENT, FPS, HEIGHT, WIDTH, stackTop } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Consensus: Raft Step by Step';
export const durationInFrames = narrationDuration(cues);
export { cues };

const beat = (frame: number, atSeconds: number, rest = 0.42, duration = 16) =>
  heldEmphasis(frame, atSeconds * FPS, rest, duration);

/* ------------------------------------------------------------------ scene 1 */

const VALUES = [
  { node: 'node 1', value: 'db-a', odd: true },
  { node: 'node 2', value: 'db-b', odd: false },
  { node: 'node 3', value: 'db-b', odd: false },
];

const REFUTATIONS: readonly { question: string; lines: readonly string[] }[] = [
  {
    question: 'Take the newest?',
    lines: ['Their clocks disagree,', 'and one of them runs backwards.'],
  },
  {
    question: 'Take the majority?',
    lines: ['The odd one out may be', 'the only one that got the update.'],
  },
  {
    question: 'Ask all three?',
    lines: ['One of them has been', 'down since Tuesday.'],
  },
];

/** The problem: three copies, two answers, and no rule that settles it. */
function DisagreementScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  // Narration: scene starts at 2.4s absolute.
  const WHY = 5.6;
  const why = beat(frame, WHY, 0.42, 16);

  const cardW = 352;
  const gap = 28;
  const x0 = (WIDTH - (3 * cardW + 2 * gap)) / 2;
  const nodeY = 182;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 22} size={FONT.heading} color={palette.textMuted}>
        {'Three copies of one value'}
      </Label>

      <Client x={CONTENT.left + 54} y={nodeY} width={108} height={80} label="which is active?" />

      {VALUES.map((entry, i) => {
        const x = x0 + i * (cardW + gap) + cardW / 2;
        const tone = entry.odd ? palette.danger : palette.ok;
        return (
          <g key={entry.node}>
            {/* Routed above the row: a straight line from the client would
                pass through the node boxes to its right. */}
            <Arrow
              from={{ x: CONTENT.left + 54, y: nodeY - 44 }}
              to={{ x, y: nodeY - 43 }}
              via={[{ x: (CONTENT.left + 54 + x) / 2, y: 112 }]}
              color={palette.client}
              width={1.5}
              opacity={0.5}
            />
            <Server
              x={x}
              y={nodeY}
              width={136}
              height={82}
              label={entry.node}
              color={palette.route}
            />
            <rect
              x={x - 66}
              y={nodeY + 72}
              width={132}
              height={44}
              rx={8}
              fill={withAlpha(tone, 0.12)}
              stroke={tone}
              strokeWidth={1.6}
            />
            <text
              x={x}
              y={nodeY + 101}
              textAnchor="middle"
              fontSize={24}
              fontWeight={700}
              fill={tone}
              style={{ fontFamily: MONO_STACK }}
            >
              {entry.value}
            </text>
          </g>
        );
      })}

      {REFUTATIONS.map((item, i) => {
        const x = x0 + i * (cardW + gap);
        return (
          <g key={item.question} opacity={0.42 + 0.58 * why}>
            <rect
              x={x}
              y={344}
              width={cardW}
              height={168}
              rx={12}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.5}
            />
            <Label x={x + cardW / 2} y={382} size={22} weight={650} color={palette.text}>
              {item.question}
            </Label>
            <Caption
              x={x + cardW / 2}
              y={424}
              lines={[...item.lines]}
              size={17}
              color={palette.textMuted}
              lineHeight={1.5}
            />
          </g>
        );
      })}

      <Label x={CONTENT.centreX} y={554} size={23} weight={650} color={palette.accent}>
        {'Consensus is the rule that settles this'}
      </Label>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scenes 2 and 4 */

interface RaftBeat {
  /** Seconds from the start of the scene. */
  at: number;
  /** Frame inside the widget's own 180-frame run. */
  widgetFrame: number;
}

/**
 * The election, as one diagram across four beats rather than four scenes.
 *
 * The widget is a pure function of its own frame, so the beats here select
 * frames inside its run instead of remounting it. Splitting this into separate
 * `<Scene>`s would rebuild all five nodes under the viewer on every beat.
 */
const ELECTION_BEATS: readonly RaftBeat[] = [
  // 19-25s: one proposer, everyone else copies.
  { at: 0, widgetFrame: 2 },
  // 25-31s: the term counter.
  { at: 6, widgetFrame: 14 },
  // 31-37s: heartbeats resetting the timers. Must stay before frame 40,
  // which is where this scenario's leader dies.
  { at: 12, widgetFrame: 22 },
  // 37-43s: no heartbeats, so the timers climb.
  { at: 18, widgetFrame: 42 },
  // 43-50s: node 5 times out, campaigns, and wins.
  { at: 24, widgetFrame: 86 },
];

const SPLIT_BEATS: readonly RaftBeat[] = [
  // 72-78s: the cut, which the scenario makes at frame 30.
  { at: 0, widgetFrame: 5 },
  // 78-84s: the minority campaigns, which begins at frame 70.
  { at: 6, widgetFrame: 48 },
  // 84-88s: it raises its term and tries again, forever.
  { at: 12, widgetFrame: 102 },
];

function RaftScene({ beats, scenario }: { beats: readonly RaftBeat[]; scenario: RaftScenario }) {
  const frame = useCurrentFrame();
  const seconds = frame / FPS;

  let index = 0;
  for (let i = 0; i < beats.length; i += 1) {
    if (seconds >= (beats[i] as RaftBeat).at) index = i;
  }
  const current = beats[index] as RaftBeat;
  const next = beats[index + 1];

  // The widget's frame eases from this beat's value toward the next, so the
  // timers and vote arrows move continuously rather than snapping.
  const span = next ? next.at - current.at : 6;
  const through = Math.min(1, Math.max(0, (seconds - current.at) / span));
  const target = next ? next.widgetFrame : Math.min(RAFT_FRAMES, current.widgetFrame + 80);
  const widgetFrame = current.widgetFrame + (target - current.widgetFrame) * through;

  return (
    <AbsoluteFill
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: 10,
        paddingBottom: CAPTION_BAND_HEIGHT - 26,
      }}
    >
      {/* No headline over the top: the widget draws its own phase line, and
          two headings disagreeing about the same frame is worse than one. */}
      <div style={{ width: 1180, height: 641 }}>
        <RaftElection presentation staticFrame={widgetFrame} scenario={scenario} />
      </div>
    </AbsoluteFill>
  );
}

/* ------------------------------------------------------------------ scene 3 */

const LOG_SLOTS = 8;
/** Entries each node holds at each beat, leader first. */
const LOG_BEATS: readonly { at: number; held: readonly number[]; commit: number }[] = [
  { at: 0, held: [6, 5, 5, 5, 5], commit: 5 },
  { at: 6, held: [6, 6, 5, 6, 5], commit: 5 },
  { at: 12, held: [6, 6, 6, 6, 5], commit: 6 },
  { at: 17, held: [6, 6, 6, 6, 6], commit: 6 },
];

const LOG_NOTES: readonly (readonly [string, string])[] = [
  ['Appended by the leader', 'Nothing is committed by one node holding it'],
  ['Sent to the followers', 'Two have written it down. Still not a majority'],
  ['Three of five have it', 'The commit index moves. Entry 6 is now committed'],
  ['Applied', 'Followers learn the new commit index on the next heartbeat'],
];

function LogScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  let index = 0;
  for (let i = 0; i < LOG_BEATS.length; i += 1) {
    if (seconds >= (LOG_BEATS[i] as { at: number }).at) index = i;
  }
  const current = LOG_BEATS[index] as { held: readonly number[]; commit: number };
  const note = LOG_NOTES[index] as readonly [string, string];

  const rowH = 46;
  const gap = 32;
  const top = stackTop(5, rowH, gap);
  const rowY = (r: number) => top + r * (rowH + gap);

  const cellW = 84;
  const cellGap = 10;
  const cellsX = 268;
  const cellX = (i: number) => cellsX + i * (cellW + cellGap);
  const commitX = cellX(current.commit - 1) + cellW + cellGap / 2;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top - 6} size={FONT.heading} color={palette.textMuted}>
        {'One log, five copies of it'}
      </Label>

      {/* The commit index runs through every row and is on screen from the
          first frame; the beats move it rather than introduce it. */}
      <line
        x1={commitX}
        y1={rowY(0) - 16}
        x2={commitX}
        y2={rowY(4) + rowH + 16}
        stroke={palette.accent}
        strokeWidth={2.4}
      />
      <Label x={commitX} y={rowY(0) - 32} size={16} weight={650} color={palette.accent}>
        {'commit index'}
      </Label>

      {[0, 1, 2, 3, 4].map((r) => {
        const held = current.held[r] as number;
        const isLeader = r === 0;
        return (
          <g key={r}>
            <Label
              x={CONTENT.left + 10}
              y={rowY(r) + rowH / 2}
              size={18}
              weight={isLeader ? 700 : 500}
              anchor="start"
              color={isLeader ? palette.compute : palette.text}
            >
              {isLeader ? 'leader' : `follower ${r}`}
            </Label>
            {Array.from({ length: LOG_SLOTS }, (_, i) => {
              const entry = i + 1;
              const has = entry <= held;
              const committed = entry <= current.commit;
              const tone = !has ? palette.border : committed ? palette.compute : palette.warn;
              return (
                <g key={i}>
                  <rect
                    x={cellX(i)}
                    y={rowY(r)}
                    width={cellW}
                    height={rowH}
                    rx={6}
                    fill={has ? withAlpha(tone, 0.2) : 'none'}
                    stroke={tone}
                    strokeWidth={1.5}
                  />
                  {has ? (
                    <text
                      x={cellX(i) + cellW / 2}
                      y={rowY(r) + rowH / 2 + 7}
                      textAnchor="middle"
                      fontSize={19}
                      fontWeight={600}
                      fill={tone}
                      style={{ fontFamily: MONO_STACK }}
                    >
                      {`e${entry}`}
                    </text>
                  ) : null}
                </g>
              );
            })}
          </g>
        );
      })}

      <Label
        x={CONTENT.centreX}
        y={HEIGHT - CAPTION_BAND_HEIGHT - 66}
        size={25}
        weight={700}
        color={palette.text}
      >
        {note[0]}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={HEIGHT - CAPTION_BAND_HEIGHT - 34}
        lines={[note[1]]}
        size={19}
        color={palette.textMuted}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5 */

const BELONGS: readonly string[] = [
  'cluster membership',
  'shard assignments',
  'who holds the lock',
  'which node is leader',
  'feature flags',
];
const DOES_NOT: readonly string[] = [
  'user records',
  'event streams',
  'metric samples',
  'session state',
  'anything at 10k writes a second',
];

/** What a majority round trip per write is worth paying for. */
function CostScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  // Narration: scene starts at 88s; the "metadata, not data path" cue is 94s.
  const SPLIT = 6;
  const split = beat(frame, SPLIT, 0.42, 16);

  const colW = 520;
  const gap = 48;
  const x0 = (WIDTH - (2 * colW + gap)) / 2;

  const column = (i: number, heading: string, items: readonly string[], tone: string) => {
    const x = x0 + i * (colW + gap);
    return (
      <g opacity={i === 0 ? 1 : 0.42 + 0.58 * split}>
        <rect
          x={x}
          y={212}
          width={colW}
          height={340}
          rx={12}
          fill={palette.surface}
          stroke={tone}
          strokeWidth={1.6}
        />
        <Label x={x + colW / 2} y={250} size={22} weight={700} color={tone}>
          {heading}
        </Label>
        {items.map((item, r) => (
          <g key={item}>
            <rect
              x={x + 34}
              y={292 + r * 52}
              width={10}
              height={10}
              rx={2}
              fill={tone}
              opacity={0.85}
            />
            <Label
              x={x + 60}
              y={298 + r * 52}
              size={19}
              anchor="start"
              color={palette.text}
              weight={500}
            >
              {item}
            </Label>
          </g>
        ))}
      </g>
    );
  };

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'What every write costs'}
      </Label>
      <text
        x={CONTENT.centreX}
        y={CONTENT.top + 68}
        textAnchor="middle"
        fontSize={30}
        fontWeight={700}
        fill={palette.warn}
        style={{ fontFamily: MONO_STACK }}
      >
        {'leader -> majority -> fsync -> ack'}
      </text>
      <Caption
        x={CONTENT.centreX}
        y={CONTENT.top + 104}
        lines={[
          'Write throughput is one machine\u2019s. More nodes buy failures tolerated, not speed.',
        ]}
        size={19}
        color={palette.textMuted}
      />

      {column(0, 'Worth a majority round trip', BELONGS, palette.ok)}
      {column(1, 'Not worth it', DOES_NOT, palette.danger)}
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 6 */

function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={248} size={FONT.heading} color={palette.accent}>
        {'The question to ask'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={314}
        lines={['Does this need everyone to agree,', 'or only to not be lost?']}
        size={38}
        color={palette.text}
        lineHeight={1.45}
      />
      <rect
        x={CONTENT.centreX - 38}
        y={430}
        width={76}
        height={3}
        rx={2}
        fill={palette.accent}
        opacity={beat(frame, 0.5, 0.3, 14)}
      />
    </Stage>
  );
}

export default function ConsensusRaft() {
  return (
    <LessonVideo title={title} eyebrow="Distributed Theory" cues={cues}>
      <Scene from={2.4} durationInSeconds={16.6} name="disagreement">
        <DisagreementScene />
      </Scene>

      <Scene from={19} durationInSeconds={31} name="election">
        <RaftScene beats={ELECTION_BEATS} scenario="failover" />
      </Scene>

      <Scene from={50} durationInSeconds={22} name="log">
        <LogScene />
      </Scene>

      <Scene from={72} durationInSeconds={16} name="split">
        <RaftScene beats={SPLIT_BEATS} scenario="split" />
      </Scene>

      <Scene from={88} durationInSeconds={12} name="cost">
        <CostScene />
      </Scene>

      <Scene from={100} durationInSeconds={7.2} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
