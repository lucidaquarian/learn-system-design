import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  Client,
  Database,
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

export const title = 'Replication: Leader/Follower, Sync/Async';
export const durationInFrames = narrationDuration(cues);
export { cues };

/** Emphasis for a beat inside a scene, in scene-local seconds. */
const beat = (frame: number, at: number, rest = 0.42, duration = 16) =>
  heldEmphasis(frame, at * FPS, rest, duration);

/* ------------------------------------------------------------------ scene 1 */

/** The bug the lesson exists to explain: a correct read of a stale copy. */
function StaleReadScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const ANSWER = 5.6;

  const clientX = 220;
  const storeX = 700;
  const leaderY = 180;
  const followerY = 360;
  const answer = beat(frame, ANSWER, 0.4, 18);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 22} size={FONT.heading} color={palette.textMuted}>
        {'Nothing failed'}
      </Label>

      <Client x={clientX} y={270} width={132} height={96} label="browser" />

      <Database x={storeX} y={leaderY} width={126} height={100} label="leader" />
      <text
        x={storeX + 110}
        y={leaderY - 6}
        fontSize={20}
        fill={palette.ok}
        style={{ fontFamily: MONO_STACK }}
      >
        {'name = Ada'}
      </text>
      <Caption
        x={storeX + 110}
        y={leaderY + 20}
        lines={['the write landed here']}
        size={15}
        anchor="start"
      />

      <Database x={storeX} y={followerY} width={126} height={100} label="follower" />
      <text
        x={storeX + 110}
        y={followerY - 6}
        fontSize={20}
        fill={palette.danger}
        style={{ fontFamily: MONO_STACK }}
      >
        {'name = Grace'}
      </text>
      <Caption
        x={storeX + 110}
        y={followerY + 20}
        lines={['420 ms behind']}
        size={15}
        anchor="start"
      />

      <Arrow
        from={{ x: clientX + 70, y: 236 }}
        to={{ x: storeX - 70, y: leaderY + 14 }}
        color={palette.client}
        width={2.4}
        label="1  save"
      />
      <Arrow
        from={{ x: clientX + 70, y: 304 }}
        to={{ x: storeX - 70, y: followerY - 14 }}
        color={palette.client}
        width={2.4}
        label="2  reload"
        labelOffset={18}
      />

      <g opacity={answer}>
        <rect
          x={CONTENT.left + 40}
          y={474}
          width={CONTENT.right - CONTENT.left - 80}
          height={82}
          rx={10}
          fill={palette.surface}
          stroke={palette.danger}
          strokeWidth={2}
        />
        <Label x={CONTENT.centreX} y={504} size={24} weight={650} color={palette.danger}>
          {'The page shows Grace'}
        </Label>
        <Caption
          x={CONTENT.centreX}
          y={532}
          lines={[
            'No error was logged. The write succeeded, and the read was a correct read of a copy that is behind.',
          ]}
          size={17}
        />
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2 */

/** The topology, and the asymmetry nobody expects: reads scale, writes do not. */
function TopologyScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const READS = 6.0;
  const SURVIVAL = 12.5;

  const leaderX = 330;
  const followerX = 790;
  /** Three rows that clear the panel band at y = 462. */
  const followerY = (i: number) => 142 + i * 118;

  const reads = beat(frame, READS, 0.4, 18);
  const survival = beat(frame, SURVIVAL, 0.4, 18);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 22} size={FONT.heading} color={palette.textMuted}>
        {'One writer, many copies'}
      </Label>

      <Database
        x={leaderX}
        y={followerY(1)}
        width={140}
        height={112}
        label="leader"
        highlight={1}
      />
      <Arrow
        from={{ x: leaderX, y: 104 }}
        to={{ x: leaderX, y: followerY(1) - 62 }}
        color={palette.client}
        width={2.6}
        label="every write"
        labelOffset={-14}
      />

      {[0, 1, 2].map((i) => (
        <g key={i}>
          <Database
            x={followerX}
            y={followerY(i)}
            width={126}
            height={96}
            label={`follower ${i + 1}`}
          />
          <Arrow
            from={{ x: leaderX + 74, y: followerY(1) }}
            to={{ x: followerX - 68, y: followerY(i) }}
            color={palette.data}
            width={2}
            opacity={0.85}
          />
          <Arrow
            from={{ x: followerX + 68, y: followerY(i) }}
            to={{ x: CONTENT.right - 28, y: followerY(i) }}
            color={palette.ok}
            width={2}
            opacity={0.35 + 0.65 * reads}
          />
        </g>
      ))}

      {/* Placed off the fan rather than on it: Arrow draws its label across
          the line, and three lines converge here. */}
      <text
        x={leaderX + 260}
        y={followerY(1) - 48}
        textAnchor="middle"
        fontSize={16}
        fill={palette.textMuted}
      >
        ordered change log
      </text>

      <g opacity={reads}>
        <text
          x={CONTENT.right - 28}
          y={followerY(1) - 54}
          textAnchor="end"
          fontSize={19}
          fontWeight={650}
          fill={palette.ok}
        >
          reads
        </text>
      </g>

      {[
        {
          head: 'Reads scale',
          body: 'three followers, three times the read capacity',
          tone: palette.ok,
          at: reads,
        },
        {
          head: 'Writes do not',
          body: 'every write still goes through one machine',
          tone: palette.danger,
          at: reads,
        },
        {
          head: 'The data survives',
          body: 'when a disk dies, the rows exist elsewhere',
          tone: palette.accent,
          at: survival,
        },
      ].map((panel, i) => {
        const w = 352;
        const x = CONTENT.centreX - (3 * w + 2 * 24) / 2 + i * (w + 24);
        return (
          <g key={panel.head} opacity={panel.at}>
            <rect
              x={x}
              y={468}
              width={w}
              height={86}
              rx={9}
              fill={palette.surface}
              stroke={panel.tone}
              strokeWidth={1.6}
            />
            <Label x={x + w / 2} y={498} size={21} weight={650} color={panel.tone}>
              {panel.head}
            </Label>
            <Caption x={x + w / 2} y={528} lines={[panel.body]} size={15} />
          </g>
        );
      })}
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3 */

/**
 * Four lanes and one vertical line. The lanes and the dots are on screen from
 * the first frame; the beats move the acknowledgement line along the timeline,
 * which is the only thing the three modes actually change.
 */
const LANES = [
  { name: 'client', at: 0 },
  { name: 'leader', at: 0.16 },
  { name: 'follower, same zone', at: 0.46 },
  { name: 'follower, far region', at: 0.92 },
] as const;

function AckScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const ASYNC = 6.5;
  const SEMI = 13.0;
  const SYNC = 20.0;
  const LAG = 26.5;

  const laneY = (i: number) => 180 + i * 68;
  const axisX0 = CONTENT.left + 240;
  const axisX1 = CONTENT.right - 48;
  const at = (t: number) => axisX0 + (axisX1 - axisX0) * t;

  const mode: 'intro' | 'async' | 'semi' | 'sync' | 'lag' =
    seconds >= LAG
      ? 'lag'
      : seconds >= SYNC
        ? 'sync'
        : seconds >= SEMI
          ? 'semi'
          : seconds >= ASYNC
            ? 'async'
            : 'intro';

  const ACK_AT: Record<typeof mode, number> = {
    intro: 0.16,
    async: 0.16,
    semi: 0.46,
    sync: 0.92,
    lag: 0.46,
  };
  const ackX = at(ACK_AT[mode]);

  const READOUT: Record<typeof mode, { cost: string; note: string[]; tone: string }> = {
    intro: {
      cost: 'when?',
      note: [
        'The write reaches each copy at a different time.',
        'The only choice is when the client is told.',
      ],
      tone: palette.textMuted,
    },
    async: {
      cost: 'lowest latency',
      note: ['Answered as soon as the leader has it.', 'Promise: one machine holds your write.'],
      tone: palette.warn,
    },
    semi: {
      cost: 'one extra copy',
      note: [
        'Answered once one follower confirms.',
        'No single slow replica can block the cluster.',
      ],
      tone: palette.ok,
    },
    sync: {
      cost: 'slowest follower',
      note: ['Answered once every follower confirms.', 'If one stops responding, writes stall.'],
      tone: palette.danger,
    },
    lag: {
      cost: 'lag = this gap',
      note: [
        'The distance between the leader and a follower.',
        'It grows whenever writes outrun replay.',
      ],
      tone: palette.warn,
    },
  };

  const riskWidth = at(0.46) - at(0.16);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 22} size={FONT.heading} color={palette.textMuted}>
        {'What the acknowledgement waits for'}
      </Label>

      {/* the window in which an acknowledged write exists on one machine only */}
      <rect
        x={at(0.16)}
        y={laneY(0) - 26}
        width={riskWidth}
        height={laneY(3) - laneY(0) + 56}
        rx={8}
        fill={withAlpha(palette.danger, 0.12)}
        stroke={palette.danger}
        strokeWidth={1.4}
        opacity={mode === 'async' ? 0.35 + 0.65 * beat(frame, ASYNC, 0, 16) : 0.18}
      />
      <text
        x={at(0.16) + riskWidth / 2}
        y={laneY(0) - 40}
        textAnchor="middle"
        fontSize={15}
        fontWeight={600}
        fill={palette.danger}
        opacity={mode === 'async' ? 0.4 + 0.6 * beat(frame, ASYNC, 0, 16) : 0.4}
      >
        acknowledged, but on one machine only
      </text>

      {/* the lag gap, between the leader and the far follower */}
      <rect
        x={at(0.16)}
        y={laneY(3) - 18}
        width={at(0.92) - at(0.16)}
        height={36}
        rx={6}
        fill={withAlpha(palette.warn, 0.14)}
        stroke={palette.warn}
        strokeWidth={1.4}
        opacity={mode === 'lag' ? 0.3 + 0.7 * beat(frame, LAG, 0, 16) : 0.14}
      />

      {LANES.map((lane, i) => (
        <g key={lane.name}>
          <text
            x={CONTENT.left}
            y={laneY(i) + 6}
            fontSize={17}
            fill={palette.textMuted}
            style={{ fontFamily: MONO_STACK }}
          >
            {lane.name}
          </text>
          <line
            x1={axisX0}
            y1={laneY(i)}
            x2={axisX1}
            y2={laneY(i)}
            stroke={palette.border}
            strokeWidth={1.6}
          />
          <circle
            cx={at(lane.at)}
            cy={laneY(i)}
            r={10}
            fill={i === 0 ? palette.client : palette.data}
          />
          {/* Beside the dot, never centred on it: the acknowledgement line and
              the risk region's borders land on exactly these x positions, and a
              label centred here is cut through the middle. */}
          <text x={at(lane.at) + 16} y={laneY(i) - 18} fontSize={14} fill={palette.textMuted}>
            {i === 0 ? 'sends' : 'has it'}
          </text>
        </g>
      ))}

      <line
        x1={ackX}
        y1={laneY(0) - 24}
        x2={ackX}
        y2={laneY(3) + 48}
        stroke={palette.ok}
        strokeWidth={3}
      />
      <text
        x={ackX + 12}
        y={laneY(3) + 44}
        fontSize={17}
        fontWeight={700}
        fill={palette.ok}
        textAnchor={ACK_AT[mode] > 0.7 ? 'end' : 'start'}
      >
        {'client told: done'}
      </text>

      <text x={axisX1} y={laneY(3) + 76} textAnchor="end" fontSize={15} fill={palette.textMuted}>
        time
      </text>

      <ReadoutBand {...READOUT[mode]} />
    </Stage>
  );
}

/** The standing panel along the bottom of the two long scenes. */
function ReadoutBand({
  cost,
  note,
  tone,
}: {
  cost: string;
  note: readonly string[];
  tone: string;
}) {
  const palette = usePalette();
  const top = 476;
  return (
    <g>
      <rect
        x={CONTENT.left}
        y={top}
        width={CONTENT.right - CONTENT.left}
        height={94}
        rx={10}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      {/* 20 characters at this size is the ceiling before the note's column. */}
      <text
        x={CONTENT.left + 28}
        y={top + 58}
        fontSize={25}
        fontWeight={700}
        fill={tone}
        style={{ fontFamily: MONO_STACK }}
      >
        {cost}
      </text>
      <Caption
        x={CONTENT.right - 28}
        y={top + 38}
        lines={[...note]}
        size={18}
        anchor="end"
        color={palette.text}
        lineHeight={1.5}
      />
    </g>
  );
}

/* ------------------------------------------------------------------ scene 4 */

/** Failover, and the writes that were in flight when the leader stopped. */
function FailoverScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const PROMOTE = 6.5;
  const RETURN = 13.0;
  const SETTING = 19.5;

  const CELLS = 10;
  const CELL_W = 40;
  const CELL_GAP = 8;
  const stripW = CELLS * CELL_W + (CELLS - 1) * CELL_GAP;

  const nodeX = 230;
  const stripX = 470;
  /** 120 apart, so an 84-high cylinder plus its label clears the next row. */
  const rowY = (i: number) => 156 + i * 120;

  const promoted = seconds >= PROMOTE;
  const returned = seconds >= RETURN;

  const ROWS = [
    { name: 'leader', applied: CELLS },
    { name: 'follower 1', applied: 8 },
    { name: 'follower 2', applied: 6 },
  ];

  const strip = (row: number, applied: number) => (
    <g>
      {Array.from({ length: CELLS }, (_, i) => {
        const orphaned = row === 0 && i >= 8;
        const colour = orphaned ? palette.danger : palette.data;
        return (
          <g key={i}>
            <rect
              x={stripX + i * (CELL_W + CELL_GAP)}
              y={rowY(row) - CELL_W / 2}
              width={CELL_W}
              height={CELL_W}
              rx={4}
              fill={i < applied ? withAlpha(colour, 0.75) : 'none'}
              stroke={i < applied ? colour : palette.border}
              strokeWidth={1.6}
              opacity={orphaned && returned ? 0.35 : 1}
            />
            {orphaned && returned ? (
              <line
                x1={stripX + i * (CELL_W + CELL_GAP) + 4}
                y1={rowY(row) - CELL_W / 2 + 4}
                x2={stripX + i * (CELL_W + CELL_GAP) + CELL_W - 4}
                y2={rowY(row) + CELL_W / 2 - 4}
                stroke={palette.danger}
                strokeWidth={2.4}
              />
            ) : null}
          </g>
        );
      })}
    </g>
  );

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 22} size={FONT.heading} color={palette.textMuted}>
        {'The leader stops'}
      </Label>

      {ROWS.map((row, i) => (
        <g key={row.name}>
          <Database
            x={nodeX}
            y={rowY(i)}
            width={116}
            height={84}
            label={
              i === 0
                ? returned
                  ? 'old leader, back'
                  : 'leader'
                : i === 1 && promoted
                  ? 'new leader'
                  : row.name
            }
            status={i === 0 ? 'danger' : i === 1 && promoted ? 'ok' : undefined}
            dimmed={i === 0 && !returned}
            highlight={i === 1 ? beat(frame, PROMOTE, 0, 16) : 0}
          />
          {strip(i, row.applied)}
          <text
            x={stripX + stripW + 24}
            y={rowY(i) - 2}
            fontSize={18}
            fill={palette.text}
            style={{ fontFamily: MONO_STACK }}
          >
            {`${row.applied} of ${CELLS}`}
          </text>
          <text
            x={stripX + stripW + 24}
            y={rowY(i) + 22}
            fontSize={15}
            fill={i === 0 ? palette.danger : i === 1 && promoted ? palette.ok : palette.textMuted}
          >
            {i === 0
              ? returned
                ? 'back, and wrong'
                : 'stopped'
              : i === 1
                ? promoted
                  ? 'promoted'
                  : 'most caught up'
                : 'furthest behind'}
          </text>
        </g>
      ))}

      <text
        x={stripX + 8 * (CELL_W + CELL_GAP) + CELL_W}
        y={rowY(0) - 40}
        textAnchor="middle"
        fontSize={16}
        fontWeight={650}
        fill={palette.danger}
      >
        {returned ? 'held by nobody else, so discarded' : 'acknowledged, never shipped'}
      </text>

      <ReadoutBand
        cost={returned ? 'discarded' : promoted ? 'promote' : 'two writes gone'}
        note={
          returned
            ? [
                'The old leader comes back holding writes nobody else has.',
                'Two nodes believe they are the leader; the orphans lose.',
              ]
            : promoted
              ? [
                  'Promote the most caught-up follower.',
                  'Choosing any other one is choosing to lose more.',
                ]
              : [
                  'The leader acknowledged ten writes and shipped eight.',
                  'The last two exist on exactly one dead machine.',
                ]
        }
        tone={promoted && !returned ? palette.ok : palette.danger}
      />

      <g opacity={beat(frame, SETTING, 0, 18)}>
        <rect
          x={CONTENT.left}
          y={476}
          width={CONTENT.right - CONTENT.left}
          height={94}
          rx={10}
          fill={palette.surface}
          stroke={palette.warn}
          strokeWidth={2}
        />
        <Caption
          x={CONTENT.centreX}
          y={512}
          lines={[
            'Durability here is a setting, not a property of the database.',
            'Decide how many acknowledged writes a failover may lose, and configure for it.',
          ]}
          size={19}
          color={palette.text}
          lineHeight={1.5}
        />
      </g>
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
        {'The question to ask'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={312}
        lines={[
          'How far behind can a follower be,',
          'and what happens to the writes',
          'that are inside that gap?',
        ]}
        size={36}
        color={palette.text}
        lineHeight={1.4}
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

export default function Replication() {
  return (
    <LessonVideo title={title} eyebrow="Storage Fundamentals" cues={cues}>
      <Scene from={2.4} durationInSeconds={10.6} name="stale-read">
        <StaleReadScene />
      </Scene>

      <Scene from={13} durationInSeconds={19} name="topology">
        <TopologyScene />
      </Scene>

      <Scene from={32} durationInSeconds={33} name="acknowledgement">
        <AckScene />
      </Scene>

      <Scene from={65} durationInSeconds={26} name="failover">
        <FailoverScene />
      </Scene>

      <Scene from={91} durationInSeconds={7.2} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
