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

export const title = 'Handling Ambiguous Prompts';
export const durationInFrames = narrationDuration(cues);
export { cues };

/** Emphasis keyed to a scene-local cue in seconds. Held, never faded in. */
const ambigBeat = (frame: number, at: number, rest = 0.45, duration = 16) =>
  heldEmphasis(frame, at * FPS, rest, duration);

/** Index of the latest beat whose second has passed. */
const ambigActive = (seconds: number, beats: readonly number[]): number =>
  beats.reduce<number>((best, at, i) => (seconds >= at ? i : best), 0);

/** A focus ring that hands over: a later ring cancels the earlier one. */
const ambigRing = (
  seconds: number,
  frame: number,
  beats: readonly number[],
  index: number,
): number => {
  const at = beats[index];
  if (at === undefined) return 0;
  const own = seconds >= at ? progress(frame, at * FPS, 14, easeInOut) : 0;
  const next = beats[index + 1];
  const later = next !== undefined && seconds >= next ? progress(frame, next * FPS, 14, easeInOut) : 0;
  return own * (1 - later);
};

/** The band along the bottom of a scene: one readout and a two-line note. */
function AmbigBand({
  readout,
  note,
  tone,
  top = 530,
  height = 66,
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
      {/* 26 characters at 22px mono is the ceiling before the note's column. */}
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
        y={top + 24}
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
 * Four readings of one sentence, all four on screen from frame 0. The cues
 * move a focus ring; nothing arrives.
 */
const READINGS = [
  {
    key: 'gone',
    title: 'The bytes are gone',
    note: [
      'A write was acknowledged and the data',
      'is not there. Replication, fsync, restore.',
      'A durability problem.',
    ],
  },
  {
    key: 'unfindable',
    title: 'Nobody can find it',
    note: [
      'The file is intact. Search, navigation, a',
      'folder somebody renamed last Tuesday.',
      'Not one byte is at risk.',
    ],
  },
  {
    key: 'overwritten',
    title: 'A concurrent edit overwrote it',
    note: [
      'Two clients, one offline for a while, and',
      'last write wins at the field level.',
      'There, and empty.',
    ],
  },
  {
    key: 'shared',
    title: 'It was shared away',
    note: [
      'An owner left, a permission changed, a',
      'workspace was archived. Access control',
      'in a data-loss costume.',
    ],
  },
] as const;

const READING_BEATS = [0, 6.0, 12.0, 18.0] as const;
/** Which card the ring sits on per beat; two at a time on beats 1 and 2. */
const READING_RING = [
  [] as readonly number[],
  [0, 1] as readonly number[],
  [2, 3] as readonly number[],
  [] as readonly number[],
];

const READING_BAND = [
  {
    readout: 'the whole prompt',
    note: ['No volumes, no latency target, no statement', 'of which of these is happening.'],
  },
  {
    readout: 'gone or unfindable',
    note: ['One is replication and restore. The other', 'is an index, and risks no data at all.'],
  },
  {
    readout: 'or neither',
    note: ['A merge rule, or an access-control change.', 'Both look like loss from a support ticket.'],
  },
  {
    readout: 'four systems',
    note: ['Choosing between them is the first real', 'decision, and the prompt will not make it.'],
  },
] as const;

function ReadingsScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const active = ambigActive(seconds, READING_BEATS);
  const band = READING_BAND[active] as (typeof READING_BAND)[number];
  const lit = READING_RING[active] as readonly number[];

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={92} size={30} weight={650} color={palette.text}>
        {'"We\u2019re losing documents. Design something that stops it."'}
      </Label>

      {READINGS.map((card, i) => {
        const x = i % 2 === 0 ? CONTENT.left : 652;
        const top = i < 2 ? 150 : 328;
        const ring = lit.includes(i) ? progress(frame, (READING_BEATS[active] as number) * FPS, 14, easeInOut) : 0;
        return (
          <g key={card.key}>
            <rect
              x={x}
              y={top}
              width={564}
              height={162}
              rx={12}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            <rect
              x={x - 5}
              y={top - 5}
              width={574}
              height={172}
              rx={15}
              fill="none"
              stroke={palette.accent}
              strokeWidth={2}
              opacity={ring * 0.9}
            />
            <text
              x={x + 24}
              y={top + 38}
              fontSize={17}
              fontWeight={700}
              fill={palette.textMuted}
              style={{ fontFamily: MONO_STACK }}
            >
              {`0${i + 1}`}
            </text>
            {/* 520px of card at 22px takes about 44 characters. */}
            <Label x={x + 66} y={top + 32} size={22} weight={650} color={palette.text} anchor="start">
              {card.title}
            </Label>
            <Caption
              x={x + 66}
              y={top + 72}
              lines={[...card.note]}
              size={15}
              anchor="start"
              color={palette.textMuted}
              lineHeight={1.55}
            />
          </g>
        );
      })}

      <AmbigBand readout={band.readout} note={band.note} tone={palette.accent} top={510} height={84} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2
 * The rule, then the two columns it sorts into. Both columns are complete at
 * frame 0; the ring walks the three questions worth the clock.
 */
const QUESTIONS = [
  {
    quote: '"Gone, or unfindable?"',
    why: 'Chooses one of four systems. Nothing derives it.',
  },
  {
    quote: '"One customer, or everyone?"',
    why: 'An investigation, or a design. Different rooms.',
  },
  {
    quote: '"At write time, or later?"',
    why: 'Durability bug or conflict bug. Same ticket.',
  },
] as const;

const ASSUMPTIONS = [
  'Two hundred kilobytes typical, tens of megabytes at most.',
  'Tens of millions of documents, not billions.',
  'A browser and a mobile client, both sometimes offline.',
  'Thirty days of recoverability is enough.',
  'The store is ours, so we can change how it writes.',
] as const;

const ASK_BEATS = [0, 6.0, 12.0, 18.0] as const;

const ASK_BAND = [
  {
    readout: 'two or three',
    note: ['About ninety seconds of questions before', 'the silence starts costing you.'],
  },
  {
    readout: 'changes the shape',
    note: ['This one picks the system. Everything else', 'in the round depends on the answer.'],
  },
  {
    readout: 'changes the room',
    note: ['One customer is an investigation.', 'The population is a design.'],
  },
  {
    readout: 'say it, do not ask it',
    note: ['A question you could have answered is a', 'decision you handed to the other person.'],
  },
] as const;

function AskAssumeScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const active = ambigActive(seconds, ASK_BEATS);
  const band = ASK_BAND[active] as (typeof ASK_BAND)[number];
  const assumeEmphasis = ambigBeat(frame, 18.0, 0.5);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 12} size={FONT.heading} color={palette.textMuted}>
        {'Which questions earn one of the three'}
      </Label>

      <rect
        x={CONTENT.left}
        y={98}
        width={CONTENT.right - CONTENT.left}
        height={86}
        rx={12}
        fill={withAlpha(palette.accent, 0.1)}
        stroke={palette.accent}
        strokeWidth={1.6}
      />
      <Caption
        x={CONTENT.centreX}
        y={132}
        lines={[
          'Ask when the answer changes the architecture and you cannot derive it.',
          'Supply it yourself when it only sizes the design.',
        ]}
        size={20}
        color={palette.text}
        lineHeight={1.45}
      />

      {/* ---- ask ---- */}
      <rect
        x={CONTENT.left}
        y={206}
        width={556}
        height={280}
        rx={12}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      <Label x={CONTENT.left + 24} y={238} size={21} weight={700} color={palette.accent} anchor="start">
        {'Ask'}
      </Label>
      {QUESTIONS.map((q, i) => {
        const top = 262 + i * 76;
        const ring = ambigRing(seconds, frame, [6.0, 12.0, 16.0], i);
        return (
          <g key={q.quote}>
            <rect
              x={CONTENT.left + 14}
              y={top}
              width={528}
              height={66}
              rx={9}
              fill={ring > 0 ? withAlpha(palette.accent, 0.12 * ring) : 'none'}
              stroke={palette.accent}
              strokeWidth={1.6}
              opacity={ring * 0.9}
            />
            {/* 512px at 19px takes about 50 characters. */}
            <Label x={CONTENT.left + 30} y={top + 24} size={19} weight={650} color={palette.text} anchor="start">
              {q.quote}
            </Label>
            <Label x={CONTENT.left + 30} y={top + 48} size={15} color={palette.textMuted} anchor="start">
              {q.why}
            </Label>
          </g>
        );
      })}

      {/* ---- supply yourself ---- */}
      <g opacity={assumeEmphasis}>
        <rect
          x={660}
          y={206}
          width={556}
          height={280}
          rx={12}
          fill={palette.surface}
          stroke={palette.border}
          strokeWidth={1.4}
        />
        <Label x={684} y={238} size={21} weight={700} color={palette.text} anchor="start">
          {'Supply yourself, out loud'}
        </Label>
        {ASSUMPTIONS.map((line, i) => (
          <g key={line}>
            <circle cx={694} cy={272 + i * 38} r={3.5} fill={palette.textMuted} />
            {/* 500px at 15.5px takes about 60 characters. */}
            <Label x={712} y={272 + i * 38} size={15.5} color={palette.textMuted} anchor="start">
              {line}
            </Label>
          </g>
        ))}
        <line x1={684} y1={450} x2={1192} y2={450} stroke={palette.border} strokeWidth={1} />
        <Label x={684} y={470} size={15} color={palette.accent} anchor="start">
          {'Each one carries the decision it produces.'}
        </Label>
      </g>

      <AmbigBand readout={band.readout} note={band.note} tone={palette.accent} top={506} height={80} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3
 * The scoping sentence, in four rows that are all drawn at frame 0. The cues
 * light the job each fragment is doing.
 */
const SCOPING_ROWS = [
  {
    job: 'Names the problem',
    text: 'I will take this as a durability and recovery problem:',
    why: 'One of the four, chosen out loud rather than assumed silently.',
    at: -1,
  },
  {
    job: 'Names the boundary',
    text: 'acknowledged writes that are not there, across the population.',
    why: 'Not one customer, which would be an investigation instead.',
    at: -1,
  },
  {
    job: 'Turns a gap into a choice',
    text: 'Search and sharing are out of scope.',
    why: 'From outside, an omission and a judgement look identical.',
    at: 6.0,
  },
  {
    job: 'Hands back a redirect',
    text: 'If it is really concurrent edits, say so and I will design that.',
    why: 'They usually have something specific they want to probe.',
    at: 12.0,
  },
] as const;

const SCOPING_BAND = [
  {
    readout: 'about twenty seconds',
    note: ['One sentence turns an open prompt into a', 'problem with a boundary around it.'],
  },
  {
    readout: 'cut the adjacent',
    note: ['Never the core. Declaring durability out of', 'scope here declines the question.'],
  },
  {
    readout: 'cheap to redirect',
    note: ['The offer costs four seconds and is the', 'moment they can steer without derailing you.'],
  },
] as const;

function ScopingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const active = ambigActive(seconds, [0, 6.0, 12.0]);
  const band = SCOPING_BAND[active] as (typeof SCOPING_BAND)[number];

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'One sentence, and the four jobs it does'}
      </Label>

      {SCOPING_ROWS.map((row, i) => {
        const top = 127 + i * 100;
        const emphasis = row.at < 0 ? 1 : ambigBeat(frame, row.at, 0.45);
        const ring = row.at < 0 ? 0 : ambigRing(seconds, frame, [6.0, 12.0], i - 2);
        return (
          <g key={row.job} opacity={emphasis}>
            <rect
              x={CONTENT.left}
              y={top}
              width={CONTENT.right - CONTENT.left}
              height={86}
              rx={12}
              fill={palette.surface}
              stroke={ring > 0.3 ? palette.accent : palette.border}
              strokeWidth={ring > 0.3 ? 2 : 1.4}
            />
            <rect x={CONTENT.left} y={top} width={4} height={86} rx={2} fill={palette.accent} />
            {/* 268px at 17px takes about 32 characters. */}
            <Label x={CONTENT.left + 26} y={top + 44} size={17} weight={650} color={palette.accent} anchor="start">
              {row.job}
            </Label>
            {/* 832px at 20px takes about 76 characters. */}
            <Label x={384} y={top + 32} size={20} color={palette.text} anchor="start">
              {row.text}
            </Label>
            <Label x={384} y={top + 60} size={14.5} color={palette.textMuted} anchor="start">
              {row.why}
            </Label>
          </g>
        );
      })}

      <AmbigBand readout={band.readout} note={band.note} tone={palette.accent} top={530} height={66} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4
 * Three responses to one new fact, all three drawn at frame 0, and the split
 * that only the third of them can produce.
 */
const RESPONSES = [
  {
    key: 'scrap',
    title: 'Scrap the drawing',
    note: ['Says there was never a reason', 'for it in the first place.'],
    bad: true,
  },
  {
    key: 'defend',
    title: 'Defend the drawing',
    note: ['Says you did not hear the', 'constraint you were handed.'],
    bad: true,
  },
  {
    key: 'split',
    title: 'Say what survives',
    note: ['Moves, specifically, with the', 'reasoning still visible under it.'],
    bad: false,
  },
] as const;

const RESPONSE_BEATS = [0, 6.0, 12.0, 18.0] as const;
const RESPONSE_RING = [-1, 0, 1, 2] as const;

const RESPONSE_BAND = [
  {
    readout: '"it is the sync path"',
    note: ['One new fact, ten minutes in, and three', 'ways to take it. Two of them cost you.'],
  },
  {
    readout: 'no reason for it',
    note: ['If the whole design dies on one new fact,', 'the design was a guess.'],
  },
  {
    readout: 'worse than scrapping',
    note: ['They have just handed you a constraint', 'you missed. Defending it wastes it.'],
  },
  {
    readout: 'moved, specifically',
    note: ['Part of the design changes and the', 'reasoning behind it stays standing.'],
  },
] as const;

function RevisionScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const active = ambigActive(seconds, RESPONSE_BEATS);
  const band = RESPONSE_BAND[active] as (typeof RESPONSE_BAND)[number];
  const splitEmphasis = ambigBeat(frame, 18.0, 0.42);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 12} size={FONT.heading} color={palette.textMuted}>
        {'Ten minutes in, a new fact arrives'}
      </Label>

      <rect
        x={CONTENT.left}
        y={98}
        width={CONTENT.right - CONTENT.left}
        height={62}
        rx={12}
        fill={withAlpha(palette.warn, 0.1)}
        stroke={palette.warn}
        strokeWidth={1.6}
      />
      <Label x={CONTENT.centreX} y={130} size={26} weight={650} color={palette.text}>
        {'"Actually, it is the sync path."'}
      </Label>

      {RESPONSES.map((card, i) => {
        const x = CONTENT.left + i * 388;
        const tone = card.bad ? palette.danger : palette.ok;
        const ring = RESPONSE_RING[active] === i ? progress(frame, (RESPONSE_BEATS[active] as number) * FPS, 14, easeInOut) : 0;
        return (
          <g key={card.key}>
            <rect
              x={x}
              y={180}
              width={376}
              height={150}
              rx={12}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            <rect
              x={x - 5}
              y={175}
              width={386}
              height={160}
              rx={15}
              fill="none"
              stroke={palette.accent}
              strokeWidth={2}
              opacity={ring * 0.9}
            />
            <rect x={x} y={180} width={376} height={4} rx={2} fill={tone} />
            {/* 332px at 21px takes about 29 characters. */}
            <Label x={x + 22} y={216} size={21} weight={650} color={palette.text} anchor="start">
              {card.title}
            </Label>
            <Caption
              x={x + 22}
              y={250}
              lines={[...card.note]}
              size={15}
              anchor="start"
              color={palette.textMuted}
              lineHeight={1.55}
            />
          </g>
        );
      })}

      <g opacity={splitEmphasis}>
        <rect
          x={CONTENT.left}
          y={352}
          width={556}
          height={150}
          rx={12}
          fill={palette.surface}
          stroke={palette.ok}
          strokeWidth={1.8}
        />
        <Label x={CONTENT.left + 24} y={384} size={20} weight={700} color={palette.ok} anchor="start">
          {'Still stands'}
        </Label>
        <Caption
          x={CONTENT.left + 24}
          y={418}
          lines={[
            'The storage layout, object store plus metadata.',
            'Point-in-time recovery, which I want regardless.',
          ]}
          size={16}
          anchor="start"
          color={palette.textMuted}
          lineHeight={1.6}
        />
        <rect
          x={660}
          y={352}
          width={556}
          height={150}
          rx={12}
          fill={palette.surface}
          stroke={palette.accent}
          strokeWidth={1.8}
        />
        <Label x={684} y={384} size={20} weight={700} color={palette.accent} anchor="start">
          {'Changes'}
        </Label>
        <Caption
          x={684}
          y={418}
          lines={[
            'Per-field versions and a merge rule, not last',
            'write wins. An operation log on the client.',
          ]}
          size={16}
          anchor="start"
          color={palette.textMuted}
          lineHeight={1.6}
        />
      </g>

      <AmbigBand readout={band.readout} note={band.note} tone={palette.accent} top={518} height={72} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5 */
function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={234} size={FONT.heading} color={palette.textMuted}>
        {'Before the first box'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={292}
        lines={['What would I have to believe', 'for this to be one specific problem?']}
        size={37}
        color={palette.text}
        lineHeight={1.25}
      />
      <Label x={CONTENT.centreX} y={400} size={23} color={palette.textMuted}>
        {'And have I said it out loud, where it can be corrected?'}
      </Label>
      <rect
        x={CONTENT.centreX - 38}
        y={442}
        width={76}
        height={3}
        rx={2}
        fill={palette.accent}
        opacity={progress(frame, 12, 16, easeInOut)}
      />
    </Stage>
  );
}

export default function HandlingAmbiguity() {
  return (
    <LessonVideo title={title} eyebrow="Staff Interview Craft" cues={cues}>
      <Scene from={2.4} durationInSeconds={24} name="readings">
        <ReadingsScene />
      </Scene>

      <Scene from={26.4} durationInSeconds={24} name="ask-assume">
        <AskAssumeScene />
      </Scene>

      <Scene from={50.4} durationInSeconds={18} name="scoping">
        <ScopingScene />
      </Scene>

      <Scene from={68.4} durationInSeconds={24} name="revision">
        <RevisionScene />
      </Scene>

      <Scene from={92.4} durationInSeconds={6.6} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
