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
import { CONTENT, FPS, HEIGHT, WIDTH, stackTop } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Push, Pull, and Fan-out Strategies';
export const durationInFrames = narrationDuration(cues);
export { cues };

/* ------------------------------------------------------------------ scene 1
 * One picture, four beats. Both strategies are the same author and the same
 * followers; what changes is where the work sits, so this is one scene and the
 * change is drawn rather than cut to (D-028).
 */
const LANE_X = {
  author: CONTENT.left + 16,
  middle: CONTENT.left + 206,
  fanned: CONTENT.left + 406,
  reader: CONTENT.left + 586,
  cost: CONTENT.right - 16,
};
const CHIP_W = 150;
const MID_W = 170;

interface LaneProps {
  y: number;
  height: number;
  head: string;
  colour: string;
  middle: string;
  middleNote: string;
  readerNote: string;
  cost: string;
  costNote: string;
  costTone: string;
  /** Draw the distribution as copies (write) or as a gather (read). */
  shape: 'copies' | 'gather';
  opacity: number;
}

function Lane(props: LaneProps) {
  const palette = usePalette();
  const { y, height, colour, opacity } = props;
  const midY = y + height / 2 + 10;

  return (
    <g opacity={opacity}>
      <rect
        x={CONTENT.left}
        y={y}
        width={CONTENT.right - CONTENT.left}
        height={height}
        rx={12}
        fill={withAlpha(colour, 0.06)}
        stroke={colour}
        strokeWidth={2}
      />
      <Label x={CONTENT.left + 20} y={y + 26} size={20} weight={700} color={colour} anchor="start">
        {props.head}
      </Label>

      <rect
        x={LANE_X.author}
        y={midY - 32}
        width={CHIP_W}
        height={64}
        rx={9}
        fill={withAlpha(palette.client, 0.16)}
        stroke={palette.client}
        strokeWidth={1.6}
      />
      <Label
        x={LANE_X.author + CHIP_W / 2}
        y={midY - 8}
        size={16}
        weight={700}
        color={palette.text}
      >
        {'Author'}
      </Label>
      <Label x={LANE_X.author + CHIP_W / 2} y={midY + 14} size={13} color={palette.textMuted}>
        {'posts once'}
      </Label>

      <Arrow
        from={{ x: LANE_X.author + CHIP_W + 6, y: midY }}
        to={{ x: LANE_X.middle - 6, y: midY }}
        progress={1}
        color={palette.textMuted}
        width={1.8}
      />
      <rect
        x={LANE_X.middle}
        y={midY - 32}
        width={MID_W}
        height={64}
        rx={9}
        fill={withAlpha(colour, 0.16)}
        stroke={colour}
        strokeWidth={1.6}
      />
      <Label x={LANE_X.middle + MID_W / 2} y={midY - 8} size={15} weight={700} color={palette.text}>
        {props.middle}
      </Label>
      <Label x={LANE_X.middle + MID_W / 2} y={midY + 14} size={13} color={palette.textMuted}>
        {props.middleNote}
      </Label>

      {/* Five follower timelines, always drawn. */}
      {Array.from({ length: 5 }, (_, i) => {
        const barY = midY - 46 + i * 18;
        const filled = props.shape === 'copies';
        return (
          <rect
            key={i}
            x={LANE_X.fanned}
            y={barY}
            width={CHIP_W}
            height={14}
            rx={4}
            fill={filled ? withAlpha(colour, 0.34) : 'none'}
            stroke={colour}
            strokeWidth={1.2}
            strokeDasharray={filled ? undefined : '5 4'}
          />
        );
      })}
      <Label x={LANE_X.fanned + CHIP_W / 2} y={midY + 58} size={13} color={palette.textMuted}>
        {props.shape === 'copies' ? 'one row per follower' : 'nothing written'}
      </Label>

      {props.shape === 'copies' ? (
        <Arrow
          from={{ x: LANE_X.middle + MID_W + 6, y: midY }}
          to={{ x: LANE_X.fanned - 6, y: midY }}
          progress={1}
          color={colour}
          width={2.4}
        />
      ) : (
        <Arrow
          from={{ x: LANE_X.reader - 6, y: midY }}
          to={{ x: LANE_X.fanned + CHIP_W + 6, y: midY }}
          progress={1}
          color={colour}
          width={2.4}
        />
      )}

      <rect
        x={LANE_X.reader}
        y={midY - 32}
        width={CHIP_W}
        height={64}
        rx={9}
        fill={withAlpha(palette.compute, 0.16)}
        stroke={palette.compute}
        strokeWidth={1.6}
      />
      <Label
        x={LANE_X.reader + CHIP_W / 2}
        y={midY - 8}
        size={16}
        weight={700}
        color={palette.text}
      >
        {'Reader'}
      </Label>
      <Label x={LANE_X.reader + CHIP_W / 2} y={midY + 14} size={13} color={palette.textMuted}>
        {props.readerNote}
      </Label>

      <text
        x={LANE_X.cost}
        y={midY - 4}
        textAnchor="end"
        fontSize={26}
        fontWeight={700}
        fill={props.costTone}
        style={{ fontFamily: MONO_STACK }}
      >
        {props.cost}
      </text>
      <Label x={LANE_X.cost} y={midY + 24} size={14} color={palette.textMuted} anchor="end">
        {props.costNote}
      </Label>
    </g>
  );
}

function StrategiesScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const write = heldEmphasis(frame, 11 * FPS, 0.42, 16);
  const read = heldEmphasis(frame, 23 * FPS, 0.42, 16);
  const verdict = heldEmphasis(frame, 36 * FPS, 0.3, 16);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'When does the work of distribution happen?'}
      </Label>

      <Lane
        y={CONTENT.top + 50}
        height={162}
        head="Fan out on write — at publish time"
        colour={palette.queue}
        middle="Fan-out worker"
        middleNote="200,000 inserts"
        readerNote="one query, one list"
        cost="300,000/s"
        costNote="inserts of pure distribution"
        costTone={palette.danger}
        shape="copies"
        opacity={write}
      />

      <Lane
        y={CONTENT.top + 230}
        height={162}
        head="Fan out on read — at query time"
        colour={palette.route}
        middle="Stored once"
        middleNote="one row, that is all"
        readerNote="2,000 lookups, merged"
        cost="200 ms"
        costNote="budget, on every refresh"
        costTone={palette.danger}
        shape="gather"
        opacity={read}
      />

      <g opacity={verdict}>
        <rect
          x={CONTENT.left}
          y={CONTENT.bottom - 102}
          width={CONTENT.right - CONTENT.left}
          height={88}
          rx={12}
          fill={withAlpha(palette.accent, 0.1)}
          stroke={palette.accent}
          strokeWidth={2}
        />
        <Label
          x={CONTENT.centreX}
          y={CONTENT.bottom - 72}
          size={21}
          weight={700}
          color={palette.accent}
        >
          {'How many times is this read, and by how many people?'}
        </Label>
        <Label x={CONTENT.centreX} y={CONTENT.bottom - 40} size={17} color={palette.text}>
          {'High reads per write with a bounded audience: write. Otherwise: read.'}
        </Label>
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2
 * The tail, then the hybrid. One distribution, three beats: the shape, the
 * burst it causes, and the split that fixes it.
 */
const BARS = [
  { label: '0–500', share: 0.74, height: 0.92 },
  { label: '500–5k', share: 0.21, height: 0.3 },
  { label: '5k–50k', share: 0.042, height: 0.12 },
  { label: '50k–1M', share: 0.007, height: 0.05 },
  { label: '1M+', share: 0.001, height: 0.02 },
];

const BAR_W = 148;
const BAR_GAP = 22;
const BAR_LEFT = CONTENT.left + 40;
const BASE_Y = CONTENT.top + 268;
const BAR_MAX = 170;

function CelebrityScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const burst = heldEmphasis(frame, 6 * FPS, 0.42, 16);
  const wasted = heldEmphasis(frame, 13 * FPS, 0.42, 14);
  const hybrid = heldEmphasis(frame, 20 * FPS, 0.3, 18);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'Audience sizes are not normally distributed'}
      </Label>

      {BARS.map((bar, i) => {
        const x = BAR_LEFT + i * (BAR_W + BAR_GAP);
        const h = bar.height * BAR_MAX;
        const tail = i >= 3;
        const colour = tail ? palette.danger : palette.queue;
        return (
          <g key={bar.label} opacity={tail ? burst : 1}>
            <rect
              x={x}
              y={BASE_Y - h}
              width={BAR_W}
              height={h}
              rx={5}
              fill={withAlpha(colour, 0.3)}
              stroke={colour}
              strokeWidth={1.6}
            />
            <Label x={x + BAR_W / 2} y={BASE_Y + 22} size={15} color={palette.text}>
              {bar.label}
            </Label>
            <Label x={x + BAR_W / 2} y={BASE_Y + 44} size={13} color={palette.textMuted} mono>
              {`${(bar.share * 100).toFixed(bar.share < 0.01 ? 1 : 0)}%`}
            </Label>
          </g>
        );
      })}
      <Label x={BAR_LEFT} y={CONTENT.top + 56} size={15} color={palette.textMuted} anchor="start">
        {'accounts, by follower count'}
      </Label>

      <g opacity={burst}>
        <rect
          x={CONTENT.right - 320}
          y={CONTENT.top + 60}
          width={320}
          height={160}
          rx={12}
          fill={withAlpha(palette.danger, 0.1)}
          stroke={palette.danger}
          strokeWidth={2}
        />
        <Label
          x={CONTENT.right - 296}
          y={CONTENT.top + 92}
          size={16}
          color={palette.textMuted}
          anchor="start"
        >
          {'one post, 40 M followers'}
        </Label>
        <text
          x={CONTENT.right - 296}
          y={CONTENT.top + 136}
          fontSize={34}
          fontWeight={700}
          fill={palette.danger}
          style={{ fontFamily: MONO_STACK }}
        >
          {'40,000,000'}
        </text>
        <Label
          x={CONTENT.right - 296}
          y={CONTENT.top + 166}
          size={15}
          color={palette.text}
          anchor="start"
        >
          {'inserts, in a burst'}
        </Label>
        <Label
          x={CONTENT.right - 296}
          y={CONTENT.top + 194}
          size={15}
          weight={700}
          color={palette.danger}
          anchor="start"
          opacity={wasted}
        >
          {'most never read'}
        </Label>
      </g>

      {/* The hybrid, drawn as a slot from the first frame and filled on cue. */}
      <rect
        x={CONTENT.left}
        y={CONTENT.top + 330}
        width={CONTENT.right - CONTENT.left}
        height={168}
        rx={12}
        fill={hybrid > 0.5 ? withAlpha(palette.ok, 0.08) : 'none'}
        stroke={hybrid > 0.5 ? palette.ok : palette.border}
        strokeWidth={2}
        strokeDasharray={hybrid > 0.5 ? undefined : '9 8'}
      />
      <g opacity={hybrid}>
        <Label
          x={CONTENT.left + 26}
          y={CONTENT.top + 364}
          size={21}
          weight={700}
          color={palette.ok}
          anchor="start"
        >
          {'What every large feed converges on'}
        </Label>
        {(
          [
            {
              head: 'Ordinary accounts',
              body: 'fanned out on write — wide and cheap',
            },
            {
              head: 'The heavy tail',
              body: 'not distributed at all; merged in at read time',
            },
            {
              head: 'The threshold',
              body: 'followers and posting rate — never a constant',
            },
          ] as const
        ).map((col, i) => (
          <g
            key={col.head}
            transform={`translate(${CONTENT.left + 26 + i * 380} ${CONTENT.top + 400})`}
          >
            <rect x={0} y={0} width={4} height={62} rx={2} fill={palette.ok} />
            <Label x={18} y={24} size={18} weight={700} color={palette.text} anchor="start">
              {col.head}
            </Label>
            <Label x={18} y={50} size={15} color={palette.textMuted} anchor="start">
              {col.body}
            </Label>
          </g>
        ))}
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3 */
const POLL_WINS = [
  {
    head: 'The client cannot hold a connection',
    body: 'a backgrounded app, a partner batch job, a corporate proxy',
  },
  {
    head: 'Only the latest value matters',
    body: 'polling coalesces; push delivers forty and the client keeps one',
  },
  { head: 'Freshness is loose', body: 'a badge count that may be thirty seconds stale' },
  {
    head: 'A large, mostly idle audience',
    body: 'ten million held connections for users who check twice a day',
  },
];

function PollingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const rowH = 84;
  const top = stackTop(POLL_WINS.length, rowH, 14) + 10;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'Where polling beats a push channel'}
      </Label>
      {POLL_WINS.map((row, i) => {
        const y = top + i * (rowH + 14);
        return (
          <g key={row.head} opacity={heldEmphasis(frame, (2 + i * 3) * FPS, 0.5, 14)}>
            <rect
              x={CONTENT.left}
              y={y}
              width={CONTENT.right - CONTENT.left}
              height={rowH}
              rx={11}
              fill={withAlpha(palette.route, 0.07)}
              stroke={palette.route}
              strokeWidth={1.8}
            />
            <rect
              x={CONTENT.left}
              y={y + 20}
              width={4}
              height={rowH - 40}
              rx={2}
              fill={palette.route}
            />
            <Label
              x={CONTENT.left + 32}
              y={y + 32}
              size={20}
              weight={700}
              color={palette.text}
              anchor="start"
            >
              {row.head}
            </Label>
            <Label
              x={CONTENT.left + 32}
              y={y + 62}
              size={16}
              color={palette.textMuted}
              anchor="start"
            >
              {row.body}
            </Label>
          </g>
        );
      })}
      <Label x={CONTENT.centreX} y={CONTENT.bottom - 20} size={17} weight={600} color={palette.ok}>
        {
          'The usual compromise: push a thin “something changed”, and let the client pull the detail'
        }
      </Label>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4 */
function BackfillScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const needs = heldEmphasis(frame, 2 * FPS, 0.5, 14);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'A pushed view is derived state, and derived state drifts'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={CONTENT.top + 76}
        lines={[
          'An hour of fan-out downtime leaves a hole in every timeline,',
          'and nothing in the read path will notice',
        ]}
        size={21}
        color={palette.text}
        lineHeight={1.5}
      />
      {(
        [
          { head: 'Idempotent', body: 'running it twice must not duplicate entries' },
          { head: 'Rate-limited', body: 'rebuilding millions at once is a self-inflicted spike' },
          { head: 'Verifiable', body: 'sample the materialised view against the source query' },
        ] as const
      ).map((req, i) => (
        <g key={req.head} opacity={needs}>
          <rect
            x={CONTENT.left + i * 392}
            y={CONTENT.top + 170}
            width={368}
            height={256}
            rx={12}
            fill={withAlpha(palette.ok, 0.07)}
            stroke={palette.ok}
            strokeWidth={2}
          />
          <Label
            x={CONTENT.left + i * 392 + 184}
            y={CONTENT.top + 234}
            size={26}
            weight={700}
            color={palette.ok}
          >
            {req.head}
          </Label>
          <Caption
            x={CONTENT.left + i * 392 + 184}
            y={CONTENT.top + 288}
            lines={req.body.split(' ').reduce<string[]>((lines, word) => {
              const last = lines[lines.length - 1];
              if (last && (last + ' ' + word).length <= 28)
                lines[lines.length - 1] = `${last} ${word}`;
              else lines.push(word);
              return lines;
            }, [])}
            size={18}
            color={palette.text}
            lineHeight={1.5}
          />
        </g>
      ))}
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
          {'No single strategy survives the tail'}
        </Label>
        <Caption
          x={CONTENT.centreX}
          y={312}
          lines={['Pre-build what is bounded.', 'Merge what is not.']}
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

export default function PushVsPull() {
  return (
    <LessonVideo title={title} eyebrow="Async Systems" cues={cues}>
      <Scene from={2.4} durationInSeconds={43} name="two-strategies">
        <StrategiesScene />
      </Scene>

      <Scene from={45.4} durationInSeconds={27} name="the-tail">
        <CelebrityScene />
      </Scene>

      <Scene from={72.4} durationInSeconds={14} name="where-polling-wins">
        <PollingScene />
      </Scene>

      <Scene from={86.4} durationInSeconds={7} name="backfill">
        <BackfillScene />
      </Scene>

      <Scene from={93.4} durationInSeconds={7.4} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
