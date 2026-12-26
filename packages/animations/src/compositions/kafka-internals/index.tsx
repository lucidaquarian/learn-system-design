import { AbsoluteFill, useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  FONT,
  KafkaPartitions,
  Label,
  MONO_STACK,
  Stage,
  fadeIn,
  heldEmphasis,
  riseIn,
  usePalette,
  withAlpha,
  type KpKey,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CAPTION_BAND_HEIGHT, CONTENT, FPS, HEIGHT, WIDTH } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Kafka: Partitions, Consumer Groups, Offsets';
export const durationInFrames = narrationDuration(cues);
export { cues };

/* ------------------------------------------------------------------ scene 1
 * Why a topic is split at all: the same twelve records as one log with one
 * reader, and as four logs with four. Both halves are complete from frame 0 —
 * the comparison is the content, so withholding half of it would leave the
 * heading describing a frame that is not there yet.
 */
const PANEL_W = 512;
const PANEL_GAP = 64;
const PANEL_LEFT = CONTENT.left + (CONTENT.right - CONTENT.left - (2 * PANEL_W + PANEL_GAP)) / 2;
const PANEL_TOP = CONTENT.top + 40;
const PANEL_H = 470;
const CELL_W = 60;
const CELL_H = 40;
const CELL_GAP = 6;

function cellRect(
  x: number,
  y: number,
  text: string,
  fill: string,
  stroke: string,
  textColour: string,
) {
  return (
    <g>
      <rect
        x={x}
        y={y - CELL_H / 2}
        width={CELL_W}
        height={CELL_H}
        rx={5}
        fill={fill}
        stroke={stroke}
        strokeWidth={1.5}
      />
      <text
        x={x + CELL_W / 2}
        y={y + 5}
        textAnchor="middle"
        fontSize={13}
        fill={textColour}
        style={{ fontFamily: MONO_STACK }}
      >
        {text}
      </text>
    </g>
  );
}

function SplitScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  // Cue 2 (7.2s) names the ceiling; cue 3 (12.0s) names the split. Both panels
  // are drawn from the first frame; the cue moves which one is in front.
  const oneLog = heldEmphasis(frame, 0, 0.75, 10);
  const partitioned = heldEmphasis(frame, 9.6 * FPS, 0.5, 16);

  const leftX = PANEL_LEFT;
  const rightX = PANEL_LEFT + PANEL_W + PANEL_GAP;
  const leftCellsX = leftX + (PANEL_W - (6 * CELL_W + 5 * CELL_GAP)) / 2;
  const rightCellsX = rightX + 48;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'The same twelve records, in one log and in four'}
      </Label>

      {/* One log, one reader. */}
      <g opacity={oneLog}>
        <rect
          x={leftX}
          y={PANEL_TOP}
          width={PANEL_W}
          height={PANEL_H}
          rx={12}
          fill={withAlpha(palette.queue, 0.05)}
          stroke={palette.border}
          strokeWidth={1.5}
        />
        <Label
          x={leftX + 24}
          y={PANEL_TOP + 34}
          size={21}
          weight={700}
          color={palette.text}
          anchor="start"
        >
          {'One log'}
        </Label>
        {[0, 1].map((row) =>
          [0, 1, 2, 3, 4, 5].map((col) => (
            <g key={`${row}-${col}`}>
              {cellRect(
                leftCellsX + col * (CELL_W + CELL_GAP),
                PANEL_TOP + 116 + row * 62,
                `r${row * 6 + col}`,
                withAlpha(palette.queue, 0.16),
                palette.queue,
                palette.text,
              )}
            </g>
          )),
        )}
        <rect
          x={leftX + (PANEL_W - 200) / 2}
          y={PANEL_TOP + 272}
          width={200}
          height={54}
          rx={8}
          fill={withAlpha(palette.compute, 0.14)}
          stroke={palette.compute}
          strokeWidth={1.8}
        />
        <Label
          x={leftX + PANEL_W / 2}
          y={PANEL_TOP + 299}
          size={16}
          weight={700}
          color={palette.text}
        >
          {'One reader'}
        </Label>
        <Arrow
          from={{ x: leftX + PANEL_W / 2, y: PANEL_TOP + 206 }}
          to={{ x: leftX + PANEL_W / 2, y: PANEL_TOP + 264 }}
          progress={1}
          color={palette.queue}
          width={2}
        />
        <Label
          x={leftX + PANEL_W / 2}
          y={PANEL_TOP + 404}
          size={18}
          weight={700}
          color={palette.warn}
        >
          {'Backlog grows at the reader’s rate'}
        </Label>
      </g>

      {/* Four partitions, four readers. */}
      <g opacity={partitioned}>
        <rect
          x={rightX}
          y={PANEL_TOP}
          width={PANEL_W}
          height={PANEL_H}
          rx={12}
          fill={withAlpha(palette.accent, 0.06)}
          stroke={palette.accent}
          strokeWidth={2}
        />
        <Label
          x={rightX + 24}
          y={PANEL_TOP + 34}
          size={21}
          weight={700}
          color={palette.text}
          anchor="start"
        >
          {'Four partitions'}
        </Label>
        {[0, 1, 2, 3].map((p) => {
          const y = PANEL_TOP + 104 + p * 76;
          return (
            <g key={p}>
              <Label
                x={rightX + 22}
                y={y}
                size={13}
                weight={700}
                color={palette.queue}
                anchor="start"
                mono
              >
                {`p${p}`}
              </Label>
              {[0, 1, 2].map((c) =>
                cellRect(
                  rightCellsX + c * (CELL_W + CELL_GAP),
                  y,
                  `r${p * 3 + c}`,
                  withAlpha(palette.queue, 0.16),
                  palette.queue,
                  palette.text,
                ),
              )}
              <Arrow
                from={{ x: rightCellsX + 3 * (CELL_W + CELL_GAP) + 2, y }}
                to={{ x: rightX + PANEL_W - 148, y }}
                progress={1}
                color={palette.route}
                width={1.6}
              />
              <rect
                x={rightX + PANEL_W - 142}
                y={y - 19}
                width={122}
                height={38}
                rx={6}
                fill={withAlpha(palette.compute, 0.14)}
                stroke={palette.compute}
                strokeWidth={1.6}
              />
              <Label x={rightX + PANEL_W - 81} y={y} size={13} weight={600} color={palette.text}>
                {`Reader ${p + 1}`}
              </Label>
            </g>
          );
        })}
        <Label
          x={rightX + PANEL_W / 2}
          y={PANEL_TOP + 404}
          size={18}
          weight={700}
          color={palette.ok}
        >
          {'Four readers, four logs, no sharing'}
        </Label>
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2
 * One widget, five beats. Resizing the group, the idle fifth member and the
 * key that pins a record to a partition are all changes to the same diagram,
 * so they belong in one scene: splitting them would rebuild the topic under
 * the viewer four times (D-028).
 */
interface GroupBeat {
  /** Seconds from the start of this scene. */
  at: number;
  consumers: number;
  focusKey: KpKey | null;
  showOffsets: boolean;
}

const GROUP_BEATS: readonly GroupBeat[] = [
  { at: 0, consumers: 2, focusKey: null, showOffsets: false },
  { at: 5.6, consumers: 4, focusKey: null, showOffsets: false },
  { at: 11.1, consumers: 5, focusKey: null, showOffsets: false },
  { at: 17.1, consumers: 3, focusKey: 'a1', showOffsets: false },
  { at: 23.1, consumers: 3, focusKey: 'b2', showOffsets: false },
  { at: 28.6, consumers: 3, focusKey: null, showOffsets: true },
];

/** The widget's own entrance, in frames. Beats outlast it, so it settles. */
const SETTLE = 60;

function GroupScene() {
  const frame = useCurrentFrame();
  const seconds = frame / FPS;

  let index = 0;
  for (let i = 0; i < GROUP_BEATS.length; i += 1) {
    if (seconds >= (GROUP_BEATS[i] as GroupBeat).at) index = i;
  }
  const beat = GROUP_BEATS[index] as GroupBeat;
  const since = frame - Math.round(beat.at * FPS);

  return (
    <AbsoluteFill
      style={{ alignItems: 'center', justifyContent: 'center', paddingBottom: CAPTION_BAND_HEIGHT }}
    >
      <div style={{ width: 1110, height: 543 }}>
        <KafkaPartitions
          presentation
          staticFrame={Math.min(since, SETTLE)}
          consumers={beat.consumers}
          focusKey={beat.focusKey}
          showOffsets={beat.showOffsets}
        />
      </div>
    </AbsoluteFill>
  );
}

/* ------------------------------------------------------------------ scene 3
 * The commit, the crash and the rebalance, on one partition. The log, both
 * brackets and both outcomes are drawn at frame 0; the cue moves emphasis
 * onto the crash, then the handover, then the outcome that is worse.
 */
const LOG_CELLS = 10;
const LOG_CELL_W = 96;
const LOG_CELL_GAP = 8;
const LOG_LEFT =
  CONTENT.left +
  (CONTENT.right - CONTENT.left - (LOG_CELLS * LOG_CELL_W + (LOG_CELLS - 1) * LOG_CELL_GAP)) / 2;
const LOG_Y = CONTENT.top + 108;
const COMMITTED = 4;
const IN_FLIGHT_END = 7;
const logX = (i: number) => LOG_LEFT + i * (LOG_CELL_W + LOG_CELL_GAP);

/** A span marker under a run of cells, with its label underneath. */
function bracket(x1: number, x2: number, y: number, colour: string, text: string) {
  return (
    <g>
      <path
        d={`M ${x1} ${y} L ${x1} ${y + 10} L ${x2} ${y + 10} L ${x2} ${y}`}
        fill="none"
        stroke={colour}
        strokeWidth={1.8}
      />
      <Label x={(x1 + x2) / 2} y={y + 32} size={15} weight={600} color={colour}>
        {text}
      </Label>
    </g>
  );
}

function RebalanceScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const crash = heldEmphasis(frame, 5.6 * FPS, 0, 12);
  const handover = heldEmphasis(frame, 11.1 * FPS, 0.35, 16);
  const worse = heldEmphasis(frame, 16.6 * FPS, 0.4, 14);

  const consumerY = CONTENT.top + 300;
  const outcomeY = CONTENT.top + 424;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'One partition, one commit, one crash'}
      </Label>

      {Array.from({ length: LOG_CELLS }, (_, i) => {
        const committed = i < COMMITTED;
        const inFlight = i >= COMMITTED && i < IN_FLIGHT_END;
        const colour = committed ? palette.ok : inFlight ? palette.warn : palette.queue;
        return (
          <g key={i}>
            <rect
              x={logX(i)}
              y={LOG_Y - 28}
              width={LOG_CELL_W}
              height={56}
              rx={6}
              fill={withAlpha(colour, inFlight ? 0.24 : 0.14)}
              stroke={colour}
              strokeWidth={inFlight ? 2.2 : 1.6}
            />
            <text
              x={logX(i) + LOG_CELL_W / 2}
              y={LOG_Y + 6}
              textAnchor="middle"
              fontSize={16}
              fontWeight={600}
              fill={palette.text}
              style={{ fontFamily: MONO_STACK }}
            >
              {String(i)}
            </text>
          </g>
        );
      })}

      {bracket(
        logX(0),
        logX(COMMITTED - 1) + LOG_CELL_W,
        LOG_Y + 36,
        palette.ok,
        'committed through 3',
      )}
      {bracket(
        logX(COMMITTED),
        logX(IN_FLIGHT_END - 1) + LOG_CELL_W,
        LOG_Y + 36,
        palette.warn,
        'done, not committed',
      )}

      {/* The crash, on the record the consumer was holding. */}
      <g opacity={crash}>
        <circle
          cx={logX(IN_FLIGHT_END - 1) + LOG_CELL_W + 4}
          cy={LOG_Y - 36}
          r={17}
          fill={withAlpha(palette.danger, 0.22)}
          stroke={palette.danger}
          strokeWidth={2.2}
        />
        <line
          x1={logX(IN_FLIGHT_END - 1) + LOG_CELL_W - 4}
          y1={LOG_Y - 44}
          x2={logX(IN_FLIGHT_END - 1) + LOG_CELL_W + 12}
          y2={LOG_Y - 28}
          stroke={palette.danger}
          strokeWidth={2.4}
        />
        <line
          x1={logX(IN_FLIGHT_END - 1) + LOG_CELL_W + 12}
          y1={LOG_Y - 44}
          x2={logX(IN_FLIGHT_END - 1) + LOG_CELL_W - 4}
          y2={LOG_Y - 28}
          stroke={palette.danger}
          strokeWidth={2.4}
        />
        <Label
          x={logX(IN_FLIGHT_END - 1) + LOG_CELL_W + 34}
          y={LOG_Y - 36}
          size={15}
          weight={600}
          color={palette.danger}
          anchor="start"
        >
          {'consumer dies'}
        </Label>
      </g>

      {/* The handover. */}
      <g>
        <rect
          x={LOG_LEFT}
          y={consumerY - 38}
          width={430}
          height={76}
          rx={9}
          fill={withAlpha(palette.danger, 0.1)}
          stroke={palette.danger}
          strokeWidth={1.8}
          strokeDasharray="8 7"
        />
        <Label
          x={CONTENT.centreX - 250}
          y={consumerY - 8}
          size={18}
          weight={700}
          color={palette.text}
        >
          {'Consumer 1'}
        </Label>
        <Label x={LOG_LEFT + 215} y={consumerY + 16} size={14} color={palette.danger}>
          {'gone — nothing committed since 3'}
        </Label>

        <g opacity={handover}>
          <Arrow
            from={{ x: LOG_LEFT + 444, y: consumerY }}
            to={{ x: LOG_LEFT + 712, y: consumerY }}
            progress={1}
            color={palette.route}
            width={2.4}
            label="rebalance"
            labelOffset={-16}
          />
          <rect
            x={LOG_LEFT + 726}
            y={consumerY - 38}
            width={430}
            height={76}
            rx={9}
            fill={withAlpha(palette.compute, 0.14)}
            stroke={palette.compute}
            strokeWidth={2}
          />
          {/* Centred on this box (LOG_LEFT + 726, width 430), not on the frame:
              the two boxes are not mirrored about CONTENT.centreX. */}
          <Label
            x={LOG_LEFT + 941}
            y={consumerY - 8}
            size={18}
            weight={700}
            color={palette.text}
          >
            {'Consumer 2'}
          </Label>
          <Label x={LOG_LEFT + 941} y={consumerY + 16} size={14} color={palette.textMuted}>
            {'resumes at offset 4'}
          </Label>
        </g>
      </g>

      {/* Both outcomes, on screen from the start; the cue brings the worse one
          forward rather than introducing it. */}
      {(
        [
          {
            rule: 'Commit after the work',
            result: 'records 4, 5 and 6 run twice',
            colour: palette.warn,
            opacity: 1,
          },
          {
            rule: 'Commit before the work',
            result: 'records 4, 5 and 6 never run',
            colour: palette.danger,
            opacity: worse,
          },
        ] as const
      ).map((row, i) => (
        <g key={row.rule} opacity={row.opacity}>
          <rect
            x={LOG_LEFT + i * 596}
            y={outcomeY}
            width={560}
            height={86}
            rx={9}
            fill={withAlpha(row.colour, 0.1)}
            stroke={row.colour}
            strokeWidth={1.8}
          />
          <Label
            x={LOG_LEFT + 24 + i * 596}
            y={outcomeY + 32}
            size={16}
            weight={700}
            color={row.colour}
            anchor="start"
          >
            {row.rule}
          </Label>
          <Label
            x={LOG_LEFT + 24 + i * 596}
            y={outcomeY + 62}
            size={15}
            color={palette.text}
            anchor="start"
          >
            {row.result}
          </Label>
        </g>
      ))}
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
          {'One answer, three questions'}
        </Label>
        <Caption
          x={CONTENT.centreX}
          y={312}
          lines={['How fast, in what order, and who reads it —', 'all of them are the partition.']}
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

export default function KafkaInternals() {
  return (
    <LessonVideo title={title} eyebrow="Async Systems" cues={cues}>
      <Scene from={2.4} durationInSeconds={14} name="one-log-or-four">
        <SplitScene />
      </Scene>

      <Scene from={16.4} durationInSeconds={36} name="consumer-groups">
        <GroupScene />
      </Scene>

      <Scene from={52.4} durationInSeconds={20} name="commit-and-rebalance">
        <RebalanceScene />
      </Scene>

      <Scene from={72.4} durationInSeconds={7.8} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
