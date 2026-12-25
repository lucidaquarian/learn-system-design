import { useCurrentFrame } from 'remotion';
import {
  Caption,
  FONT,
  Label,
  MONO_STACK,
  Stage,
  easeInOut,
  heldEmphasis,
  progress,
  usePalette,
  withAlpha,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CONTENT, FPS, HEIGHT, WIDTH } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Deprecating Systems Without Breaking Users';
export const durationInFrames = narrationDuration(cues);
export { cues };

const depBeat = (frame: number, at: number, rest = 0.45, duration = 16) =>
  heldEmphasis(frame, at * FPS, rest, duration);

const depRinged = (seconds: number, beats: readonly number[]): number =>
  beats.reduce<number>((best, at, i) => (seconds >= at ? i : best), -1);

function DepBand({
  readout,
  note,
  tone,
  top = 524,
  height = 72,
}: {
  readout: string;
  note: readonly string[];
  tone: string;
  top?: number;
  height?: number;
}) {
  const palette = usePalette();
  return (
    <g>
      <rect
        x={CONTENT.left}
        y={top}
        width={CONTENT.right - CONTENT.left}
        height={height}
        rx={10}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      {/* 26 characters at this size is the ceiling before the note's column. */}
      <text
        x={CONTENT.left + 24}
        y={top + height / 2 + 8}
        fontSize={22}
        fontWeight={700}
        fill={tone}
        style={{ fontFamily: MONO_STACK }}
      >
        {readout}
      </text>
      <Caption
        x={CONTENT.right - 24}
        y={top + 26}
        lines={[...note]}
        size={17}
        anchor="end"
        color={palette.text}
        lineHeight={1.5}
      />
    </g>
  );
}

/* ------------------------------------------------------------------ scene 1
 * Two traffic distributions with the same volume, and the window the data was
 * taken over. All of it is drawn at frame 0; the beats move the emphasis.
 */
/** Share of calls per segment, left to right. */
const SKEWED = [0.42, 0.33, 0.23, 0.004, 0.004, 0.004, 0.004] as const;
const EVEN = [0.16, 0.15, 0.15, 0.14, 0.14, 0.13, 0.13] as const;

/** Days ago, within a 90-day window, that a caller was last seen. */
const CALL_MARKS = [2, 3, 5, 9, 14, 21, 30, 44, 61, 83] as const;

function DistributionPanel({
  x,
  title: panelTitle,
  shares,
  headline,
  detail,
  tone,
  ring,
  readoutOpacity,
}: {
  x: number;
  title: string;
  shares: readonly number[];
  headline: string;
  detail: readonly string[];
  tone: string;
  ring: number;
  readoutOpacity: number;
}) {
  const palette = usePalette();
  const w = 552;
  const barLeft = x + 28;
  const barWidth = w - 56;

  let offset = 0;
  return (
    <g>
      <rect
        x={x}
        y={104}
        width={w}
        height={222}
        rx={12}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      <rect
        x={x - 4}
        y={100}
        width={w + 8}
        height={230}
        rx={15}
        fill="none"
        stroke={tone}
        strokeWidth={2}
        opacity={ring * 0.9}
      />
      <Label x={x + 28} y={142} size={20} weight={700} color={palette.text} anchor="start">
        {panelTitle}
      </Label>
      <Label x={x + w - 28} y={142} size={16} color={palette.textMuted} anchor="end">
        {'same call volume'}
      </Label>

      {shares.map((share, i) => {
        const segX = barLeft + offset * barWidth;
        const segW = Math.max(3, share * barWidth - 3);
        offset += share;
        return (
          <rect
            key={i}
            x={segX}
            y={170}
            width={segW}
            height={38}
            rx={5}
            fill={withAlpha(tone, 0.28 + 0.1 * (i % 2))}
            stroke={tone}
            strokeWidth={1.3}
          />
        );
      })}

      <g opacity={readoutOpacity}>
        <text
          x={x + 28}
          y={252}
          fontSize={21}
          fontWeight={700}
          fill={tone}
          style={{ fontFamily: MONO_STACK }}
        >
          {headline}
        </text>
        <Caption
          x={x + 28}
          y={276}
          lines={[...detail]}
          size={16}
          anchor="start"
          color={palette.textMuted}
          lineHeight={1.5}
        />
      </g>
    </g>
  );
}

function MeasureScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const readouts = depBeat(frame, 6.0, 0.4);
  const ringed = depRinged(seconds, [12.0]);
  const window = depBeat(frame, 17.0, 0.45);

  const axisLeft = CONTENT.left + 190;
  const axisRight = CONTENT.right - 40;
  const dayX = (d: number) => axisRight - ((axisRight - axisLeft) * d) / 90;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'Measure before you announce'}
      </Label>

      <DistributionPanel
        x={64}
        title="Three partners and a long tail"
        shares={SKEWED}
        headline="3 you can ring"
        detail={['and 180 integrations you cannot identify,', 'holding 0.4% of the calls.']}
        tone={palette.danger}
        ring={ringed === 0 ? progress(frame, 12 * FPS, 14, easeInOut) : 0}
        readoutOpacity={readouts}
      />
      <DistributionPanel
        x={664}
        title="Four hundred named customers"
        shares={EVEN}
        headline="400 you can email"
        detail={['every one with an account manager', 'and an address that reaches a person.']}
        tone={palette.ok}
        ring={0}
        readoutOpacity={readouts}
      />

      {/* the window the measurement was taken over */}
      <g opacity={window}>
        <rect
          x={CONTENT.left}
          y={352}
          width={CONTENT.right - CONTENT.left}
          height={148}
          rx={12}
          fill={palette.surface}
          stroke={palette.border}
          strokeWidth={1.4}
        />
        <Caption
          x={CONTENT.left + 28}
          y={404}
          lines={['Last seen,', 'per caller']}
          size={17}
          anchor="start"
          color={palette.textMuted}
          lineHeight={1.5}
        />
        <line
          x1={axisLeft}
          y1={442}
          x2={axisRight}
          y2={442}
          stroke={palette.border}
          strokeWidth={1.8}
        />
        <rect
          x={dayX(7)}
          y={392}
          width={axisRight - dayX(7)}
          height={72}
          rx={8}
          fill={withAlpha(palette.accent, 0.14)}
          stroke={palette.accent}
          strokeWidth={1.5}
        />
        <Label x={axisRight} y={372} size={15} color={palette.accent} anchor="end">
          {'the 7 days you looked at'}
        </Label>
        {CALL_MARKS.map((d) => (
          <circle
            key={d}
            cx={dayX(d)}
            cy={442}
            r={7}
            fill={d > 7 ? palette.warn : palette.textMuted}
          />
        ))}
        <Label x={axisLeft} y={478} size={14} color={palette.textMuted} anchor="start">
          {'90 days ago'}
        </Label>
        <Label x={axisRight} y={478} size={14} color={palette.textMuted} anchor="end">
          {'today'}
        </Label>
      </g>

      <DepBand
        readout="distinct callers"
        note={[
          'Call volume says how much traffic you would lose.',
          'It never says how many conversations you owe.',
        ]}
        tone={palette.accent}
        top={516}
        height={64}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2
 * The checklist and what the caller hears, both complete at frame 0.
 */
const READY_LIST = [
  'Exists, in production',
  'Documented',
  'At parity for what they use',
  'A guide that is a diff',
  'A tool, where you can build one',
] as const;

function ReplacementScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const heard = depBeat(frame, 6.0, 0.5);
  const effort = depBeat(frame, 12.0, 0.45);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'What has to be true before the notice goes out'}
      </Label>

      <rect
        x={64}
        y={104}
        width={552}
        height={400}
        rx={12}
        fill={palette.surface}
        stroke={palette.ok}
        strokeWidth={1.8}
      />
      <Label x={92} y={142} size={21} weight={700} color={palette.ok} anchor="start">
        {'The replacement'}
      </Label>
      {READY_LIST.map((item, i) => (
        <g key={item}>
          <polyline
            points={`${92},${190 + i * 52} ${98},${196 + i * 52} ${108},${182 + i * 52}`}
            fill="none"
            stroke={palette.ok}
            strokeWidth={2.4}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Label x={124} y={190 + i * 52} size={18} color={palette.text} anchor="start">
            {item}
          </Label>
        </g>
      ))}

      <line x1={92} y1={436} x2={588} y2={436} stroke={palette.border} strokeWidth={1} />
      <Caption
        x={92}
        y={464}
        lines={[
          'Parity is checked against the usage data you',
          'just collected, not against the endpoint list.',
        ]}
        size={16}
        anchor="start"
        color={palette.textMuted}
        lineHeight={1.5}
      />

      <Label x={940} y={128} size={19} weight={650} color={palette.textMuted}>
        {'What the caller hears'}
      </Label>
      <g opacity={heard}>
        <rect
          x={664}
          y={150}
          width={552}
          height={110}
          rx={12}
          fill={withAlpha(palette.danger, 0.12)}
          stroke={palette.danger}
          strokeWidth={1.6}
        />
        <Label x={692} y={186} size={19} weight={650} color={palette.danger} anchor="start">
          {'Notice, no replacement'}
        </Label>
        <Label x={692} y={222} size={17} color={palette.text} anchor="start">
          {'"Nothing we can do yet." Filed, and forgotten.'}
        </Label>

        <rect
          x={664}
          y={276}
          width={552}
          height={110}
          rx={12}
          fill={withAlpha(palette.ok, 0.12)}
          stroke={palette.ok}
          strokeWidth={1.6}
        />
        <Label x={692} y={312} size={19} weight={650} color={palette.ok} anchor="start">
          {'Notice, replacement, guide'}
        </Label>
        <Label x={692} y={348} size={17} color={palette.text} anchor="start">
          {'"Half a day." A ticket with an estimate on it.'}
        </Label>
      </g>

      <g opacity={effort}>
        <rect
          x={664}
          y={408}
          width={552}
          height={96}
          rx={12}
          fill={palette.surfaceAlt}
          stroke={palette.warn}
          strokeWidth={1.6}
        />
        <Label x={692} y={444} size={19} weight={650} color={palette.warn} anchor="start">
          {'More than a day of their time'}
        </Label>
        <Label x={692} y={476} size={17} color={palette.text} anchor="start">
          {'Then your timeline needs two of their quarters.'}
        </Label>
      </g>

      <DepBand
        readout="the guide is a diff"
        note={[
          'This request becomes that one, this field moves there.',
          'Not an essay about the new architecture.',
        ]}
        tone={palette.accent}
        top={520}
        height={66}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3
 * One timeline across four beats. Every lane is drawn from the first frame at
 * reduced emphasis and comes forward on its cue — the scene is never a date
 * with nothing under it.
 */
const TL_LEFT = 430;
const TL_RIGHT = 1190;
/** Position for a month offset from the sunset date, -6 to +1. */
const monthX = (m: number) => TL_LEFT + ((m + 6) / 7) * (TL_RIGHT - TL_LEFT);

function TimelineLane({
  y,
  label,
  from,
  to,
  tone,
  opacity,
  stripes = 0,
}: {
  y: number;
  label: string;
  from: number;
  to: number;
  tone: string;
  opacity: number;
  stripes?: number;
}) {
  const palette = usePalette();
  const x0 = monthX(from);
  const x1 = monthX(to);
  return (
    <g opacity={opacity}>
      <Label x={CONTENT.left} y={y + 13} size={16} color={palette.text} anchor="start">
        {label}
      </Label>
      {stripes > 0 ? (
        Array.from({ length: stripes }, (_, i) => {
          // Each brownout is longer than the last, and closer to the date.
          const w = 10 + i * 14;
          // Laid out by right edge, so the last brownout ends at the date
          // rather than past it.
          const cx = x0 + ((x1 - x0) * (i + 1)) / stripes - w / 2 - 5;
          return (
            <rect
              key={i}
              x={cx - w / 2}
              y={y}
              width={w}
              height={26}
              rx={4}
              fill={withAlpha(tone, 0.5)}
              stroke={tone}
              strokeWidth={1.3}
            />
          );
        })
      ) : (
        <rect
          x={x0}
          y={y}
          width={x1 - x0}
          height={26}
          rx={6}
          fill={withAlpha(tone, 0.26)}
          stroke={tone}
          strokeWidth={1.4}
        />
      )}
    </g>
  );
}

function TimelineScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const inBand = depBeat(frame, 6.0, 0.45);
  const people = depBeat(frame, 12.0, 0.45);
  const brownouts = depBeat(frame, 18.0, 0.4);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'A date, and signals that escalate towards it'}
      </Label>

      {/* the axis, with every marker present from the first frame */}
      <line x1={TL_LEFT} y1={150} x2={TL_RIGHT} y2={150} stroke={palette.border} strokeWidth={2} />
      {[-6, -4, -3, -2, 0, 1].map((m) => (
        <g key={m}>
          <line
            x1={monthX(m)}
            y1={142}
            x2={monthX(m)}
            y2={m === 0 ? 480 : 158}
            stroke={m === 0 ? palette.danger : palette.border}
            strokeWidth={m === 0 ? 2.4 : 1.6}
          />
          <Label
            x={monthX(m)}
            y={126}
            size={15}
            color={m === 0 ? palette.danger : palette.textMuted}
          >
            {m === 0 ? 'sunset' : m > 0 ? `T+${m}m` : `T${m}m`}
          </Label>
        </g>
      ))}
      <Label x={monthX(-6)} y={182} size={15} color={palette.accent}>
        {'announce'}
      </Label>

      <TimelineLane
        y={212}
        label="Sunset header on every response"
        from={-6}
        to={0}
        tone={palette.accent}
        opacity={inBand}
      />
      <TimelineLane
        y={268}
        label="Warning in the body, line in the log"
        from={-4}
        to={0}
        tone={palette.accent}
        opacity={inBand}
      />
      <TimelineLane
        y={324}
        label="Countdown per caller, on a dashboard"
        from={-4}
        to={0}
        tone={palette.route}
        opacity={people}
      />
      <TimelineLane
        y={380}
        label="Email: owners, then their roadmap"
        from={-3}
        to={-1}
        tone={palette.route}
        opacity={people}
      />
      <TimelineLane
        y={436}
        label="Brownouts: an hour, then a day"
        from={-2}
        to={0}
        tone={palette.warn}
        opacity={brownouts}
        stripes={5}
      />

      <Label x={monthX(0) - 12} y={498} size={15} color={palette.danger} anchor="end">
        {'off: a flag, reversible'}
      </Label>
      <Label x={monthX(1)} y={182} size={15} color={palette.textMuted}>
        {'delete'}
      </Label>

      <DepBand
        readout="a date becomes an experience"
        note={[
          'A sunset in nine weeks is something to deal with later.',
          'A 500 at 14:00 on Tuesday is a ticket today.',
        ]}
        tone={palette.warn}
        top={524}
        height={66}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4
 * Three kinds of caller and five honest answers, all on screen at frame 0.
 */
const KINDS = [
  { key: 'cannot', title: 'Cannot', note: 'Frozen firmware, a six-month certification.' },
  { key: 'willnot', title: 'Will not', note: 'Nothing is broken for them, and no benefit.' },
  { key: 'unknown', title: 'Does not know', note: 'A script with a token and no owner.' },
] as const;

const ANSWERS = [
  {
    key: 'everyone',
    title: ['Extend for', 'everyone'],
    note: ['Cheap today.', 'Teaches that dates', 'are opening offers.'],
    cost: 'Costs: every later date',
    bad: true,
  },
  {
    key: 'them',
    title: ['Extend for them,', 'with a date'],
    note: ['A named exception,', 'an owner each side,', 'sometimes a price.'],
    cost: 'Costs: one exception',
    bad: false,
  },
  {
    key: 'freeze',
    title: ['Freeze the', 'old path'],
    note: ['No new callers,', 'security fixes only,', 'a maintenance owner.'],
    cost: 'Costs: a system kept',
    bad: false,
  },
  {
    key: 'break',
    title: ['Break them,', 'deliberately'],
    note: ['Measure the radius,', 'warn support, pick', 'a quiet window.'],
    cost: 'Costs: an afternoon',
    bad: false,
  },
  {
    key: 'doit',
    title: ['Migrate them', 'yourself'],
    note: ['For twenty callers,', 'cheaper than a year', 'of chasing them.'],
    cost: 'Costs: your own time',
    bad: false,
  },
] as const;

function NeverMigrateScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const first = depBeat(frame, 6.0, 0.5);
  const rest = depBeat(frame, 12.0, 0.5);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'The callers who will not be moving'}
      </Label>

      {KINDS.map((kind, i) => {
        const x = CONTENT.left + i * 393;
        return (
          <g key={kind.key}>
            <rect
              x={x}
              y={104}
              width={365}
              height={78}
              rx={10}
              fill={palette.surfaceAlt}
              stroke={palette.border}
              strokeWidth={1.3}
            />
            <Label x={x + 20} y={132} size={19} weight={700} color={palette.text} anchor="start">
              {kind.title}
            </Label>
            <Label x={x + 20} y={160} size={15} color={palette.textMuted} anchor="start">
              {kind.note}
            </Label>
          </g>
        );
      })}

      {ANSWERS.map((answer, i) => {
        const x = CONTENT.left + i * 233;
        const tone = answer.bad ? palette.danger : palette.ok;
        return (
          <g key={answer.key} opacity={answer.bad ? first : rest}>
            <rect
              x={x}
              y={206}
              width={217}
              height={286}
              rx={12}
              fill={palette.surface}
              stroke={tone}
              strokeWidth={1.6}
            />
            <rect x={x} y={206} width={217} height={4} rx={2} fill={tone} />
            <Label x={x + 18} y={244} size={15} mono color={tone} anchor="start">
              {String(i + 1)}
            </Label>
            <Caption
              x={x + 18}
              y={282}
              lines={[...answer.title]}
              size={18}
              anchor="start"
              color={palette.text}
              lineHeight={1.35}
            />
            <Caption
              x={x + 18}
              y={364}
              lines={[...answer.note]}
              size={15}
              anchor="start"
              color={palette.textMuted}
              lineHeight={1.55}
            />
            <line
              x1={x + 18}
              y1={436}
              x2={x + 199}
              y2={436}
              stroke={palette.border}
              strokeWidth={1}
            />
            <Label x={x + 18} y={462} size={14} color={tone} anchor="start">
              {answer.cost}
            </Label>
          </g>
        );
      })}

      <DepBand
        readout="undecided means one"
        note={[
          'The other four are all defensible positions.',
          'Not choosing is not, and it chooses the first.',
        ]}
        tone={palette.danger}
        top={512}
        height={66}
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
      <Label x={CONTENT.centreX} y={236} size={FONT.heading} color={palette.textMuted}>
        {'Before the first notice goes out'}
      </Label>
      <Label x={CONTENT.centreX} y={304} size={38} weight={650} color={palette.text}>
        {'What is the date, and who owns it?'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={364}
        lines={[
          'And what happens, specifically, to whoever',
          'is still calling on the morning after?',
        ]}
        size={25}
        color={palette.textMuted}
        lineHeight={1.45}
      />
      <rect
        x={CONTENT.centreX - 38}
        y={436}
        width={76}
        height={3}
        rx={2}
        fill={palette.accent}
        opacity={progress(frame, 12, 16, easeInOut)}
      />
    </Stage>
  );
}

export default function Deprecation() {
  return (
    <LessonVideo title={title} eyebrow="Designing for Change" cues={cues}>
      <Scene from={2.4} durationInSeconds={22} name="measure">
        <MeasureScene />
      </Scene>

      <Scene from={24.4} durationInSeconds={20} name="replacement">
        <ReplacementScene />
      </Scene>

      <Scene from={44.4} durationInSeconds={26} name="timeline">
        <TimelineScene />
      </Scene>

      <Scene from={70.4} durationInSeconds={17} name="never-migrate">
        <NeverMigrateScene />
      </Scene>

      <Scene from={87.4} durationInSeconds={7.4} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
