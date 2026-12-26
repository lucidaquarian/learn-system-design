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
import { CONTENT, FPS, HEIGHT, WIDTH, stackTop } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Running an RFC Review';
export const durationInFrames = narrationDuration(cues);
export { cues };

/** Emphasis keyed to a scene-local cue in seconds. Held, never faded in. */
const rfcBeat = (frame: number, at: number, rest = 0.45, duration = 16) =>
  heldEmphasis(frame, at * FPS, rest, duration);

/** Index of the latest beat whose second has passed. */
const rfcActive = (seconds: number, beats: readonly number[]): number =>
  beats.reduce<number>((best, at, i) => (seconds >= at ? i : best), 0);

/** The running band along the bottom of every scene. */
function RfcBand({
  readout,
  note,
  tone,
  top = 540,
  height = 58,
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
      {/* 26 characters at this size before the note's column starts. */}
      <text
        x={CONTENT.left + 22}
        y={top + height / 2 + 7}
        fontSize={21}
        fontWeight={700}
        fill={tone}
        style={{ fontFamily: MONO_STACK }}
      >
        {readout}
      </text>
      <Caption
        x={CONTENT.right - 22}
        y={top + 22}
        lines={[...note]}
        size={16}
        anchor="end"
        color={palette.text}
        lineHeight={1.5}
      />
    </g>
  );
}

/* ------------------------------------------------------------------ scene 1
 * Twenty-two comments, one object across three beats. Every cell is outlined
 * from the first frame; the beats fill them in and move three of them out, so
 * nothing is conjured and the count is readable throughout.
 */
const COMMENT_COUNT = 22;
const MEETING_INDICES = [6, 13, 19];

const COMMENT_BEATS = [0, 6.0, 12.0] as const;

const COMMENT_BAND = [
  {
    readout: '22 comments',
    note: ['The review started when the document went out,', 'not when the meeting starts.'],
  },
  {
    readout: '19 closed in writing',
    note: ['Answered in the thread, by the author,', 'before anyone books an hour of six people.'],
  },
  {
    readout: '3 to the meeting',
    note: ['The agenda is this list in the author\u2019s ordering,', 'most consequential first.'],
  },
] as const;

function CommentFlowScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const active = rfcActive(seconds, COMMENT_BEATS);
  const band = COMMENT_BAND[active] as (typeof COMMENT_BAND)[number];

  const cellW = 96;
  const cellH = 54;
  const cols = 11;
  const gridX = CONTENT.left + 12;
  const gridY = 168;
  const answered = progress(frame, 6.0 * FPS, 30, easeInOut);
  const lifted = progress(frame, 12.0 * FPS, 22, easeInOut);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'RFC: per-tenant rate limits on the public API'}
      </Label>

      <Label x={gridX} y={140} size={19} weight={650} color={palette.text} anchor="start">
        {'Comments on the document'}
      </Label>

      {Array.from({ length: COMMENT_COUNT }, (_, i) => {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const rank = MEETING_INDICES.indexOf(i);
        const toMeeting = rank !== -1;
        // Each cell fills in turn across the second beat, so the count visibly
        // drains rather than switching in one frame.
        const fill = toMeeting ? 0 : Math.max(0, Math.min(1, answered * COMMENT_COUNT - i * 0.8));
        const homeX = gridX + col * (cellW + 8);
        const homeY = gridY + row * (cellH + 8);
        const dx = toMeeting ? lifted * (768 + rank * 120 - homeX) : 0;
        const dy = toMeeting ? lifted * (396 - homeY) : 0;
        return (
          <g key={i} transform={`translate(${dx} ${dy})`}>
            <rect
              x={homeX}
              y={homeY}
              width={cellW}
              height={cellH}
              rx={7}
              fill={toMeeting ? withAlpha(palette.warn, 0.18) : withAlpha(palette.ok, 0.22 * fill)}
              stroke={toMeeting ? palette.warn : fill > 0.5 ? palette.ok : palette.border}
              strokeWidth={toMeeting ? 2 : 1.4}
            />
            <rect
              x={homeX + 12}
              y={homeY + 16}
              width={cellW - 24}
              height={5}
              rx={2.5}
              fill={toMeeting ? palette.warn : palette.border}
              opacity={0.8}
            />
            <rect
              x={homeX + 12}
              y={homeY + 30}
              width={(cellW - 24) * 0.6}
              height={5}
              rx={2.5}
              fill={toMeeting ? palette.warn : palette.border}
              opacity={0.8}
            />
          </g>
        );
      })}

      {/* Both bins are outlined from frame 0, so the comments move into slots
          the viewer is already looking at rather than into empty space. */}
      <rect
        x={CONTENT.left}
        y={356}
        width={560}
        height={152}
        rx={12}
        fill={withAlpha(palette.ok, 0.07 * answered)}
        stroke={palette.ok}
        strokeWidth={1.6}
        strokeDasharray={answered > 0.5 ? undefined : '8 7'}
        opacity={0.5 + 0.5 * answered}
      />
      <text
        x={CONTENT.left + 28}
        y={428}
        fontSize={54}
        fontWeight={700}
        fill={palette.ok}
        opacity={0.5 + 0.5 * answered}
        style={{ fontFamily: MONO_STACK }}
      >
        {String(Math.round(19 * answered))}
      </text>
      <Label
        x={CONTENT.left + 118}
        y={400}
        size={21}
        weight={650}
        color={palette.text}
        anchor="start"
        opacity={0.5 + 0.5 * answered}
      >
        {'Answered in the thread'}
      </Label>
      <Label
        x={CONTENT.left + 118}
        y={428}
        size={17}
        color={palette.textMuted}
        anchor="start"
        opacity={0.5 + 0.5 * answered}
      >
        {'In writing, by the author, before the hour'}
      </Label>
      <Label
        x={CONTENT.left + 28}
        y={478}
        size={17}
        color={palette.textMuted}
        anchor="start"
        opacity={0.5 + 0.5 * answered}
      >
        {'Too vague to answer in writing is too vague to meet about.'}
      </Label>

      <rect
        x={656}
        y={356}
        width={560}
        height={152}
        rx={12}
        fill={withAlpha(palette.warn, 0.08 * lifted)}
        stroke={palette.warn}
        strokeWidth={1.6}
        strokeDasharray={lifted > 0.6 ? undefined : '8 7'}
        opacity={0.5 + 0.5 * lifted}
      />
      <Label
        x={936}
        y={482}
        size={19}
        weight={650}
        color={palette.warn}
        opacity={0.5 + 0.5 * lifted}
      >
        {'Still open \u2014 and this list is the agenda'}
      </Label>

      <RfcBand readout={band.readout} note={band.note} tone={palette.accent} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2
 * Five real comments with their verdicts. All five rows are drawn at frame 0
 * and every verdict slot is outlined; the beats fill the slots in.
 */
const RFC_COMMENTS = [
  {
    key: 'bucket',
    text: '"Why a token bucket rather than a sliding window?"',
    verdict: 'preference',
    at: 6.0,
    tone: 'muted' as const,
  },
  {
    key: 'naming',
    text: '"Nit: rl.tenant.burst should match the other config keys."',
    verdict: 'non-blocking',
    at: 6.0,
    tone: 'muted' as const,
  },
  {
    key: 'redis',
    text: '"This adds a Redis round trip to every request. What if it is down?"',
    verdict: 'blocking',
    at: 11.4,
    tone: 'danger' as const,
  },
  {
    key: 'customer',
    text: '"Our largest customer runs at about four times the proposed default."',
    verdict: 'blocking',
    at: 11.4,
    tone: 'danger' as const,
  },
  {
    key: 'sidecar',
    text: '"I would build this as a sidecar rather than in the gateway."',
    verdict: 'a different design',
    at: 16.6,
    tone: 'accent' as const,
  },
] as const;

const VERDICT_BEATS = [0, 6.0, 11.4, 16.6] as const;

const VERDICT_BAND = [
  {
    readout: 'blocking or not',
    note: ['The test: can the commenter name a consequence', 'they are not willing to accept?'],
  },
  {
    readout: 'the author may decline',
    note: ['A preference and a nit are worth having,', 'and neither of them stops anything.'],
  },
  {
    readout: 'neither is a criticism',
    note: ['One is an answer the document owed.', 'The other is a fact from outside it.'],
  },
  {
    readout: 'its own handling',
    note: ['A different design is not a comment on this one,', 'and it belongs in the options section.'],
  },
] as const;

function BlockingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const active = rfcActive(seconds, VERDICT_BEATS);
  const band = VERDICT_BAND[active] as (typeof VERDICT_BAND)[number];

  const top = stackTop(5, 70, 14);
  const rowY = (i: number) => top + i * 84;
  const toneOf = (tone: 'muted' | 'danger' | 'accent') =>
    tone === 'danger' ? palette.danger : tone === 'accent' ? palette.accent : palette.textMuted;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'Five comments on one design'}
      </Label>

      {RFC_COMMENTS.map((comment, i) => {
        const y = rowY(i);
        const settled = progress(frame, comment.at * FPS, 18, easeInOut);
        const tone = toneOf(comment.tone);
        const emphasis = rfcBeat(frame, comment.at, 0.5);
        return (
          <g key={comment.key}>
            <rect
              x={CONTENT.left}
              y={y}
              width={CONTENT.right - CONTENT.left}
              height={70}
              rx={11}
              fill={palette.surface}
              stroke={settled > 0.5 ? tone : palette.border}
              strokeWidth={settled > 0.5 ? 1.8 : 1.4}
              opacity={emphasis}
            />
            {/* 70 characters at 20px is the ceiling before the verdict slot. */}
            <Label
              x={CONTENT.left + 24}
              y={y + 40}
              size={20}
              color={palette.text}
              anchor="start"
              opacity={emphasis}
            >
              {comment.text}
            </Label>
            <rect
              x={CONTENT.right - 250}
              y={y + 16}
              width={226}
              height={38}
              rx={8}
              fill={withAlpha(tone, 0.16 * settled)}
              stroke={tone}
              strokeWidth={1.5}
              strokeDasharray={settled > 0.5 ? undefined : '7 6'}
              opacity={settled > 0.5 ? 1 : 0.45}
            />
            <Label
              x={CONTENT.right - 137}
              y={y + 36}
              size={17}
              weight={700}
              color={tone}
              opacity={settled}
            >
              {comment.verdict}
            </Label>
          </g>
        );
      })}

      <RfcBand readout={band.readout} note={band.note} tone={palette.accent} top={548} height={50} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3
 * The alternative design, compared rather than contested. Both columns are
 * complete from frame 0; the criterion and the decision land on their cues.
 */
const ALTERNATIVE_BEATS = [0, 5.6, 11.6] as const;

const ALTERNATIVE_BAND = [
  {
    readout: 'not a contest',
    note: ['Defending the draft, or capitulating to it,', 'are the two usual answers and both lose.'],
  },
  {
    readout: 'what is it better at',
    note: ['Written down, this is worth more than', 'winning the exchange in the room.'],
  },
  {
    readout: 'measure, decide Thursday',
    note: ['A criterion nobody has the number for', 'is an action, and a legitimate outcome.'],
  },
] as const;

function AlternativeScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const band = ALTERNATIVE_BAND[rfcActive(seconds, ALTERNATIVE_BEATS)] as (typeof ALTERNATIVE_BAND)[number];

  const better = rfcBeat(frame, 5.6, 0.4);
  const criterion = rfcBeat(frame, 11.6, 0.35);

  const columns = [
    {
      key: 'gateway',
      title: 'In the gateway',
      sub: 'what the RFC proposes',
      better: ['One enforcement point to operate', 'One place the limits are configured'],
      tone: palette.accent,
      x: CONTENT.left,
    },
    {
      key: 'sidecar',
      title: 'As a sidecar',
      sub: 'what the reviewer wants',
      better: ['Survives a gateway deploy', 'Sits beside the service that knows its cost'],
      tone: palette.route,
      x: 664,
    },
  ] as const;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'The reviewer who wants a different design'}
      </Label>

      {columns.map((column) => (
        <g key={column.key}>
          <rect
            x={column.x}
            y={116}
            width={548}
            height={256}
            rx={12}
            fill={palette.surface}
            stroke={column.tone}
            strokeWidth={1.8}
          />
          <Label x={column.x + 26} y={158} size={24} weight={700} color={column.tone} anchor="start">
            {column.title}
          </Label>
          <Label x={column.x + 26} y={188} size={16} color={palette.textMuted} anchor="start">
            {column.sub}
          </Label>
          <Label
            x={column.x + 26}
            y={226}
            size={15}
            color={palette.textMuted}
            anchor="start"
            opacity={better}
          >
            {'Better at'}
          </Label>
          <g opacity={better}>
            {column.better.map((line, i) => (
              <g key={line}>
                <rect
                  x={column.x + 26}
                  y={248 + i * 40}
                  width={8}
                  height={8}
                  rx={2}
                  fill={column.tone}
                />
                {/* 46 characters at 18px is the ceiling inside this column. */}
                <Label
                  x={column.x + 46}
                  y={254 + i * 40}
                  size={18}
                  color={palette.text}
                  anchor="start"
                >
                  {line}
                </Label>
              </g>
            ))}
          </g>
        </g>
      ))}

      <g opacity={criterion}>
        <rect
          x={CONTENT.left}
          y={394}
          width={CONTENT.right - CONTENT.left}
          height={130}
          rx={12}
          fill={withAlpha(palette.accent, 0.1)}
          stroke={palette.accent}
          strokeWidth={1.8}
        />
        <Label x={CONTENT.centreX} y={428} size={16} color={palette.textMuted}>
          {'The one criterion it turns on'}
        </Label>
        <Label x={CONTENT.centreX} y={464} size={27} weight={650} color={palette.text}>
          {'Gateway deploy frequency, against sidecars on every service'}
        </Label>
        <Label x={CONTENT.centreX} y={500} size={18} color={palette.accent}>
          {'Nobody has the number. Priya measures it; we decide Thursday.'}
        </Label>
      </g>
      {/* Keeps the region occupied before the criterion lands. */}
      {seconds < 11.6 ? (
        <rect
          x={CONTENT.left}
          y={394}
          width={CONTENT.right - CONTENT.left}
          height={130}
          rx={12}
          fill="none"
          stroke={palette.border}
          strokeWidth={1.4}
          strokeDasharray="8 7"
          opacity={0.6}
        />
      ) : null}

      <RfcBand readout={band.readout} note={band.note} tone={palette.accent} top={540} height={58} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4
 * The hour, drawn as its boxes. Every box is on screen at frame 0; the beats
 * move a playhead across them and fill in what each one produced.
 */
const HOUR_ITEMS = [
  { key: 'redis', label: 'Redis dependency', minutes: 10, out: 'decided' },
  { key: 'limits', label: 'Default too low', minutes: 10, out: 'action: Sam, Friday' },
  { key: 'metrics', label: 'What we alert on', minutes: 8, out: 'decided' },
  { key: 'sidecar', label: 'Sidecar instead', minutes: 15, out: 'action: Priya, Thursday' },
] as const;

function TheHourScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const outcomes = rfcBeat(frame, 5.2, 0.4);
  const lastItem = rfcBeat(frame, 10.0, 0.4);

  const totalMinutes = HOUR_ITEMS.reduce((n, item) => n + item.minutes, 0);
  const barX = CONTENT.left;
  const barW = CONTENT.right - CONTENT.left;
  const playhead = Math.min(1, Math.max(0, seconds / 12));

  let cursor = 0;
  const placed = HOUR_ITEMS.map((item) => {
    const x = barX + (cursor / totalMinutes) * barW;
    const w = (item.minutes / totalMinutes) * barW - 6;
    cursor += item.minutes;
    return { item, x, w };
  });

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'The hour, said out loud before it starts'}
      </Label>

      {placed.map(({ item, x, w }, i) => {
        const last = i === HOUR_ITEMS.length - 1;
        const opacity = last ? lastItem : 1;
        return (
          <g key={item.key} opacity={opacity}>
            <rect
              x={x}
              y={160}
              width={w}
              height={190}
              rx={10}
              fill={last ? withAlpha(palette.accent, 0.1) : palette.surface}
              stroke={last ? palette.accent : palette.border}
              strokeWidth={last ? 1.8 : 1.4}
            />
            <text
              x={x + 14}
              y={192}
              fontSize={19}
              fontWeight={700}
              fill={palette.accent}
              style={{ fontFamily: MONO_STACK }}
            >
              {`${item.minutes} min`}
            </text>
            {/* 18 characters at 18px is the ceiling inside the narrowest box. */}
            <Label x={x + 14} y={224} size={18} weight={650} color={palette.text} anchor="start">
              {item.label}
            </Label>
            <g opacity={outcomes}>
              <line
                x1={x + 14}
                y1={296}
                x2={x + w - 14}
                y2={296}
                stroke={palette.border}
                strokeWidth={1}
              />
              <Label
                x={x + 14}
                y={320}
                size={16}
                weight={650}
                color={item.out === 'decided' ? palette.ok : palette.warn}
                anchor="start"
              >
                {item.out}
              </Label>
            </g>
          </g>
        );
      })}

      <line
        x1={barX + playhead * barW}
        y1={148}
        x2={barX + playhead * barW}
        y2={362}
        stroke={palette.text}
        strokeWidth={2}
        opacity={0.7}
      />

      <rect
        x={CONTENT.left}
        y={394}
        width={CONTENT.right - CONTENT.left}
        height={118}
        rx={12}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      <Label x={CONTENT.left + 26} y={430} size={20} weight={650} color={palette.text} anchor="start">
        {'When a box runs out, there are exactly two outcomes'}
      </Label>
      <Label x={CONTENT.left + 26} y={468} size={19} color={palette.ok} anchor="start">
        {'Decided \u00b7 recorded with the reason'}
      </Label>
      <Label x={CONTENT.left + 26} y={496} size={19} color={palette.warn} anchor="start">
        {'An action \u00b7 one owner, one date'}
      </Label>
      <Caption
        x={CONTENT.right - 26}
        y={448}
        lines={[
          '"Let us keep going, this is important"',
          'is how the other three never get discussed.',
        ]}
        size={17}
        anchor="end"
        color={palette.textMuted}
        lineHeight={1.5}
      />

      <RfcBand
        readout="the new design last"
        note={['Given the middle of the hour, it expands', 'to fill whatever time it is given.']}
        tone={palette.accent}
        top={528}
        height={60}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5
 * The record, in three columns, and the closing line under it. All three
 * columns are on screen from frame 0; the beats raise them in turn.
 */
const RECORD_COLUMNS = [
  {
    key: 'decided',
    title: 'Decided',
    sub: 'with the reason',
    lines: [
      'Enforcement stays in the',
      'gateway. Revisit if deploys',
      'go above once a week.',
    ],
    at: 0,
  },
  {
    key: 'deferred',
    title: 'Deferred',
    sub: 'with what reopens it',
    lines: [
      'Per-endpoint limits, until',
      'two customers ask, or one',
      'tenant costs us a region.',
    ],
    at: 4.0,
  },
  {
    key: 'open',
    title: 'Open',
    sub: 'one owner, one date',
    lines: ['Sam: default limits, Friday.', 'Priya: deploy frequency,', 'Thursday.'],
    at: 7.0,
  },
] as const;

function RecordScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const closing = rfcBeat(frame, 9.6, 0.35);

  const tones = [palette.ok, palette.warn, palette.accent] as const;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'What the review produced'}
      </Label>

      {RECORD_COLUMNS.map((column, i) => {
        const w = 368;
        const x = CONTENT.left + i * (w + 24);
        const tone = tones[i] as string;
        return (
          <g key={column.key} opacity={rfcBeat(frame, column.at, 0.5)}>
            <rect
              x={x}
              y={120}
              width={w}
              height={228}
              rx={12}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            <rect x={x} y={120} width={w} height={5} rx={2.5} fill={tone} />
            <Label x={x + 24} y={166} size={25} weight={700} color={tone} anchor="start">
              {column.title}
            </Label>
            <Label x={x + 24} y={194} size={16} color={palette.textMuted} anchor="start">
              {column.sub}
            </Label>
            {/* 28 characters at 18px is the ceiling inside this column. */}
            <Caption
              x={x + 24}
              y={232}
              lines={[...column.lines]}
              size={18}
              anchor="start"
              color={palette.text}
              lineHeight={1.5}
            />
          </g>
        );
      })}

      <g opacity={closing}>
        <Label x={CONTENT.centreX} y={412} size={FONT.heading} color={palette.textMuted}>
          {'How to tell it worked'}
        </Label>
        <Label x={CONTENT.centreX} y={466} size={35} weight={650} color={palette.text}>
          {'The design changed \u2014 not everybody agreed'}
        </Label>
        <Caption
          x={CONTENT.centreX}
          y={514}
          lines={[
            'A reviewer who still disagrees can say exactly what about,',
            'see it written down, and get on with the work anyway.',
          ]}
          size={21}
          color={palette.textMuted}
          lineHeight={1.45}
        />
        <rect
          x={CONTENT.centreX - 38}
          y={578}
          width={76}
          height={3}
          rx={2}
          fill={palette.accent}
          opacity={progress(frame, 10.4 * FPS, 16, easeInOut)}
        />
      </g>
    </Stage>
  );
}

export default function RfcReview() {
  return (
    <LessonVideo title={title} eyebrow="Strategy and Communication" cues={cues}>
      <Scene from={2.4} durationInSeconds={18} name="comment-flow">
        <CommentFlowScene />
      </Scene>

      <Scene from={20.4} durationInSeconds={22} name="blocking-or-not">
        <BlockingScene />
      </Scene>

      <Scene from={42.4} durationInSeconds={18} name="alternative-design">
        <AlternativeScene />
      </Scene>

      <Scene from={60.4} durationInSeconds={14} name="the-hour">
        <TheHourScene />
      </Scene>

      <Scene from={74.4} durationInSeconds={12.6} name="record">
        <RecordScene />
      </Scene>
    </LessonVideo>
  );
}
