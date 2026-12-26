import { useCurrentFrame } from 'remotion';
import {
  Arrow,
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

export const title = 'Writing a Design Doc That Gets Approved';
export const durationInFrames = narrationDuration(cues);
export { cues };

/** Emphasis keyed to a scene-local cue in seconds. Held, never faded in. */
const docBeat = (frame: number, at: number, rest = 0.45, duration = 16) =>
  heldEmphasis(frame, at * FPS, rest, duration);

/** Index of the latest beat whose second has passed. */
const docActive = (seconds: number, beats: readonly number[]): number =>
  beats.reduce<number>((best, at, i) => (seconds >= at ? i : best), 0);

/**
 * The running band along the bottom of every scene: one short readout and a
 * two-line note, so the commentary always lives in the same place.
 */
function DocBand({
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

interface DocStrip {
  label: string;
  lines: number;
  decision?: boolean;
}

/**
 * A page of a document, drawn as its section strips.
 *
 * The gap between strips is derived from the page height rather than fixed, so
 * a page always fills the rectangle it was given exactly. A fixed gap ran the
 * last two sections of both pages off the bottom of the page and into the
 * commentary band, which SVG renders without complaint.
 */
function DocPage({
  x,
  y,
  width,
  height,
  strips,
  highlight,
  highlightOpacity,
  stopAfter,
  stopLabel,
  stopOpacity = 0,
}: {
  x: number;
  y: number;
  width: number;
  height: number;
  strips: readonly DocStrip[];
  highlight: number | null;
  highlightOpacity: number;
  /** Draws a rule below this strip index — where the reading stops. */
  stopAfter?: number;
  stopLabel?: string;
  stopOpacity?: number;
}) {
  const palette = usePalette();
  const stripHeightOf = (strip: DocStrip) => 18 + strip.lines * 13;
  const natural = strips.reduce((total, strip) => total + stripHeightOf(strip), 0);
  const gap = Math.max(10, (height - 36 - natural) / Math.max(1, strips.length - 1));
  let cursor = y + 20;
  let stopY = 0;

  const drawn = strips.map((strip, i) => {
    const top = cursor;
    const stripHeight = stripHeightOf(strip);
    cursor += stripHeight + gap;
    if (stopAfter === i) stopY = top + stripHeight + gap / 2;
    const on = highlight === i;
    return { strip, i, top, stripHeight, on };
  });

  return (
    <g>
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        rx={10}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.5}
      />
      {drawn.map(({ strip, top, stripHeight, on }) => {
        return (
          <g key={strip.label}>
            {on ? (
              <rect
                x={x + 10}
                y={top - 4}
                width={width - 20}
                height={stripHeight + 2}
                rx={6}
                fill={withAlpha(palette.accent, 0.18)}
                stroke={palette.accent}
                strokeWidth={1.6}
                opacity={highlightOpacity}
              />
            ) : null}
            <Label
              x={x + 24}
              y={top + 9}
              size={16}
              weight={700}
              color={on ? palette.accent : palette.text}
              anchor="start"
            >
              {strip.label}
            </Label>
            {Array.from({ length: strip.lines }, (_, line) => (
              <rect
                key={line}
                x={x + 24}
                y={top + 20 + line * 13}
                width={(width - 60) * (line === strip.lines - 1 ? 0.62 : 1)}
                height={5}
                rx={2.5}
                fill={strip.decision ? palette.accent : palette.border}
                opacity={strip.decision ? 0.85 : 0.75}
              />
            ))}
          </g>
        );
      })}

      {stopAfter !== undefined && stopLabel ? (
        <g opacity={stopOpacity}>
          <line
            x1={x - 10}
            y1={stopY}
            x2={x + width + 10}
            y2={stopY}
            stroke={palette.danger}
            strokeWidth={2.2}
          />
          {/* 24 characters at 16px is the ceiling for this plate. */}
          <rect x={x + width / 2 - 124} y={stopY - 14} width={248} height={28} rx={6} fill={palette.bg} />
          <Label x={x + width / 2} y={stopY + 1} size={16} weight={650} color={palette.danger}>
            {stopLabel}
          </Label>
        </g>
      ) : null}
    </g>
  );
}

/* ------------------------------------------------------------------ scene 1
 * Who has to be convinced. The document and all three readers are drawn at
 * frame 0; the beats raise each reader to full in turn, so no region of the
 * frame is ever empty and the cue still moves the eye.
 */
const DOC_READERS = [
  {
    key: 'peers',
    who: 'Peers who could block it',
    asked: 'Asked to accept: that the alternative they prefer was taken seriously.',
    at: 0,
  },
  {
    key: 'operators',
    who: 'The people who will operate it',
    asked: 'Asked to accept: a queue on their rotation and a new way to be paged.',
    at: 5.8,
  },
  {
    key: 'approver',
    who: 'The approver carrying the risk',
    asked: 'Asked to accept: eleven thousand a month, and being wrong in public.',
    at: 11.6,
  },
] as const;

const READER_BEATS = [0, 5.8, 11.6] as const;

const READER_BAND = [
  { readout: 'four or five people', note: ['Not a mailing list. The names whose', 'objection would stop this.'] },
  {
    readout: 'one ask each',
    note: ['Three readers want three different things', 'from the same eleven pages.'],
  },
  {
    readout: 'write the ask down',
    note: ['A document aimed at everyone is written', 'for the first reader and loses the rest.'],
  },
] as const;

function ReadersScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const band = READER_BAND[docActive(seconds, READER_BEATS)] as (typeof READER_BAND)[number];

  const rowTop = stackTop(3, 112, 26);
  const rowY = (i: number) => rowTop + i * 138;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'Audience before structure'}
      </Label>

      <Label x={CONTENT.left + 150} y={110} size={18} weight={650} color={palette.textMuted}>
        {'One document'}
      </Label>
      <DocPage
        x={CONTENT.left}
        y={rowY(0) - 6}
        width={300}
        height={396}
        strips={[
          { label: 'Problem', lines: 3 },
          { label: 'Options', lines: 4 },
          { label: 'Decision', lines: 2, decision: true },
          { label: 'Consequences', lines: 3 },
        ]}
        highlight={null}
        highlightOpacity={0}
      />

      {DOC_READERS.map((reader, i) => {
        const y = rowY(i);
        const opacity = docBeat(frame, reader.at);
        return (
          <g key={reader.key} opacity={opacity}>
            <Arrow
              from={{ x: CONTENT.left + 312, y: rowY(0) + 201 }}
              to={{ x: 452, y: y + 56 }}
              progress={1}
              color={palette.route}
              width={2}
            />
            <rect
              x={460}
              y={y}
              width={CONTENT.right - 460}
              height={112}
              rx={11}
              fill={palette.surface}
              stroke={opacity > 0.9 ? palette.route : palette.border}
              strokeWidth={opacity > 0.9 ? 2 : 1.4}
            />
            <rect x={460} y={y} width={5} height={112} rx={2.5} fill={palette.route} />
            {/* 34 characters at 21px is the ceiling before the card's edge. */}
            <Label x={484} y={y + 36} size={21} weight={700} color={palette.text} anchor="start">
              {reader.who}
            </Label>
            <Label x={484} y={y + 76} size={17} color={palette.textMuted} anchor="start">
              {reader.asked}
            </Label>
          </g>
        );
      })}

      <DocBand readout={band.readout} note={band.note} tone={palette.route} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2
 * The same proposal, ordered two ways. Both pages are complete from frame 0;
 * the beats move a stop-line and a highlight across them.
 */
const BUILDS_TO_IT = [
  { label: 'Background', lines: 4 },
  { label: 'Current architecture', lines: 3 },
  { label: 'Options', lines: 4 },
  { label: 'Proposal', lines: 2, decision: true },
] as const;

const LEADS_WITH_IT = [
  { label: 'Decision', lines: 3, decision: true },
  { label: 'What it costs, and the door', lines: 2 },
  { label: 'Options', lines: 4 },
  { label: 'Background', lines: 4 },
] as const;

function LeadWithDecisionScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const stop = docBeat(frame, 5.6, 0.4);
  const decision = docBeat(frame, 11.2, 0.4);
  const doors = docBeat(frame, 16.0, 0.35);

  const pageY = 122;
  const pageH = 368;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'The same proposal, ordered two ways'}
      </Label>

      <Label x={CONTENT.left + 274} y={102} size={20} weight={650} color={palette.textMuted}>
        {'Builds up to it'}
      </Label>
      <DocPage
        x={CONTENT.left}
        y={pageY}
        width={548}
        height={pageH}
        strips={BUILDS_TO_IT}
        highlight={3}
        highlightOpacity={0.3}
        stopAfter={1}
        stopLabel="most reviewers stop here"
        stopOpacity={stop}
      />

      <Label x={668 + 274} y={102} size={20} weight={650} color={palette.accent}>
        {'Leads with it'}
      </Label>
      <DocPage
        x={668}
        y={pageY}
        width={548}
        height={pageH}
        strips={LEADS_WITH_IT}
        highlight={0}
        highlightOpacity={decision}
      />

      <g opacity={doors}>
        <DocBand
          readout="which door is it"
          note={[
            'A storage engine earns a long document and a slow review.',
            'Something you can reverse in a day earns neither.',
          ]}
          tone={palette.accent}
          top={508}
          height={62}
        />
      </g>
      {/* Keeps the band's region occupied before the cue reaches it. */}
      {seconds < 16.0 ? (
        <rect
          x={CONTENT.left}
          y={508}
          width={CONTENT.right - CONTENT.left}
          height={62}
          rx={10}
          fill="none"
          stroke={palette.border}
          strokeWidth={1.4}
          opacity={0.5}
        />
      ) : null}
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3
 * Five sections, all five on screen at frame 0. Consequences is the outline
 * that fills in, because being absent is the thing it is known for.
 */
const DOC_SECTIONS = [
  {
    key: 'problem',
    name: 'Problem',
    gloss: 'with a number in it',
    detail: 'p95 send delay is 11 minutes against a 2-minute target',
  },
  {
    key: 'constraints',
    name: 'Constraints',
    gloss: 'given, and chosen',
    detail: 'Given: stay on Postgres.  Chosen: no new language.',
  },
  {
    key: 'options',
    name: 'Options',
    gloss: 'at least two of them real',
    detail: 'Each one at its strongest, then the reason it loses',
  },
  {
    key: 'decision',
    name: 'Decision',
    gloss: 'the opening, restated',
    detail: 'Now that the reader has what they need to weigh it',
  },
  {
    key: 'consequences',
    name: 'Consequences',
    gloss: 'what gets worse',
    detail: 'A new component to page on, and delivery the callers handle',
  },
] as const;

const SECTION_BEATS = [0, 5.6, 11.2] as const;

const SECTION_BAND = [
  {
    readout: 'eleven minutes',
    note: ['A problem stated without a number', 'gets a solution sized by taste.'],
  },
  {
    readout: 'given vs chosen',
    note: ['"We must stay on Postgres" is a different claim', 'depending on who decided it.'],
  },
  {
    readout: 'the missing section',
    note: ['A design with no stated cost has not been', 'examined long enough to approve.'],
  },
] as const;

function SectionsScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const active = docActive(seconds, SECTION_BEATS);
  const band = SECTION_BAND[active] as (typeof SECTION_BAND)[number];

  const ringAt = [0, 5.6, 11.2] as const;
  const ringed = active === 0 ? 0 : active === 1 ? 1 : 4;
  const fill = progress(frame, 11.2 * FPS, 18, easeInOut);

  const top = stackTop(5, 76, 14);
  const rowY = (i: number) => top + i * 90;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'Five sections, and what each one is for'}
      </Label>

      {DOC_SECTIONS.map((section, i) => {
        const y = rowY(i);
        const last = i === DOC_SECTIONS.length - 1;
        const on = i === ringed;
        const ring = on ? progress(frame, (ringAt[active] ?? 0) * FPS, 14, easeInOut) : 0;
        const body = last ? fill : 1;
        return (
          <g key={section.key}>
            <rect
              x={160}
              y={y}
              width={960}
              height={76}
              rx={11}
              fill={last ? withAlpha(palette.accent, 0.1 * fill) : palette.surface}
              stroke={last && fill < 0.5 ? palette.border : palette.border}
              strokeWidth={1.4}
              strokeDasharray={last && fill < 0.5 ? '8 7' : undefined}
            />
            <rect
              x={155}
              y={y - 5}
              width={970}
              height={86}
              rx={14}
              fill="none"
              stroke={palette.accent}
              strokeWidth={2}
              opacity={ring * 0.9}
            />
            <Label x={188} y={y + 30} size={22} weight={700} color={palette.text} anchor="start">
              {section.name}
            </Label>
            <Label x={188} y={y + 56} size={16} color={palette.textMuted} anchor="start">
              {section.gloss}
            </Label>
            {/* 58 characters at 17px is the ceiling before the card's edge. */}
            <Label
              x={1096}
              y={y + 44}
              size={17}
              color={last ? palette.accent : palette.text}
              anchor="end"
              opacity={last ? 0.25 + 0.75 * body : 0.9}
            >
              {section.detail}
            </Label>
          </g>
        );
      })}

      <DocBand readout={band.readout} note={band.note} tone={palette.accent} top={552} height={46} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4
 * One rejected option, written twice. Both rows are drawn from frame 0; the
 * second is held at reduced emphasis rather than withheld.
 */
function OptionsScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const strongOpacity = docBeat(frame, 5.2, 0.42);
  const verdict = docBeat(frame, 10.6, 0.35);

  const top = stackTop(2, 176, 34);
  const rowY = (i: number) => top + i * 210;

  const rows = [
    {
      key: 'as-written',
      heading: 'As most docs write it',
      /* 100 characters at 20px is the ceiling inside a card this wide. */
      text: ['2. Buy a hosted sender \u2014 too expensive.'],
      aside: 'Four words, and a reviewer who prefers it has nothing to push against.',
      reply: 'Reviewer: "Too expensive at what volume?"',
      tone: palette.textMuted,
      opacity: 1,
    },
    {
      key: 'at-strongest',
      heading: 'At its strongest',
      text: [
        '2. A hosted sender is operationally free and we would stop owning retry logic entirely.',
        'At our volume it costs about four times running it ourselves; break-even is near 2M a month.',
      ],
      aside: null,
      reply: 'Reviewer: "I think your volume forecast is low."',
      tone: palette.accent,
      opacity: strongOpacity,
    },
  ] as const;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'The option you rejected, written twice'}
      </Label>

      {rows.map((row, i) => {
        const y = rowY(i);
        return (
          <g key={row.key} opacity={row.opacity}>
            <rect
              x={CONTENT.left}
              y={y}
              width={CONTENT.right - CONTENT.left}
              height={176}
              rx={12}
              fill={palette.surface}
              stroke={row.tone}
              strokeWidth={i === 1 ? 2 : 1.4}
            />
            <Label x={CONTENT.left + 26} y={y + 32} size={18} weight={700} color={row.tone} anchor="start">
              {row.heading}
            </Label>
            <Caption
              x={CONTENT.left + 26}
              y={y + 70}
              lines={[...row.text]}
              size={20}
              anchor="start"
              color={palette.text}
              lineHeight={1.5}
            />
            {row.aside ? (
              <Label x={CONTENT.left + 26} y={y + 104} size={18} color={palette.textMuted} anchor="start">
                {row.aside}
              </Label>
            ) : null}
            <line
              x1={CONTENT.left + 26}
              y1={y + 124}
              x2={CONTENT.right - 26}
              y2={y + 124}
              stroke={palette.border}
              strokeWidth={1}
            />
            <Label
              x={CONTENT.left + 26}
              y={y + 152}
              size={18}
              color={i === 1 ? palette.accent : palette.textMuted}
              anchor="start"
            >
              {row.reply}
            </Label>
          </g>
        );
      })}

      <g opacity={verdict}>
        <DocBand
          readout="contestable"
          note={[
            'One of those replies moves the design. The other',
            'asks for the sentence you should have written.',
          ]}
          tone={palette.accent}
          top={540}
          height={58}
        />
      </g>
      {seconds < 10.6 ? (
        <rect
          x={CONTENT.left}
          y={540}
          width={CONTENT.right - CONTENT.left}
          height={58}
          rx={10}
          fill="none"
          stroke={palette.border}
          strokeWidth={1.4}
          opacity={0.5}
        />
      ) : null}
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5
 * What gets read, then the test. Both beats share one frame: the four chips
 * are drawn at the start and the question sits under them throughout.
 */
const READ_CHIPS = [
  'The first page',
  'The diagram',
  'The options table',
  'The consequences',
] as const;

function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const test = docBeat(frame, 6.0, 0.4);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 38} size={FONT.heading} color={palette.textMuted}>
        {'What a reviewer with four documents in the queue reads'}
      </Label>

      {READ_CHIPS.map((chip, i) => {
        const w = 268;
        const x = CONTENT.left + i * (w + 16);
        return (
          <g key={chip}>
            <rect
              x={x}
              y={162}
              width={w}
              height={66}
              rx={10}
              fill={withAlpha(palette.accent, 0.12)}
              stroke={palette.accent}
              strokeWidth={1.6}
            />
            <Label x={x + w / 2} y={196} size={20} weight={650} color={palette.text}>
              {chip}
            </Label>
          </g>
        );
      })}
      <Label x={CONTENT.centreX} y={262} size={17} color={palette.textMuted}>
        {'Everything below those four is for the two people who will check it.'}
      </Label>

      <g opacity={test}>
        <Label x={CONTENT.centreX} y={348} size={FONT.heading} color={palette.textMuted}>
          {'The test'}
        </Label>
        <Label x={CONTENT.centreX} y={414} size={37} weight={650} color={palette.text}>
          {'Can a reviewer disagree with it precisely?'}
        </Label>
        <Caption
          x={CONTENT.centreX}
          y={472}
          lines={[
            'Not "I am not sure about this", but "your write-volume assumption',
            'is off by an order of magnitude, and the queue is then unnecessary".',
          ]}
          size={22}
          color={palette.textMuted}
          lineHeight={1.45}
        />
        <rect
          x={CONTENT.centreX - 38}
          y={556}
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

export default function WritingDesignDocs() {
  return (
    <LessonVideo title={title} eyebrow="Strategy and Communication" cues={cues}>
      <Scene from={2.4} durationInSeconds={18} name="readers">
        <ReadersScene />
      </Scene>

      <Scene from={20.4} durationInSeconds={20} name="lead-with-decision">
        <LeadWithDecisionScene />
      </Scene>

      <Scene from={40.4} durationInSeconds={18} name="sections">
        <SectionsScene />
      </Scene>

      <Scene from={58.4} durationInSeconds={16} name="options">
        <OptionsScene />
      </Scene>

      <Scene from={74.4} durationInSeconds={11.6} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
