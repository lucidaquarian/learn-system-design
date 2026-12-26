import type { ReactNode } from 'react';
import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  Client,
  Database,
  FONT,
  Label,
  MONO_STACK,
  Queue,
  Region,
  Server,
  Stage,
  easeOut,
  fadeIn,
  heldEmphasis,
  interpolate,
  progress,
  pulse,
  riseIn,
  usePalette,
  withAlpha,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CONTENT, FPS, HEIGHT, WIDTH, stackTop } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Processes, Threads, and Why Concurrency Is Hard';
export const durationInFrames = narrationDuration(cues);
export { cues };

const sec = (seconds: number) => Math.round(seconds * FPS);

/**
 * Blends two #rrggbb tokens.
 *
 * Only ever used to tell apart two things of the SAME kind — two threads, three
 * tasks — inside the one hue that kind owns. The course fixes a colour per
 * concept, and this video spends teal on the accept queue in scenes 1 and 5, so
 * neither teal nor client blue is free to mean "the other thread" in between.
 */
const channelOf = (hex: string, i: number): number => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);

const mix = (from: string, to: string, t: number): string =>
  `#${[0, 1, 2]
    .map((i) =>
      Math.round(channelOf(from, i) + (channelOf(to, i) - channelOf(from, i)) * t)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`;

/*
 * Every scene draws into the same two bands: panels across the content area,
 * and a readout strip along the bottom that changes with the narration. The
 * strip is what keeps the lower fifth of the frame alive while a diagram is
 * being talked through, and the panel headers do the same for the top.
 * All of it is derived from CONTENT so nothing is pinned to a guessed y.
 */
const PANEL_TOP = CONTENT.top + 48;
const BAND_HEIGHT = 84;
const BAND_TOP = CONTENT.bottom - BAND_HEIGHT - 4;
const PANEL_BOTTOM = BAND_TOP - 16;
const HEADER_HEIGHT = 42;

/** Emphasis keyed to a scene-local cue in seconds, held from frame 0. */
const beat = (frame: number, at: number, rest = 0.45, duration = 16): number =>
  heldEmphasis(frame, sec(at), rest, duration);

/** Which beat of a scene is current, for copy that swaps rather than fades. */
const activeBeat = (seconds: number, beats: readonly number[]): number =>
  beats.reduce<number>((best, at, i) => (seconds >= at ? i : best), 0);

type Tone = 'accent' | 'ok' | 'warn' | 'danger';

interface BandCopy {
  readout: string;
  note: readonly [string, string];
  tone: Tone;
}

/**
 * The readout strip. One short mono verdict on the left, two lines of detail on
 * the right, both swapped on a cue rather than faded in — the strip itself is
 * drawn from the first frame of every scene.
 *
 * Ceilings at these sizes: 26 characters for the readout, 44 for a note line.
 */
function Band({ copy }: { copy: BandCopy }) {
  const palette = usePalette();
  const tone = palette[copy.tone];
  return (
    <g>
      <rect
        x={CONTENT.left}
        y={BAND_TOP}
        width={CONTENT.right - CONTENT.left}
        height={BAND_HEIGHT}
        rx={10}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      <rect x={CONTENT.left} y={BAND_TOP} width={5} height={BAND_HEIGHT} rx={2.5} fill={tone} />
      <text
        x={CONTENT.left + 26}
        y={BAND_TOP + BAND_HEIGHT / 2 + 8}
        fontSize={22}
        fontWeight={700}
        fill={tone}
        style={{ fontFamily: MONO_STACK }}
      >
        {copy.readout}
      </text>
      <Caption
        x={CONTENT.right - 24}
        y={BAND_TOP + 32}
        lines={[...copy.note]}
        size={16}
        anchor="end"
        color={palette.text}
        lineHeight={1.5}
      />
    </g>
  );
}

/** An outlined area with a tinted header. The header is what fills the top row. */
function Panel({
  x,
  y = PANEL_TOP,
  width,
  height = PANEL_BOTTOM - PANEL_TOP,
  title: heading,
  tone,
  children,
}: {
  x: number;
  y?: number;
  width: number;
  height?: number;
  title: string;
  tone?: string;
  children?: ReactNode;
}) {
  const palette = usePalette();
  const headerFill = tone ? withAlpha(tone, 0.18) : palette.surfaceAlt;
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        rx={12}
        fill="none"
        stroke={palette.border}
        strokeWidth={1.4}
      />
      <rect x={x} y={y} width={width} height={HEADER_HEIGHT} rx={12} fill={headerFill} />
      <rect x={x} y={y + HEADER_HEIGHT - 12} width={width} height={12} fill={headerFill} />
      <text
        x={x + 18}
        y={y + 27}
        fontSize={15}
        fontWeight={650}
        fill={tone ?? palette.textMuted}
        style={{ letterSpacing: 0 }}
      >
        {heading}
      </text>
      {children}
    </g>
  );
}

/** A small labelled box: a thread, a worker, a waiting request. */
function Chip({
  x,
  y,
  width = 110,
  height = 54,
  label,
  sublabel,
  color,
  opacity = 1,
  filled = 0.16,
}: {
  x: number;
  y: number;
  width?: number;
  height?: number;
  label: string;
  sublabel?: string;
  color: string;
  opacity?: number;
  filled?: number;
}) {
  const palette = usePalette();
  return (
    <g opacity={opacity}>
      <rect
        x={x - width / 2}
        y={y - height / 2}
        width={width}
        height={height}
        rx={8}
        fill={withAlpha(color, filled)}
        stroke={color}
        strokeWidth={1.8}
      />
      <text
        x={x}
        y={sublabel ? y - 2 : y + 5}
        textAnchor="middle"
        fontSize={15}
        fontWeight={600}
        fill={palette.text}
      >
        {label}
      </text>
      {sublabel ? (
        <text x={x} y={y + 16} textAnchor="middle" fontSize={12} fill={palette.textMuted}>
          {sublabel}
        </text>
      ) : null}
    </g>
  );
}

/** A horizontal meter with its own readout and a verdict under it. */
function Meter({
  x,
  y,
  width,
  label,
  readout,
  value,
  color,
  note,
  opacity = 1,
}: {
  x: number;
  y: number;
  width: number;
  label: string;
  readout: string;
  value: number;
  color: string;
  note: string;
  opacity?: number;
}) {
  const palette = usePalette();
  return (
    <g opacity={opacity}>
      <text x={x} y={y - 14} fontSize={FONT.sublabel} fontWeight={700} fill={palette.textMuted}>
        {label}
      </text>
      <text x={x + 150} y={y - 14} fontSize={13} fill={palette.textMuted}>
        {note}
      </text>
      <text
        x={x + width}
        y={y - 14}
        textAnchor="end"
        fontSize={18}
        fontWeight={700}
        fill={color}
        style={{ fontFamily: MONO_STACK }}
      >
        {readout}
      </text>
      <rect
        x={x}
        y={y}
        width={width}
        height={40}
        rx={8}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.5}
      />
      <rect
        x={x + 3}
        y={y + 3}
        width={Math.max(4, (width - 6) * value)}
        height={34}
        rx={6}
        fill={color}
      />
    </g>
  );
}

/* ------------------------------------------------------------------ scene 1
 * The puzzle: a service refusing connections at three per cent. The picture and
 * the dashboard are both complete at frame 0; the cue at 5.1s moves the
 * emphasis onto what a bigger machine would actually change.
 */
const PUZZLE_BEATS = [0, 5.1] as const;

const PUZZLE_BAND: readonly BandCopy[] = [
  {
    readout: '3% processor',
    note: ['The dashboard is red and the machine is', 'doing almost nothing with its cores.'],
    tone: 'accent',
  },
  {
    readout: 'a bigger machine?',
    // Agrees with the "3% -> 1.5%" box 60px above it: doubling the cores does
    // halve the utilisation, and changes nothing that matters.
    note: ['Twice the cores, half the utilisation.', 'The ceiling is still the worker count.'],
    tone: 'warn',
  },
];

const DASHBOARD = [
  {
    label: 'Processor',
    readout: '3%',
    value: 0.03,
    tone: 'ok' as Tone,
    note: 'idle, and not the problem',
  },
  {
    label: 'Workers in use',
    readout: '16 of 16',
    value: 1,
    tone: 'danger' as Tone,
    note: 'nothing left to accept with',
  },
  {
    label: 'Accept queue',
    readout: 'full',
    // Full is full: the bar matches its readout and the five-of-five queue
    // drawn beside it.
    value: 1,
    tone: 'warn' as Tone,
    note: 'and growing while you watch',
  },
];

const BIGGER_MACHINE = [
  { label: 'Twice the cores, processor', value: '3% -> 1.5%', tone: 'ok' as Tone },
  { label: 'Twice the cores, workers', value: '16 of 16 -> 16 of 16', tone: 'danger' as Tone },
];

function PuzzleScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const copy = PUZZLE_BAND[activeBeat(seconds, PUZZLE_BEATS)] as BandCopy;

  const leftX = CONTENT.left;
  const leftW = 520;
  const rightX = leftX + leftW + 24;
  const rightW = CONTENT.right - rightX;
  const centre = leftX + leftW / 2;
  const meterX = rightX + 24;
  const meterW = rightW - 40;
  const bigger = beat(frame, 5.1, 0.35);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'Busy, and doing nothing'}
      </Label>

      <Panel x={leftX} width={leftW} title="Refusing connections" tone={palette.danger}>
        <circle
          cx={leftX + leftW - 26}
          cy={PANEL_TOP + 21}
          r={6}
          fill={palette.danger}
          opacity={0.4 + 0.6 * pulse(frame, 40)}
        />
      </Panel>

      {[centre - 164, centre, centre + 164].map((x) => (
        <Client key={x} x={x} y={186} width={108} height={78} />
      ))}
      {[
        [centre - 164, centre - 74],
        [centre, centre],
        [centre + 164, centre + 74],
      ].map(([from, to]) => (
        <Arrow
          key={from}
          from={{ x: from as number, y: 229 }}
          to={{ x: to as number, y: 262 }}
          color={palette.client}
          width={1.8}
          opacity={0.8}
        />
      ))}

      <Queue
        x={centre}
        y={302}
        width={380}
        height={72}
        slots={5}
        filled={5}
        label="accept queue - full"
      />

      <Arrow
        from={{ x: centre, y: 374 }}
        to={{ x: centre, y: 398 }}
        color={palette.queue}
        width={2}
      />

      <Server x={centre} y={436} width={230} height={72} label="your service" status="danger" />

      <Panel x={rightX} width={rightW} title="The dashboard at that moment" />

      {DASHBOARD.map((row, i) => (
        <Meter
          key={row.label}
          x={meterX}
          y={186 + i * 96}
          width={meterW}
          label={row.label}
          readout={row.readout}
          value={row.value}
          color={palette[row.tone]}
          note={row.note}
        />
      ))}

      {/* What doubling the machine would move, and what it would not. */}
      {BIGGER_MACHINE.map((item, i) => {
        const w = (meterW - 16) / 2;
        const x = meterX + i * (w + 16);
        return (
          <g key={item.label} opacity={bigger}>
            <rect
              x={x}
              y={436}
              width={w}
              height={56}
              rx={9}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            <text x={x + 16} y={458} fontSize={14} fill={palette.textMuted}>
              {item.label}
            </text>
            <text
              x={x + 16}
              y={480}
              fontSize={17}
              fontWeight={700}
              fill={palette[item.tone]}
              style={{ fontFamily: MONO_STACK }}
            >
              {item.value}
            </text>
          </g>
        );
      })}

      <Band copy={copy} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2
 * Two processes, drawn complete at frame 0. The cues move the emphasis onto the
 * boundary between them and then onto the memory the threads share; nothing in
 * this scene waits for its cue to exist.
 */
const MEMORY_BEATS = [0, 5.5, 11.5] as const;

const MEMORY_BAND: readonly BandCopy[] = [
  {
    readout: 'one running copy',
    note: ['A process is one running copy of a program,', 'with a private region of memory.'],
    tone: 'accent',
  },
  {
    readout: 'enforced by hardware',
    note: ['Not by politeness. Process A cannot reach', "process B's memory even with a bad bug."],
    tone: 'danger',
  },
  {
    readout: 'threads share it all',
    note: ['Same variables, same objects, same open', 'connections. Only the stack is private.'],
    tone: 'ok',
  },
];

const SHARED_CELLS = ['count = 41', 'order list', 'db pool', 'log file'] as const;
const OTHER_CELLS = ['count = 7', 'order list', 'db pool', 'log file'] as const;

/** The memory a process owns, with the four kinds of thing in it. */
function MemoryBlock({
  x,
  width,
  title: heading,
  cells,
  color,
  titleOpacity,
}: {
  x: number;
  width: number;
  title: string;
  cells: readonly string[];
  color: string;
  titleOpacity: number;
}) {
  const palette = usePalette();
  const cellW = (width - 32 - 3 * 14) / 4;
  return (
    <g>
      <rect
        x={x}
        y={336}
        width={width}
        height={134}
        rx={10}
        fill={palette.surfaceAlt}
        stroke={color}
        strokeWidth={1.8}
      />
      <text x={x + 16} y={362} fontSize={14} fontWeight={700} fill={color} opacity={titleOpacity}>
        {heading}
      </text>
      {cells.map((cell, i) => (
        <g key={`${cell}-${i}`}>
          <rect
            x={x + 16 + i * (cellW + 14)}
            y={382}
            width={cellW}
            height={72}
            rx={6}
            fill={withAlpha(color, 0.18)}
            stroke={color}
            strokeWidth={1.2}
            strokeOpacity={0.55}
          />
          <text
            x={x + 16 + i * (cellW + 14) + cellW / 2}
            y={423}
            textAnchor="middle"
            fontSize={13}
            fill={palette.text}
            style={{ fontFamily: MONO_STACK }}
          >
            {cell}
          </text>
        </g>
      ))}
    </g>
  );
}

function ProcessScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const copy = MEMORY_BAND[activeBeat(seconds, MEMORY_BEATS)] as BandCopy;

  const aX = CONTENT.left;
  const aW = 512;
  const bX = CONTENT.right - 512;
  const bW = 512;
  const boundary = (aX + aW + bX) / 2;
  const isolation = beat(frame, 5.5, 0.3, 18);
  const sharing = beat(frame, 11.5, 0.35, 18);
  const threadX = [aX + 86, aX + 248, aX + 410];

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'A process owns memory. Threads share it.'}
      </Label>

      <Panel
        x={aX}
        width={aW}
        title="process A - one running copy of the program"
        tone={palette.compute}
      />
      <Panel
        x={bX}
        width={bW}
        title="process B - another copy, another memory"
        tone={palette.route}
      />

      {/* process A: three threads, each with its own stack, over one memory */}
      {threadX.map((x, i) => (
        <g key={x}>
          <Chip
            x={x}
            y={196}
            width={140}
            height={56}
            label={`thread ${i + 1}`}
            color={palette.compute}
          />
          <rect
            x={x - 70}
            y={246}
            width={140}
            height={44}
            rx={7}
            fill={palette.surface}
            stroke={palette.border}
            strokeWidth={1.3}
          />
          <text x={x} y={273} textAnchor="middle" fontSize={13} fill={palette.textMuted}>
            {'own stack'}
          </text>
          <Arrow
            from={{ x, y: 294 }}
            to={{ x, y: 330 }}
            color={palette.compute}
            width={1.8}
            opacity={sharing}
          />
        </g>
      ))}

      <MemoryBlock
        x={aX + 16}
        width={aW - 32}
        title="shared memory - every thread sees all of it"
        cells={SHARED_CELLS}
        color={palette.accent}
        titleOpacity={sharing}
      />

      {/* process B: one thread, and what its isolation buys */}
      <Chip x={bX + 86} y={196} width={140} height={56} label="thread 1" color={palette.route} />
      <rect
        x={bX + 16}
        y={246}
        width={140}
        height={44}
        rx={7}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.3}
      />
      <text x={bX + 86} y={273} textAnchor="middle" fontSize={13} fill={palette.textMuted}>
        {'own stack'}
      </text>
      <Arrow
        from={{ x: bX + 86, y: 294 }}
        to={{ x: bX + 86, y: 330 }}
        color={palette.route}
        width={1.8}
        opacity={0.75}
      />

      <g opacity={isolation}>
        <rect
          x={bX + 180}
          y={168}
          width={bW - 196}
          height={122}
          rx={10}
          fill={palette.surface}
          stroke={palette.border}
          strokeWidth={1.4}
        />
        <text x={bX + 200} y={196} fontSize={15} fontWeight={650} fill={palette.text}>
          {'If this one crashes'}
        </text>
        <Caption
          x={bX + 200}
          y={222}
          lines={[
            'It takes itself down and nothing',
            'else. Two processes on one machine',
            'are about as isolated as two machines.',
          ]}
          size={14}
          anchor="start"
          color={palette.textMuted}
          lineHeight={1.5}
        />
      </g>

      <MemoryBlock
        x={bX + 16}
        width={bW - 32}
        title="its own memory, out of reach"
        cells={OTHER_CELLS}
        color={palette.route}
        titleOpacity={isolation}
      />

      {/* the boundary, and one process trying to cross it */}
      <line
        x1={boundary}
        y1={176}
        x2={boundary}
        y2={470}
        stroke={palette.danger}
        strokeWidth={1.6}
        strokeOpacity={0.25 + 0.45 * isolation}
      />
      <Arrow
        from={{ x: aX + 480, y: 212 }}
        to={{ x: bX + 12, y: 384 }}
        progress={0.5}
        color={palette.danger}
        width={2.2}
        opacity={isolation}
      />
      <g opacity={isolation}>
        <line
          x1={boundary - 13}
          y1={292}
          x2={boundary + 13}
          y2={318}
          stroke={palette.danger}
          strokeWidth={3.4}
          strokeLinecap="round"
        />
        <line
          x1={boundary + 13}
          y1={292}
          x2={boundary - 13}
          y2={318}
          stroke={palette.danger}
          strokeWidth={3.4}
          strokeLinecap="round"
        />
        <rect x={boundary - 46} y={176} width={92} height={44} rx={7} fill={palette.bg} />
        <Label x={boundary} y={192} size={12} color={palette.danger} weight={700}>
          {'enforced by'}
        </Label>
        <Label x={boundary} y={210} size={12} color={palette.danger} weight={700}>
          {'hardware'}
        </Label>
      </g>

      <Band copy={copy} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3
 * The lost increment. Six slots are drawn from frame 0, each already carrying
 * its thread name and step number, so the arriving text fills a slot the viewer
 * has been reading rather than an anonymous dashed box.
 *
 * The rows fill strictly top to bottom, which is the whole point: the viewer
 * watches the two threads interleave instead of watching thread A finish and
 * then having its history rewritten around it. Filling in row order also keeps
 * the memory cell honest — thread B's read lands while the cell still holds 41.
 */
const TRACE = [
  { thread: 'A', step: 1, op: 'read count', result: '-> 41', at: 6.0 },
  { thread: 'B', step: 1, op: 'read count', result: '-> 41', at: 6.9 },
  { thread: 'A', step: 2, op: 'add 1', result: '-> 42', at: 7.8 },
  { thread: 'B', step: 2, op: 'add 1', result: '-> 42', at: 8.7 },
  { thread: 'A', step: 3, op: 'write count', result: '= 42', at: 9.6 },
  { thread: 'B', step: 3, op: 'write count', result: '= 42', at: 10.5 },
] as const;

/** Frames a row takes to fill. */
const FILL_FRAMES = 10;

/*
 * The cell changes on the first write row, half a fill after it starts, so it
 * turns over exactly as that row becomes legible. Derived from TRACE rather
 * than typed again, so the readout cannot drift away from the trace.
 */
const FIRST_WRITE_AT = TRACE[4].at + FILL_FRAMES / 2 / FPS;

const STEPS = ['1. read count', '2. add one', '3. write it back'];

const RACE_BEATS = [0, 6, 12] as const;

const RACE_BAND: readonly BandCopy[] = [
  {
    readout: 'one line of code',
    note: ['Adding one to a number in memory is not', 'one indivisible step, however it compiles.'],
    tone: 'accent',
  },
  {
    readout: 'read, add, write',
    note: ['Nothing stops the scheduler running another', 'thread between any two of those steps.'],
    tone: 'warn',
  },
  {
    readout: 'two in, one out',
    note: ['A race condition: the result depends on the', 'order the scheduler happened to pick.'],
    tone: 'danger',
  },
];

function RaceScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const copy = RACE_BAND[activeBeat(seconds, RACE_BEATS)] as BandCopy;

  const stripTop = PANEL_TOP;
  const traceRight = 700;
  const rightX = 720;
  const slotTop = stackTop(TRACE.length, 44, 6);
  const stored = seconds >= FIRST_WRITE_AT ? 42 : 41;
  const lost = beat(frame, 15.2, 0, 18);
  /* The halfway mark of that blend, and the one thing the cell's border, its
   * figure and its caption all key off, so the three turn on the same frame. */
  const lostLanded = lost > 0.5;
  const steps = beat(frame, 6.0, 0.4, 14);

  /*
   * Both threads run on the same core doing the same kind of work, so both are
   * the compute hue. A lighter tint of that green, a hollow step mark and the
   * label itself carry the difference between them.
   */
  const threadA = palette.compute;
  const threadB = mix(palette.compute, palette.text, 0.46);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'One counter, two threads'}
      </Label>

      {/* the line of code, and what the machine actually does with it */}
      <rect
        x={CONTENT.left}
        y={stripTop}
        width={CONTENT.right - CONTENT.left}
        height={56}
        rx={10}
        fill={palette.surfaceAlt}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      <text
        x={CONTENT.left + 26}
        y={stripTop + 38}
        fontSize={26}
        fontWeight={700}
        fill={palette.text}
        style={{ fontFamily: MONO_STACK }}
      >
        {'count = count + 1'}
      </text>
      {STEPS.map((step, i) => (
        <g key={step} opacity={steps}>
          <rect
            x={480 + i * 242}
            y={stripTop + 8}
            width={230}
            height={40}
            rx={8}
            fill={palette.surface}
            stroke={palette.border}
            strokeWidth={1.3}
          />
          <Label x={595 + i * 242} y={stripTop + 28} size={16} color={palette.text}>
            {step}
          </Label>
        </g>
      ))}

      {/* six slots, labelled from the first frame and filled top to bottom */}
      {TRACE.map((row, i) => {
        const y = slotTop + i * 50;
        const filled = fadeIn(frame, sec(row.at), FILL_FRAMES);
        const tone = row.thread === 'A' ? threadA : threadB;
        /* The slot's own label is never blank: it holds at 45% and takes the
         * foreground when the step it names actually runs. */
        const held = 0.45 + 0.55 * filled;
        return (
          <g key={`${row.thread}-${row.step}`}>
            <rect
              x={CONTENT.left}
              y={y}
              width={traceRight - CONTENT.left}
              height={44}
              rx={8}
              fill="none"
              stroke={palette.border}
              strokeWidth={1.3}
              strokeDasharray="6 6"
              opacity={0.75 - 0.75 * filled}
            />
            <rect
              x={CONTENT.left}
              y={y}
              width={traceRight - CONTENT.left}
              height={44}
              rx={8}
              fill={palette.surface}
              stroke={tone}
              strokeWidth={1.4}
              strokeOpacity={0.55}
              opacity={filled}
            />
            <rect x={CONTENT.left} y={y} width={4} height={44} rx={2} fill={tone} opacity={held} />
            {/* filled mark for thread A, hollow for thread B - the hue is the
                same because the concept is the same */}
            <circle
              cx={CONTENT.left + 28}
              cy={y + 22}
              r={11}
              fill={row.thread === 'A' ? withAlpha(tone, 0.24) : 'none'}
              stroke={tone}
              strokeWidth={1.4}
              opacity={held}
            />
            <text
              x={CONTENT.left + 28}
              y={y + 27}
              textAnchor="middle"
              fontSize={13}
              fontWeight={700}
              fill={tone}
              opacity={held}
              style={{ fontFamily: MONO_STACK }}
            >
              {String(row.step)}
            </text>
            <text
              x={CONTENT.left + 50}
              y={y + 29}
              fontSize={17}
              fontWeight={700}
              fill={tone}
              opacity={held}
              style={{ fontFamily: MONO_STACK }}
            >
              {`thread ${row.thread}`}
            </text>
            <text
              x={CONTENT.left + 206}
              y={y + 29}
              fontSize={18}
              fill={palette.text}
              opacity={filled}
              style={{ fontFamily: MONO_STACK }}
            >
              {row.op}
            </text>
            <text
              x={traceRight - 22}
              y={y + 29}
              textAnchor="end"
              fontSize={18}
              fontWeight={700}
              fill={palette.textMuted}
              opacity={filled}
              style={{ fontFamily: MONO_STACK }}
            >
              {row.result}
            </text>
          </g>
        );
      })}

      {/* the one cell both threads are writing */}
      <rect
        x={rightX}
        y={176}
        width={CONTENT.right - rightX}
        height={164}
        rx={12}
        fill="none"
        stroke={lostLanded ? palette.danger : palette.accent}
        strokeWidth={1.8}
      />
      <Label x={(rightX + CONTENT.right) / 2} y={206} size={14} color={palette.textMuted}>
        {'Count, in memory'}
      </Label>
      <text
        x={(rightX + CONTENT.right) / 2}
        y={288}
        textAnchor="middle"
        fontSize={68}
        fontWeight={700}
        fill={lostLanded ? palette.danger : palette.text}
        style={{ fontFamily: MONO_STACK }}
      >
        {String(stored)}
      </text>
      {/* One Label, not two cross-faded ones. A stacked pair on this box renders
          both texts legibly over each other for the 0.6s of the blend and the
          frame reads "one cell, expected 43 threads" - the same defect as the
          worker chips in scene 5, and the same fix. The caption swaps once, on
          the frame the border and the figure turn red. Ceiling at size 15 for
          this box: 40 characters. */}
      <Label
        x={(rightX + CONTENT.right) / 2}
        y={322}
        size={lostLanded ? 17 : 15}
        weight={lostLanded ? 700 : 500}
        color={lostLanded ? palette.danger : palette.textMuted}
      >
        {lostLanded ? 'expected 43' : 'one cell, shared by both threads'}
      </Label>

      {/* the three conditions, and the fact that losing one ends it */}
      <rect
        x={rightX}
        y={356}
        width={CONTENT.right - rightX}
        height={PANEL_BOTTOM - 356}
        rx={12}
        fill="none"
        stroke={palette.border}
        strokeWidth={1.4}
      />
      <text x={rightX + 20} y={388} fontSize={18} fontWeight={700} fill={palette.text}>
        {'Shared mutable state'}
      </text>
      <Caption
        x={rightX + 20}
        y={418}
        lines={[
          'Two threads, one piece of memory, and at',
          'least one of them writing. Remove any one',
          'of the three and the bug cannot happen.',
        ]}
        size={15}
        anchor="start"
        color={palette.textMuted}
        lineHeight={1.5}
      />

      <Band copy={copy} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4
 * Concurrency against parallelism. Both halves are complete at frame 0 — the
 * left one switches, which is a thing that moves rather than a thing that
 * arrives — and the strip underneath carries the third beat.
 */
const TASK_LETTERS = ['A', 'B', 'C'] as const;

const CONCURRENCY_BEATS = [0, 6, 12.5] as const;

const CONCURRENCY_BAND: readonly BandCopy[] = [
  {
    readout: 'structure vs execution',
    note: ['Concurrency is how the work is arranged.', 'Parallelism is how much runs at once.'],
    tone: 'accent',
  },
  {
    readout: 'one core, never parallel',
    note: ['A single core can hold thousands of tasks', 'in progress and still run one at a time.'],
    tone: 'ok',
  },
  {
    readout: 'waiting is not computing',
    note: ['Most of what a server does is wait for', 'somebody else. Cores do not help there.'],
    tone: 'warn',
  },
];

const BUYS = [
  { title: 'Work that computes', note: 'a second core can halve it', tone: 'ok' as Tone },
  { title: 'Work that waits', note: 'a second core changes nothing', tone: 'warn' as Tone },
];

function ConcurrencyScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const copy = CONCURRENCY_BAND[activeBeat(seconds, CONCURRENCY_BEATS)] as BandCopy;

  const panelBottom = 400;
  const leftX = CONTENT.left;
  const leftW = 572;
  const rightX = leftX + leftW + 24;
  const rightW = CONTENT.right - rightX;
  const parallel = beat(frame, 6, 0.4, 18);
  const buys = beat(frame, 12.5, 0.4, 18);
  const sliceCount = 12;
  const active = Math.floor(seconds / 0.45) % sliceCount;

  /*
   * All three tasks are compute work, so all three are the compute hue - blue,
   * indigo and pink each mean something else course-wide. The letter stamped on
   * every slice is what makes the sequence scannable; the tints only group it.
   */
  const taskTones = [
    palette.compute,
    mix(palette.compute, palette.text, 0.55),
    mix(palette.compute, palette.bg, 0.34),
  ];

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'Two different words'}
      </Label>

      <Panel
        x={leftX}
        width={leftW}
        height={panelBottom - PANEL_TOP}
        title="Concurrency - one core, switching between tasks"
      />

      <rect
        x={leftX + 24}
        y={190}
        width={leftW - 48}
        height={68}
        rx={9}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.5}
      />
      {Array.from({ length: sliceCount }, (_, i) => {
        const x = leftX + 30 + i * 43;
        const current = i === active;
        return (
          <g key={i}>
            <g opacity={current ? 1 : 0.62}>
              <rect x={x} y={196} width={38} height={56} rx={5} fill={taskTones[i % 3]} />
              <text
                x={x + 19}
                y={230}
                textAnchor="middle"
                fontSize={16}
                fontWeight={700}
                fill={palette.bg}
              >
                {TASK_LETTERS[i % 3]}
              </text>
            </g>
            {current ? (
              <rect
                x={x - 3}
                y={193}
                width={44}
                height={62}
                rx={7}
                fill="none"
                stroke={palette.accent}
                strokeWidth={2}
              />
            ) : null}
          </g>
        );
      })}
      <Label x={leftX + leftW / 2} y={282} size={15} color={palette.textMuted}>
        {'one core, one task at a time'}
      </Label>

      {[
        { label: 'in progress', value: '3' },
        { label: 'running now', value: '1' },
      ].map((cell, i) => {
        const w = (leftW - 48 - 12) / 2;
        const x = leftX + 24 + i * (w + 12);
        return (
          <g key={cell.label}>
            <rect
              x={x}
              y={300}
              width={w}
              height={40}
              rx={8}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.3}
            />
            <text x={x + 14} y={326} fontSize={14} fill={palette.textMuted}>
              {cell.label}
            </text>
            <text
              x={x + w - 14}
              y={326}
              textAnchor="end"
              fontSize={18}
              fontWeight={700}
              fill={palette.text}
              style={{ fontFamily: MONO_STACK }}
            >
              {cell.value}
            </text>
          </g>
        );
      })}

      {TASK_LETTERS.map((letter, i) => (
        <g key={letter}>
          <rect
            x={leftX + 32 + i * 172}
            y={356}
            width={18}
            height={18}
            rx={4}
            fill={taskTones[i]}
          />
          <text
            x={leftX + 41 + i * 172}
            y={370}
            textAnchor="middle"
            fontSize={12}
            fontWeight={700}
            fill={palette.bg}
          >
            {letter}
          </text>
          <text x={leftX + 58 + i * 172} y={371} fontSize={14} fill={palette.textMuted}>
            {`task ${letter}`}
          </text>
        </g>
      ))}

      <Panel
        x={rightX}
        width={rightW}
        height={panelBottom - PANEL_TOP}
        title="Parallelism - three cores, at the same instant"
      />

      <g opacity={parallel}>
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <text x={rightX + 24} y={216 + i * 50} fontSize={14} fill={palette.textMuted}>
              {`core ${i + 1}`}
            </text>
            <rect
              x={rightX + 84}
              y={190 + i * 50}
              width={rightW - 108}
              height={42}
              rx={8}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.3}
            />
            <rect
              x={rightX + 87}
              y={193 + i * 50}
              width={rightW - 114}
              height={36}
              rx={6}
              fill={taskTones[i]}
            />
            <text
              x={rightX + 103}
              y={216 + i * 50}
              fontSize={15}
              fontWeight={700}
              fill={palette.bg}
            >
              {`task ${TASK_LETTERS[i]}`}
            </text>
          </g>
        ))}
        {[
          { label: 'in progress', value: '3' },
          { label: 'running now', value: '3' },
        ].map((cell, i) => {
          const w = (rightW - 48 - 12) / 2;
          const x = rightX + 24 + i * (w + 12);
          return (
            <g key={cell.label}>
              <rect
                x={x}
                y={344}
                width={w}
                height={40}
                rx={8}
                fill={palette.surface}
                stroke={palette.border}
                strokeWidth={1.3}
              />
              <text x={x + 14} y={370} fontSize={14} fill={palette.textMuted}>
                {cell.label}
              </text>
              <text
                x={x + w - 14}
                y={370}
                textAnchor="end"
                fontSize={18}
                fontWeight={700}
                fill={palette.text}
                style={{ fontFamily: MONO_STACK }}
              >
                {cell.value}
              </text>
            </g>
          );
        })}
      </g>

      {/* what a second core is worth, which depends entirely on the work */}
      <g opacity={buys}>
        <rect
          x={CONTENT.left}
          y={416}
          width={CONTENT.right - CONTENT.left}
          height={80}
          rx={10}
          fill="none"
          stroke={palette.border}
          strokeWidth={1.4}
        />
        <text x={CONTENT.left + 26} y={462} fontSize={16} fontWeight={650} fill={palette.text}>
          {'What a second core buys you'}
        </text>
        {BUYS.map((item, i) => (
          <g key={item.title}>
            <rect
              x={420 + i * 386}
              y={428}
              width={370}
              height={56}
              rx={9}
              fill={palette.surface}
              stroke={palette[item.tone]}
              strokeWidth={1.4}
              strokeOpacity={0.6}
            />
            <text x={436 + i * 386} y={452} fontSize={15} fontWeight={650} fill={palette.text}>
              {item.title}
            </text>
            <text x={436 + i * 386} y={473} fontSize={14} fill={palette[item.tone]}>
              {item.note}
            </text>
          </g>
        ))}
      </g>

      <Band copy={copy} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5
 * Where the three per cent came from. All sixteen workers and the queue behind
 * them are on screen from frame 0; what changes is each worker's state, and
 * every readout is computed from that same count so the numbers cannot drift
 * away from the picture.
 */
const BLOCKED_BEATS = [0, 6.5, 13.5] as const;

const BLOCKED_BAND: readonly BandCopy[] = [
  {
    readout: 'parked, not working',
    note: ['A blocking call holds its worker and its', 'memory, and uses no processor at all.'],
    tone: 'accent',
  },
  {
    readout: '16 in flight, 17th waits',
    note: ['Every worker is parked on the same slow', 'query, and the queue behind them grows.'],
    tone: 'warn',
  },
  {
    readout: 'out of workers',
    note: ['Not out of computing power. The ceiling', 'was a number in a configuration file.'],
    tone: 'danger',
  },
];

const WORKER_COLS = 4;
const WORKER_ROWS = 4;
/** Right edge the database's two figures are anchored to, so they line up. */
const FIGURE_RIGHT = 1180;
const WAITING = ['request 17', 'request 18', 'request 19', 'request 20'] as const;

function BlockedScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const copy = BLOCKED_BAND[activeBeat(seconds, BLOCKED_BEATS)] as BandCopy;

  const parkAt = (i: number) => 0.8 + i * 0.36;
  const parked = Array.from({ length: WORKER_COLS * WORKER_ROWS }, (_, i) => i).filter(
    (i) => seconds >= parkAt(i),
  ).length;
  const queued = beat(frame, 6.5, 0.4, 18);
  const ceiling = beat(frame, 13.5, 0.4, 18);

  const regionX = 292;
  const regionW = 448;
  const chipW = 92;
  const chipGap = 12;
  const gridLeft = regionX + (regionW - (WORKER_COLS * chipW + (WORKER_COLS - 1) * chipGap)) / 2;
  const rowTop = stackTop(WORKER_ROWS, 54, 12);
  const queueTop = stackTop(WAITING.length, 50, 12);
  const readoutX = 800;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      {/* Driven from the same `parked` count as the readout under the grid, so
          the heading can never claim a state the picture has not reached. */}
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {`${parked} of 16 workers parked`}
      </Label>

      {/* one strip, three section titles */}
      <rect
        x={CONTENT.left}
        y={PANEL_TOP}
        width={CONTENT.right - CONTENT.left}
        height={HEADER_HEIGHT}
        rx={10}
        fill={palette.surfaceAlt}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      <text
        x={CONTENT.left + 26}
        y={PANEL_TOP + 27}
        fontSize={15}
        fontWeight={650}
        fill={palette.queue}
      >
        {'accept queue'}
      </text>
      <text
        x={regionX + 28}
        y={PANEL_TOP + 27}
        fontSize={15}
        fontWeight={650}
        fill={palette.compute}
      >
        {'your service - 16 workers'}
      </text>
      <text x={readoutX + 26} y={PANEL_TOP + 27} fontSize={15} fontWeight={650} fill={palette.data}>
        {'the slow dependency'}
      </text>

      {WAITING.map((label, i) => (
        <Chip
          key={label}
          x={CONTENT.left + 118}
          y={queueTop + i * 62 + 25}
          width={180}
          height={50}
          label={label}
          color={palette.queue}
          opacity={queued}
        />
      ))}
      <Label x={CONTENT.left + 118} y={470} size={14} color={palette.textMuted} opacity={queued}>
        {'waiting for a free worker'}
      </Label>

      <Region
        x={regionX}
        y={160}
        width={regionW}
        height={PANEL_BOTTOM - 160}
        color={palette.compute}
        solid
      />

      {Array.from({ length: WORKER_ROWS }, (_, r) =>
        Array.from({ length: WORKER_COLS }, (_, c) => {
          const i = r * WORKER_COLS + c;
          const x = gridLeft + c * (chipW + chipGap) + chipW / 2;
          const y = rowTop + r * 66 + 27;
          const t = progress(frame, sec(parkAt(i)), 10, easeOut);
          /* One chip, not two cross-faded ones: a stacked pair renders both
             words legibly on top of each other for a third of a second. The box
             blends across the hue and the word swaps once, at the halfway mark. */
          return (
            <Chip
              key={`${r}-${c}`}
              x={x}
              y={y}
              width={chipW}
              height={54}
              label={t > 0.5 ? 'waiting' : 'free'}
              color={mix(palette.compute, palette.warn, t)}
            />
          );
        }),
      )}

      <text
        x={regionX + regionW / 2}
        y={478}
        textAnchor="middle"
        fontSize={15}
        fontWeight={700}
        fill={parked === 16 ? palette.warn : palette.textMuted}
        style={{ fontFamily: MONO_STACK }}
      >
        {`${parked} in flight - ${16 - parked} free`}
      </text>

      <Arrow
        from={{ x: regionX + regionW + 4, y: 216 }}
        to={{ x: 824, y: 216 }}
        color={palette.warn}
        width={2.4}
        progress={interpolate(frame, [sec(0.6), sec(1.6)], [0, 1], {})}
      />

      <Database x={900} y={216} width={136} height={104} label="database" status="warn" />

      {/* Label left, figure right-anchored on a shared x. SVG collapses runs of
          spaces, so padding a mono string does not line the numerals up. */}
      <text
        x={996}
        y={198}
        fontSize={16}
        fontWeight={700}
        fill={palette.warn}
        style={{ fontFamily: MONO_STACK }}
      >
        {'query time'}
      </text>
      <text
        x={FIGURE_RIGHT}
        y={198}
        textAnchor="end"
        fontSize={16}
        fontWeight={700}
        fill={palette.warn}
        style={{ fontFamily: MONO_STACK }}
      >
        {'2,000 ms'}
      </text>
      <text
        x={996}
        y={228}
        fontSize={16}
        fill={palette.textMuted}
        style={{ fontFamily: MONO_STACK }}
      >
        {'last week'}
      </text>
      <text
        x={FIGURE_RIGHT}
        y={228}
        textAnchor="end"
        fontSize={16}
        fill={palette.textMuted}
        style={{ fontFamily: MONO_STACK }}
      >
        {'5 ms'}
      </text>
      <text x={996} y={258} fontSize={14} fill={parked > 0 ? palette.warn : palette.textMuted}>
        {`${parked} calls blocked right now`}
      </text>

      <rect
        x={readoutX}
        y={336}
        width={CONTENT.right - readoutX}
        height={PANEL_BOTTOM - 336}
        rx={12}
        fill="none"
        stroke={palette.border}
        strokeWidth={1.4}
      />
      <text x={readoutX + 20} y={366} fontSize={15} fontWeight={650} fill={palette.text}>
        {'The ceiling, in requests a second'}
      </text>
      {[
        { label: 'workers', value: '16', tone: 'textMuted' as const },
        { label: 'at 2,000 ms a query', value: '8 a second', tone: 'danger' as const },
        { label: 'at 5 ms a query', value: '3,200 a second', tone: 'ok' as const },
      ].map((row, i) => (
        <g key={row.label} opacity={i === 0 ? 1 : ceiling}>
          <text x={readoutX + 20} y={404 + i * 36} fontSize={15} fill={palette.textMuted}>
            {row.label}
          </text>
          <text
            x={CONTENT.right - 20}
            y={404 + i * 36}
            textAnchor="end"
            fontSize={17}
            fontWeight={700}
            fill={palette[row.tone]}
            style={{ fontFamily: MONO_STACK }}
          >
            {row.value}
          </text>
        </g>
      ))}

      <Band copy={copy} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 6 */
function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const { opacity, dy } = riseIn(frame, 2, 20, 18);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <g opacity={opacity} transform={`translate(0 ${dy})`}>
        <Label x={CONTENT.centreX} y={224} size={FONT.heading} color={palette.accent}>
          {'What every worker count really is'}
        </Label>
        <Caption
          x={CONTENT.centreX}
          y={292}
          lines={['A ceiling on work in flight -', 'and behind every ceiling, a queue.']}
          size={38}
          color={palette.text}
          lineHeight={1.4}
        />
        <rect
          x={CONTENT.centreX - 38}
          y={396}
          width={76}
          height={3}
          rx={2}
          fill={palette.accent}
          opacity={fadeIn(frame, 16, 14)}
        />
        <Label x={CONTENT.centreX} y={450} size={18} color={palette.textMuted}>
          {'worker count - connection pool size - database max connections'}
        </Label>
      </g>
    </Stage>
  );
}

export default function ProcessesAndThreads() {
  return (
    <LessonVideo title={title} eyebrow="How Software Runs" cues={cues}>
      <Scene from={2.4} durationInSeconds={11.1} name="the-puzzle">
        <PuzzleScene />
      </Scene>

      <Scene from={13.5} durationInSeconds={18.5} name="processes-and-threads">
        <ProcessScene />
      </Scene>

      <Scene from={32} durationInSeconds={19.5} name="the-lost-increment">
        <RaceScene />
      </Scene>

      <Scene from={51.5} durationInSeconds={18} name="concurrency-vs-parallelism">
        <ConcurrencyScene />
      </Scene>

      <Scene from={69.5} durationInSeconds={19} name="blocked">
        <BlockedScene />
      </Scene>

      <Scene from={88.5} durationInSeconds={7.7} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
