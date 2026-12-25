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

export const title = 'Driving Technical Alignment';
export const durationInFrames = narrationDuration(cues);
export { cues };

/** Emphasis keyed to a scene-local cue in seconds. Held, never faded in. */
const alignBeat = (frame: number, at: number, rest = 0.45, duration = 16) =>
  heldEmphasis(frame, at * FPS, rest, duration);

/** Index of the latest beat whose second has passed. */
const alignActive = (seconds: number, beats: readonly number[]): number =>
  beats.reduce<number>((best, at, i) => (seconds >= at ? i : best), 0);

/** The running band along the bottom of every scene. */
function AlignBand({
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
 * Three states of a room, all three drawn at frame 0 with a focus ring moving
 * between them. The fifth person in the third panel is the whole point, so it
 * is on screen from the start rather than arriving on its cue.
 */
type Stance = 'agrees' | 'commits' | 'arguing' | 'unasked';

const ROOM_PANELS = [
  {
    key: 'consensus',
    title: 'Consensus',
    sub: 'everyone agrees',
    people: ['agrees', 'agrees', 'agrees', 'arguing', 'agrees'] as Stance[],
    verdict: ['One person can hold this', 'open indefinitely.'],
  },
  {
    key: 'alignment',
    title: 'Alignment',
    sub: 'nobody is still arguing',
    people: ['agrees', 'commits', 'agrees', 'commits', 'agrees'] as Stance[],
    verdict: ['Two disagree on the record', 'and are doing the work.'],
  },
  {
    key: 'actual',
    title: 'What you have',
    sub: 'and did not check',
    people: ['agrees', 'commits', 'agrees', 'agrees', 'unasked'] as Stance[],
    verdict: ['The one nobody asked', 'reopens it in six weeks.'],
  },
] as const;

const STANCE_LABEL: Record<Stance, string> = {
  agrees: 'agrees',
  commits: 'commits',
  arguing: 'arguing',
  unasked: 'not asked',
};

function StancePerson({ x, y, stance }: { x: number; y: number; stance: Stance }) {
  const palette = usePalette();
  const tone =
    stance === 'agrees'
      ? palette.ok
      : stance === 'commits'
        ? palette.accent
        : stance === 'arguing'
          ? palette.warn
          : palette.danger;
  return (
    <g>
      <circle
        cx={x}
        cy={y}
        r={17}
        fill={stance === 'unasked' ? 'none' : withAlpha(tone, 0.2)}
        stroke={tone}
        strokeWidth={stance === 'unasked' ? 1.6 : 2}
        strokeDasharray={stance === 'unasked' ? '5 5' : undefined}
      />
      {stance === 'unasked' ? (
        <text
          x={x}
          y={y + 6}
          textAnchor="middle"
          fontSize={18}
          fontWeight={700}
          fill={tone}
          style={{ fontFamily: MONO_STACK }}
        >
          {'?'}
        </text>
      ) : (
        <circle cx={x} cy={y} r={6} fill={tone} />
      )}
      <Label x={x} y={y + 38} size={14} color={palette.textMuted}>
        {STANCE_LABEL[stance]}
      </Label>
    </g>
  );
}

const ROOM_BEATS = [0, 6.0, 12.0] as const;

const ROOM_BAND = [
  {
    readout: 'the patient veto',
    note: ['Agreement is a bonus, not the bar.', 'As a rule it hands one person a veto.'],
  },
  {
    readout: 'weaker, and enough',
    note: ['Each person knows what was decided, why,', 'and what it means for their own work.'],
  },
  {
    readout: 'the one you missed',
    note: ['Consensus-seeking reliably misses the person', 'who was not in the meeting.'],
  },
] as const;

function RoomScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const active = alignActive(seconds, ROOM_BEATS);
  const band = ROOM_BAND[active] as (typeof ROOM_BAND)[number];

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'Three things people mean by "we are aligned"'}
      </Label>

      {ROOM_PANELS.map((panel, i) => {
        const w = 368;
        const x = CONTENT.left + i * (w + 24);
        const ring = i === active ? progress(frame, (ROOM_BEATS[i] ?? 0) * FPS, 14, easeInOut) : 0;
        const tone = i === 2 ? palette.danger : i === 1 ? palette.accent : palette.warn;
        return (
          <g key={panel.key} opacity={alignBeat(frame, ROOM_BEATS[i] ?? 0, 0.55)}>
            <rect
              x={x}
              y={118}
              width={w}
              height={380}
              rx={12}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            <rect
              x={x - 5}
              y={113}
              width={w + 10}
              height={390}
              rx={15}
              fill="none"
              stroke={palette.accent}
              strokeWidth={2}
              opacity={ring * 0.9}
            />
            <Label x={x + 24} y={162} size={25} weight={700} color={tone} anchor="start">
              {panel.title}
            </Label>
            <Label x={x + 24} y={192} size={16} color={palette.textMuted} anchor="start">
              {panel.sub}
            </Label>

            {panel.people.map((stance, p) => (
              <StancePerson
                key={p}
                x={x + 62 + (p % 3) * 122}
                y={p < 3 ? 262 : 362}
                stance={stance}
              />
            ))}

            <line
              x1={x + 24}
              y1={424}
              x2={x + w - 24}
              y2={424}
              stroke={palette.border}
              strokeWidth={1}
            />
            {/* 30 characters a line at 17px inside this column. */}
            <Caption
              x={x + 24}
              y={450}
              lines={[...panel.verdict]}
              size={17}
              anchor="start"
              color={palette.text}
              lineHeight={1.45}
            />
          </g>
        );
      })}

      <AlignBand readout={band.readout} note={band.note} tone={palette.accent} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2
 * What they said, and what it was. Both columns are present from frame 0; the
 * right-hand slots are outlines that fill in, so the row is never half a row.
 */
const OBJECTIONS = [
  {
    key: 'cassandra',
    said: ['"Cassandra is operationally complex."'],
    real: ['My team gets paged for it,', 'and there are three of us.'],
    at: 6.0,
  },
  {
    key: 'scar',
    said: ['"I am not sure this scales."'],
    real: ['We tried this in 2021, it went badly,', 'and nobody has said so out loud.'],
    at: 6.0,
  },
  {
    key: 'invite',
    said: ['"Have we considered the alternatives?"'],
    real: ['I found out about this', 'from a calendar invite.'],
    at: 6.0,
  },
] as const;

const OBJECTION_BEATS = [0, 6.0, 12.0] as const;

const OBJECTION_BAND = [
  {
    readout: 'usually true',
    note: ['The stated reason is rarely a lie.', 'It is rarely the whole thing either.'],
  },
  {
    readout: 'ownership, in costume',
    note: ['A surprising share of technical disagreement', 'is disagreement about who carries it.'],
  },
  {
    readout: 'the only real test',
    note: ['Answer the stated objection and watch what happens.', 'Still unhappy means you answered the wrong one.'],
  },
] as const;

function ObjectionScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const active = alignActive(seconds, OBJECTION_BEATS);
  const band = OBJECTION_BAND[active] as (typeof OBJECTION_BAND)[number];
  const revealed = progress(frame, 6.0 * FPS, 20, easeInOut);
  const questions = alignBeat(frame, 12.0, 0.4);

  // Four slots: three objection rows and the panel of questions under them.
  const top = stackTop(4, 86, 16);
  const rowY = (i: number) => top + i * 102;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'What they said, and what it was'}
      </Label>

      <Label x={CONTENT.left + 24} y={112} size={16} color={palette.textMuted} anchor="start">
        {'The objection you were given'}
      </Label>
      <Label x={672 + 24} y={112} size={16} color={palette.accent} anchor="start">
        {'The one that would have to change'}
      </Label>

      {OBJECTIONS.map((row, i) => {
        const y = rowY(i);
        return (
          <g key={row.key}>
            <rect
              x={CONTENT.left}
              y={y}
              width={568}
              height={86}
              rx={11}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            {/* 36 characters a line at 19px inside this column. */}
            <Caption
              x={CONTENT.left + 24}
              y={y + 36}
              lines={[...row.said]}
              size={19}
              anchor="start"
              color={palette.text}
              lineHeight={1.45}
            />
            <rect
              x={672}
              y={y}
              width={CONTENT.right - 672}
              height={86}
              rx={11}
              fill={withAlpha(palette.accent, 0.1 * revealed)}
              stroke={palette.accent}
              strokeWidth={1.5}
              strokeDasharray={revealed > 0.5 ? undefined : '8 7'}
              opacity={0.45 + 0.55 * revealed}
            />
            <Caption
              x={672 + 24}
              y={y + 36}
              lines={[...row.real]}
              size={19}
              anchor="start"
              color={palette.text}
              lineHeight={1.45}
              opacity={revealed}
            />
          </g>
        );
      })}

      {/* The slot for the three questions, outlined from the first frame so
          the row it occupies is never blank. */}
      <rect
        x={CONTENT.left}
        y={rowY(3)}
        width={CONTENT.right - CONTENT.left}
        height={86}
        rx={11}
        fill={withAlpha(palette.accent, 0.08 * questions)}
        stroke={palette.accent}
        strokeWidth={1.5}
        strokeDasharray={questions > 0.8 ? undefined : '8 7'}
        opacity={0.5 + 0.5 * questions}
      />
      <Label
        x={CONTENT.left + 24}
        y={rowY(3) + 26}
        size={16}
        color={palette.textMuted}
        anchor="start"
        opacity={0.5 + 0.5 * questions}
      >
        {'Three questions that find the real one faster than argument does'}
      </Label>
      <Label
        x={CONTENT.left + 24}
        y={rowY(3) + 58}
        size={20}
        color={palette.text}
        anchor="start"
        opacity={questions}
      >
        {'What would have to be true?  \u00b7  What would you want changed?  \u00b7  Who should own it?'}
      </Label>

      <AlignBand readout={band.readout} note={band.note} tone={palette.accent} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3
 * One objection, three arrival times, three prices. All three bars are drawn
 * at full length from frame 0 so the comparison is the picture, not the build.
 */
const ARRIVALS = [
  {
    key: 'one-to-one',
    when: 'In the one-to-one, on Monday',
    cost: 'Ten minutes, and a paragraph of the document',
    weight: 0.1,
    tone: 'ok' as const,
  },
  {
    key: 'meeting',
    when: 'In the review, on Friday',
    cost: 'An hour, six people, and the agenda',
    weight: 0.42,
    tone: 'warn' as const,
  },
  {
    key: 'after',
    when: 'After the decision, in six weeks',
    cost: 'The decision, and some of your credit for making it',
    weight: 1,
    tone: 'danger' as const,
  },
] as const;

const ARRIVAL_BEATS = [0, 6.0, 12.0] as const;

const ARRIVAL_BAND = [
  {
    readout: 'same objection',
    note: ['Nothing about the concern changes.', 'Only when it is heard.'],
  },
  {
    readout: 'cheapest first',
    note: ['An objection in a one-to-one changes a paragraph', 'while changing it is still cheap.'],
  },
  {
    readout: 'start with the objector',
    note: ['Everyone starts with whoever will agree,', 'because it is the pleasant conversation.'],
  },
] as const;

function ArrivalScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const active = alignActive(seconds, ARRIVAL_BEATS);
  const band = ARRIVAL_BAND[active] as (typeof ARRIVAL_BAND)[number];

  const top = stackTop(3, 108, 22);
  const rowY = (i: number) => top + i * 130;
  const barX = 520;
  const barMax = CONTENT.right - barX - 20;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'One objection, three prices'}
      </Label>

      {ARRIVALS.map((row, i) => {
        const y = rowY(i) - 40;
        const tone =
          row.tone === 'ok' ? palette.ok : row.tone === 'warn' ? palette.warn : palette.danger;
        return (
          <g key={row.key} opacity={alignBeat(frame, ARRIVAL_BEATS[i] ?? 0, 0.55)}>
            <rect
              x={CONTENT.left}
              y={y}
              width={CONTENT.right - CONTENT.left}
              height={108}
              rx={12}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            <rect x={CONTENT.left} y={y} width={5} height={108} rx={2.5} fill={tone} />
            {/* 32 characters at 21px before the bar's column. */}
            <Label x={CONTENT.left + 26} y={y + 40} size={21} weight={700} color={palette.text} anchor="start">
              {row.when}
            </Label>
            <Label x={CONTENT.left + 26} y={y + 74} size={17} color={palette.textMuted} anchor="start">
              {row.cost}
            </Label>
            <rect
              x={barX}
              y={y + 36}
              width={barMax}
              height={36}
              rx={8}
              fill="none"
              stroke={palette.border}
              strokeWidth={1.2}
              strokeDasharray="7 6"
            />
            <rect
              x={barX}
              y={y + 36}
              width={barMax * row.weight}
              height={36}
              rx={8}
              fill={withAlpha(tone, 0.45)}
              stroke={tone}
              strokeWidth={1.6}
            />
          </g>
        );
      })}

      <AlignBand readout={band.readout} note={band.note} tone={palette.accent} top={548} height={50} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4
 * Both halves of the phrase, with the conditions on each. Both cards are on
 * screen from frame 0 and the cudgel strip is outlined before it fills.
 */
const HALVES = [
  {
    key: 'disagree',
    title: 'Disagree',
    sub: 'what has to be true',
    rules: [
      'The objection was actually heard',
      'It is written down, with a name on it',
      'Something would reopen it, and it is named',
    ],
    at: 0,
  },
  {
    key: 'commit',
    title: 'Commit',
    sub: 'what has to be true',
    rules: [
      'Execute without relitigating it',
      'No quiet version: no slow-walking the work',
      'No waiting to be proven right',
    ],
    at: 6.0,
  },
] as const;

function CommitScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const cudgel = alignBeat(frame, 12.0, 0.35);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'Disagree and commit, with the conditions attached'}
      </Label>

      {HALVES.map((half, i) => {
        const x = i === 0 ? CONTENT.left : 664;
        const tone = i === 0 ? palette.warn : palette.ok;
        return (
          <g key={half.key} opacity={alignBeat(frame, half.at, 0.5)}>
            <rect
              x={x}
              y={116}
              width={548}
              height={272}
              rx={12}
              fill={palette.surface}
              stroke={tone}
              strokeWidth={1.8}
            />
            <Label x={x + 26} y={162} size={28} weight={700} color={tone} anchor="start">
              {half.title}
            </Label>
            <Label x={x + 26} y={192} size={16} color={palette.textMuted} anchor="start">
              {half.sub}
            </Label>
            {half.rules.map((rule, r) => (
              <g key={rule}>
                <rect x={x + 26} y={222 + r * 46} width={10} height={10} rx={2} fill={tone} />
                {/* 44 characters at 19px is the ceiling inside this card. */}
                <Label x={x + 50} y={230 + r * 46} size={19} color={palette.text} anchor="start">
                  {rule}
                </Label>
              </g>
            ))}
          </g>
        );
      })}

      <g opacity={cudgel}>
        <rect
          x={CONTENT.left}
          y={414}
          width={CONTENT.right - CONTENT.left}
          height={112}
          rx={12}
          fill={withAlpha(palette.danger, 0.1)}
          stroke={palette.danger}
          strokeWidth={1.8}
        />
        <Label x={CONTENT.left + 26} y={452} size={21} weight={700} color={palette.danger} anchor="start">
          {'When it becomes a cudgel'}
        </Label>
        <Caption
          x={CONTENT.left + 26}
          y={482}
          lines={[
            '"Let us just disagree and commit", said to someone whose argument has not been engaged with,',
            'asks them to stop talking. It works once, and it converts a committer into someone nobody asked.',
          ]}
          size={18}
          anchor="start"
          color={palette.text}
          lineHeight={1.5}
        />
      </g>
      {seconds < 12.0 ? (
        <rect
          x={CONTENT.left}
          y={414}
          width={CONTENT.right - CONTENT.left}
          height={112}
          rx={12}
          fill="none"
          stroke={palette.border}
          strokeWidth={1.4}
          strokeDasharray="8 7"
          opacity={0.55}
        />
      ) : null}

      <AlignBand
        readout="both halves"
        note={['Skip either one and the phrase stops being', 'a mechanism and starts being an instruction.']}
        tone={palette.accent}
        top={548}
        height={50}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5
 * The record, then the test. The record card is on screen from frame 0 and
 * the test sits under it throughout, held before it takes the foreground.
 */
const RECORD_LINES = [
  { key: 'what', label: 'Decided', value: 'Flags move to one service, behind a cache' },
  { key: 'why', label: 'Because', value: 'Three mechanisms, and nobody can answer "is it on?"' },
  { key: 'who', label: 'Disagreed', value: 'Mobile: offline checks. On the record, committed.' },
  { key: 'reopen', label: 'Reopens if', value: 'Flag reads add more than 5ms at the 99th percentile' },
  { key: 'owner', label: 'Owner', value: 'Dani, by 14 March' },
] as const;

function RecordScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const test = alignBeat(frame, 6.0, 0.4);

  const top = 118;
  const rowH = 54;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'What survives the meeting'}
      </Label>

      <rect
        x={CONTENT.left}
        y={top}
        width={CONTENT.right - CONTENT.left}
        height={rowH * RECORD_LINES.length + 16}
        rx={12}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      {RECORD_LINES.map((row, i) => {
        const y = top + 8 + i * rowH;
        const tone = row.key === 'owner' ? palette.accent : palette.text;
        return (
          <g key={row.key}>
            {i > 0 ? (
              <line
                x1={CONTENT.left + 24}
                y1={y}
                x2={CONTENT.right - 24}
                y2={y}
                stroke={palette.border}
                strokeWidth={1}
              />
            ) : null}
            <text
              x={CONTENT.left + 26}
              y={y + 34}
              fontSize={17}
              fontWeight={700}
              fill={palette.textMuted}
              style={{ fontFamily: MONO_STACK }}
            >
              {row.label}
            </text>
            {/* 54 characters at 20px is the ceiling before the card's edge. */}
            <Label x={CONTENT.left + 210} y={y + 28} size={20} color={tone} anchor="start">
              {row.value}
            </Label>
          </g>
        );
      })}

      <g opacity={test}>
        <Label x={CONTENT.centreX} y={444} size={FONT.heading} color={palette.textMuted}>
          {'The test, applied a week later'}
        </Label>
        <Label x={CONTENT.centreX} y={496} size={33} weight={650} color={palette.text}>
          {'Can each person state it, and one reason, without you?'}
        </Label>
        <Label x={CONTENT.centreX} y={540} size={21} color={palette.textMuted}>
          {'If yes you are aligned, whatever they think of it.'}
        </Label>
        <rect
          x={CONTENT.centreX - 38}
          y={574}
          width={76}
          height={3}
          rx={2}
          fill={palette.accent}
          opacity={progress(frame, 7.0 * FPS, 16, easeInOut)}
        />
      </g>
    </Stage>
  );
}

export default function DrivingAlignment() {
  return (
    <LessonVideo title={title} eyebrow="Strategy and Communication" cues={cues}>
      <Scene from={2.4} durationInSeconds={18} name="three-rooms">
        <RoomScene />
      </Scene>

      <Scene from={20.4} durationInSeconds={18} name="real-objection">
        <ObjectionScene />
      </Scene>

      <Scene from={38.4} durationInSeconds={18} name="when-it-arrives">
        <ArrivalScene />
      </Scene>

      <Scene from={56.4} durationInSeconds={18} name="disagree-and-commit">
        <CommitScene />
      </Scene>

      <Scene from={74.4} durationInSeconds={12} name="record">
        <RecordScene />
      </Scene>
    </LessonVideo>
  );
}
