import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  Client,
  Database,
  FONT,
  Label,
  MONO_STACK,
  Region,
  Server,
  Stage,
  easeInOut,
  fadeIn,
  heldEmphasis,
  interpolate,
  progress,
  pulse,
  riseIn,
  typewriter,
  usePalette,
  withAlpha,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CONTENT, FPS, HEIGHT, WIDTH } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'What a Database Does';
export const durationInFrames = narrationDuration(cues);
export { cues };

const sec = (seconds: number) => Math.round(seconds * FPS);

/**
 * Emphasis keyed to a scene-local cue in seconds, held from the scene's first
 * frame. Every scene here draws its whole picture at frame 0 and lets the cue
 * move the eye — see the "Composing a scene" rules in CLAUDE.md.
 */
const beat = (frame: number, at: number, rest = 0.45, duration = 16) =>
  heldEmphasis(frame, at * FPS, rest, duration);

/** Index of the last beat reached, for a readout that changes with the narration. */
const beatIndex = (seconds: number, beats: readonly number[]): number =>
  beats.reduce<number>((best, at, i) => (seconds >= at ? i : best), 0);

/** A focus ring's strength: on only while its beat is the current one. */
const ring = (frame: number, at: number, on: boolean) =>
  on ? progress(frame, at * FPS, 14, easeInOut) : 0;

/** SVG does not wrap, so long notes are split on word boundaries. */
function splitAt(text: string, max: number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(' ')) {
    if ((line + ' ' + word).trim().length > max) {
      lines.push(line.trim());
      line = word;
    } else {
      line = `${line} ${word}`;
    }
  }
  if (line.trim()) lines.push(line.trim());
  return lines;
}

/* ---------------------------------------------------------------- the shell
 * One vertical rhythm for all five diagram scenes: a heading on CONTENT.top,
 * a content block that runs to MAIN_BOTTOM, and a full-width band that holds
 * the figure and the condition for the beat being spoken. The band is what
 * keeps the bottom fifth of the frame carrying meaning rather than margin.
 */
const HEADING_Y = CONTENT.top + 18;
const MAIN_TOP = 104;
const MAIN_BOTTOM = 470;
const BAND_TOP = 508;
const BAND_HEIGHT = 78;
const FULL_WIDTH = CONTENT.right - CONTENT.left;

function Heading({ children }: { children: string }) {
  const palette = usePalette();
  return (
    <Label x={CONTENT.centreX} y={HEADING_Y} size={FONT.heading} color={palette.textMuted}>
      {children}
    </Label>
  );
}

interface BandCopy {
  readout: string;
  note: readonly string[];
  tone: 'accent' | 'ok' | 'warn' | 'danger';
}

function Band({ readout, note, tone }: BandCopy) {
  const palette = usePalette();
  const colour =
    tone === 'danger'
      ? palette.danger
      : tone === 'warn'
        ? palette.warn
        : tone === 'ok'
          ? palette.ok
          : palette.accent;
  return (
    <g>
      <rect
        x={CONTENT.left}
        y={BAND_TOP}
        width={FULL_WIDTH}
        height={BAND_HEIGHT}
        rx={10}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      {/* 26 characters at this size is the ceiling before the note's column. */}
      <text
        x={CONTENT.left + 22}
        y={BAND_TOP + BAND_HEIGHT / 2 + 7}
        fontSize={21}
        fontWeight={700}
        fill={colour}
        style={{ fontFamily: MONO_STACK }}
      >
        {readout}
      </text>
      <Caption
        x={CONTENT.right - 22}
        y={BAND_TOP + 28}
        lines={[...note]}
        size={16}
        anchor="end"
        color={palette.text}
        lineHeight={1.5}
      />
    </g>
  );
}

/** A content panel. Filled, so the area it claims is never dark. */
function Panel({
  x,
  y,
  width,
  height,
  tone,
  strong = false,
}: {
  x: number;
  y: number;
  width: number;
  height: number;
  tone?: string;
  strong?: boolean;
}) {
  const palette = usePalette();
  return (
    <rect
      x={x}
      y={y}
      width={width}
      height={height}
      rx={12}
      fill={palette.surface}
      stroke={tone ?? palette.border}
      strokeWidth={strong ? 2 : 1.4}
    />
  );
}

/* ------------------------------------------------------------------ scene 1
 * Two requests, one file, one order that quietly stops existing. The three
 * actors and the whole five-step interleave are on screen from frame 0; the
 * cue walks the emphasis down the steps instead of adding them one at a time.
 */
const SLOT_Y = [150, 182, 214, 246] as const;
const SLOT_H = 26;

interface SlotRow {
  text: string | null;
  tone?: string;
  opacity?: number;
}

/** Four record slots. An empty slot is a dashed outline the reveal fills in. */
function Slots({ x, width, rows }: { x: number; width: number; rows: readonly SlotRow[] }) {
  const palette = usePalette();
  return (
    <g>
      {rows.map((row, i) => {
        const y = SLOT_Y[i] as number;
        /*
         * The filled row crosses with the dashed placeholder rather than
         * replacing it outright. The three rows fade in staggered, so hiding
         * the placeholder the instant a row had text left a hole in the stack
         * for the ten frames the fill was still at nothing.
         */
        const filled = row.text ? (row.opacity ?? 1) : 0;
        return (
          <g key={`${x}-${i}`}>
            {filled < 1 ? (
              <rect
                x={x}
                y={y}
                width={width}
                height={SLOT_H}
                rx={5}
                fill="none"
                stroke={palette.border}
                strokeWidth={1.2}
                strokeDasharray="6 5"
                opacity={0.75 * (1 - filled)}
              />
            ) : null}
            {row.text ? (
              <g opacity={filled}>
                <rect
                  x={x}
                  y={y}
                  width={width}
                  height={SLOT_H}
                  rx={5}
                  fill={palette.surfaceAlt}
                  stroke={palette.border}
                  strokeWidth={1.2}
                />
                {/* 10 characters at 15px is the ceiling inside the 184px copies. */}
                <text
                  x={x + 14}
                  y={y + 18}
                  fontSize={15}
                  fontWeight={600}
                  fill={row.tone ?? palette.text}
                  style={{ fontFamily: MONO_STACK }}
                >
                  {row.text}
                </text>
              </g>
            ) : null}
          </g>
        );
      })}
    </g>
  );
}

const LOST_STEPS = [
  { key: 'a-read', at: 1.2, a: 'reads 41, 42, 43', file: '41, 42, 43', b: '' },
  { key: 'b-read', at: 5.4, a: '', file: '41, 42, 43', b: 'reads 41, 42, 43' },
  {
    key: 'append',
    at: 6.8,
    a: 'appends order A to its copy',
    file: '41, 42, 43',
    b: 'appends order B to its copy',
  },
  { key: 'a-write', at: 8.0, a: 'writes 41, 42, 43, A', file: '41, 42, 43, A', b: '' },
  { key: 'b-write', at: 9.4, a: '', file: '41, 42, 43, B', b: 'writes 41, 42, 43, B' },
] as const;

const LOST_BEATS = [0, 5.4, 10.6] as const;

const LOST_BAND: readonly BandCopy[] = [
  {
    readout: 'one writer: it works',
    note: [
      'Read the whole file, append one order, write the whole',
      'file back. For one user this is genuinely the right answer.',
    ],
    tone: 'ok',
  },
  {
    readout: 'two writers, one file',
    note: [
      'Both read the same three orders. Neither copy has any',
      'way of knowing the other request exists.',
    ],
    tone: 'warn',
  },
  {
    readout: 'order A: gone',
    note: [
      'No error was raised. The file is still valid JSON. Nothing',
      'in it records that order A ever arrived.',
    ],
    tone: 'danger',
  },
];

const TABLE_TOP = 342;
const ROW_PITCH = 30;
const COL_A = 84;
const COL_FILE = 480;
const COL_B = 864;

function LostWriteScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const aRead = seconds >= 1.2;
  const bRead = seconds >= 5.4;
  const appended = seconds >= 6.8;
  const aWrote = seconds >= 8.0;
  const bWrote = seconds >= 9.4;
  const lost = seconds >= 10.6;

  const index = beatIndex(seconds, LOST_BEATS);
  const band = LOST_BAND[index] as BandCopy;
  const step = LOST_STEPS.reduce<number>((best, s, i) => (seconds >= s.at ? i : best), -1);

  const copy = (
    read: boolean,
    readAt: number,
    appendedText: string,
    appendTone: string,
  ): SlotRow[] => [
    { text: read ? 'order 41' : null, opacity: fadeIn(frame, sec(readAt), 10) },
    { text: read ? 'order 42' : null, opacity: fadeIn(frame, sec(readAt) + 3, 10) },
    { text: read ? 'order 43' : null, opacity: fadeIn(frame, sec(readAt) + 6, 10) },
    {
      text: appended ? appendedText : null,
      tone: appendTone,
      opacity: fadeIn(frame, sec(6.8), 10),
    },
  ];

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Heading>{'Read the file, append, write it back'}</Heading>

      {/* ---- the three actors, all drawn at frame 0 ---- */}
      <Panel x={CONTENT.left} y={MAIN_TOP} width={372} height={196} tone={palette.client} />
      <Label x={236} y={124} size={13} anchor="start" color={palette.textMuted}>
        {'its copy, in memory'}
      </Label>
      <Client x={152} y={196} width={118} height={72} label="request A" />
      <Slots
        x={236}
        width={184}
        rows={copy(aRead, 1.2, 'order A', lost ? palette.danger : palette.ok)}
      />
      <Label
        x={236}
        y={288}
        size={13}
        anchor="start"
        color={palette.danger}
        opacity={beat(frame, 10.6, 0)}
      >
        {'it only ever existed here'}
      </Label>

      <Panel x={460} y={MAIN_TOP} width={360} height={196} tone={palette.data} strong />
      <text
        x={COL_FILE}
        y={128}
        fontSize={17}
        fontWeight={700}
        fill={palette.data}
        style={{ fontFamily: MONO_STACK }}
      >
        {'orders.json'}
      </text>
      <Label x={800} y={124} size={13} anchor="end" color={palette.textMuted}>
        {'on disk'}
      </Label>
      <line x1={480} y1={138} x2={800} y2={138} stroke={palette.border} strokeWidth={1} />
      <Slots
        x={480}
        width={320}
        rows={[
          { text: 'order 41' },
          { text: 'order 42' },
          { text: 'order 43' },
          {
            text: bWrote ? 'order B' : aWrote ? 'order A' : null,
            tone: bWrote ? palette.client : palette.ok,
            opacity: 1,
          },
        ]}
      />
      <rect
        x={476}
        y={(SLOT_Y[3] as number) - 4}
        width={328}
        height={SLOT_H + 8}
        rx={8}
        fill="none"
        stroke={palette.danger}
        strokeWidth={2}
        opacity={ring(frame, 10.6, lost) * (0.65 + 0.35 * pulse(frame, 36))}
      />
      <Label x={640} y={288} size={13} color={palette.danger} opacity={beat(frame, 10.6, 0)}>
        {'one slot, written twice, with no record of the first'}
      </Label>

      <Panel x={844} y={MAIN_TOP} width={372} height={196} tone={palette.client} />
      <Label x={860} y={124} size={13} anchor="start" color={palette.textMuted}>
        {'its copy, in memory'}
      </Label>
      <Client x={1128} y={196} width={118} height={72} label="request B" />
      <Slots x={860} width={184} rows={copy(bRead, 5.4, 'order B', palette.client)} />

      {/* ---- the interleave, complete from frame 0 ---- */}
      <Label x={COL_A} y={326} size={13} anchor="start" color={palette.textMuted}>
        {'request A'}
      </Label>
      <Label x={COL_FILE} y={326} size={13} anchor="start" color={palette.textMuted}>
        {'orders.json on disk'}
      </Label>
      <Label x={COL_B} y={326} size={13} anchor="start" color={palette.textMuted}>
        {'request B'}
      </Label>

      {LOST_STEPS.map((row, i) => {
        const y = TABLE_TOP + i * ROW_PITCH;
        const active = step === i;
        const reached = step >= i;
        const strength = beat(frame, row.at, 0.34);
        return (
          <g key={row.key}>
            <rect
              x={CONTENT.left}
              y={y}
              width={FULL_WIDTH}
              height={28}
              rx={6}
              fill={active ? palette.surfaceAlt : palette.surface}
              stroke={palette.border}
              strokeWidth={1}
            />
            <rect
              x={CONTENT.left}
              y={y}
              width={5}
              height={28}
              fill={reached && i === 4 ? palette.danger : palette.accent}
              opacity={active ? 1 : 0.3}
            />
            <Label
              x={COL_A}
              y={y + 15}
              size={15}
              anchor="start"
              color={palette.text}
              opacity={strength}
            >
              {row.a}
            </Label>
            <text
              x={COL_FILE}
              y={y + 20}
              fontSize={16}
              fill={reached && i === 4 ? palette.danger : palette.textMuted}
              opacity={strength}
              style={{ fontFamily: MONO_STACK }}
            >
              {row.file}
            </text>
            <Label
              x={COL_B}
              y={y + 15}
              size={15}
              anchor="start"
              color={palette.text}
              opacity={strength}
            >
              {row.b}
            </Label>
          </g>
        );
      })}

      <Band {...band} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2
 * The save that stopped halfway. Both files, the verdicts and the byte meter
 * are all on screen from frame 0; what changes is how far the write got.
 */
const INTENDED = [
  '{"id": 41, "sku": "A-1"},',
  '{"id": 42, "sku": "A-7"},',
  '{"id": 43, "sku": "B-2"},',
  '{"id": 44, "sku": "C-9"},',
] as const;

const TORN_LINE_Y = [200, 236, 272, 308] as const;

const TORN_VERDICTS = [
  {
    key: 'old',
    title: 'Not the old file',
    note: 'The records it already replaced are gone.',
    at: 5.5,
  },
  {
    key: 'new',
    title: 'Not the new file',
    note: 'Order 44 stops in the middle of a key.',
    at: 6.5,
  },
  { key: 'half', title: 'Half a file', note: 'Not valid JSON. Nothing will parse it.', at: 7.5 },
] as const;

const TORN_BEATS = [0, 2.5, 5.5] as const;

const TORN_BAND: readonly BandCopy[] = [
  {
    readout: 'saving is not one instant',
    note: [
      'A large save is millions of small writes. The process can',
      'stop between any two of them.',
    ],
    tone: 'accent',
  },
  {
    readout: 'killed mid-write',
    note: [
      'Not a disk failure. An eviction, an out-of-memory kill or a',
      'power cut are all the same to the file.',
    ],
    tone: 'warn',
  },
  {
    readout: 'half a file',
    note: [
      'Neither version survived. What is on disk is a file that no',
      'program ever meant to write.',
    ],
    tone: 'danger',
  },
];

function TornWriteScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const killed = seconds >= 2.5;
  const written = killed ? 0.58 : interpolate(frame, [sec(0.6), sec(2.5)], [0.04, 0.58]);
  const partial = killed
    ? '{"id": 44, "sk'
    : typewriter(frame, sec(0.6), 0.3, '{"id": 44, "sku": "C-9"},');

  const index = beatIndex(seconds, TORN_BEATS);
  const band = TORN_BAND[index] as BandCopy;
  const meterTone = killed ? palette.danger : palette.accent;

  const line = (text: string, y: number, tone: string, weight = 400) => (
    <text
      key={`${y}-${text}`}
      x={0}
      y={y}
      fontSize={17}
      fontWeight={weight}
      fill={tone}
      style={{ fontFamily: MONO_STACK }}
    >
      {text}
    </text>
  );

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Heading>{'Saving is not one instant'}</Heading>

      {/* ---- what the save meant to write ---- */}
      <Panel x={CONTENT.left} y={MAIN_TOP} width={416} height={348} />
      <Label x={84} y={134} size={17} weight={700} anchor="start" color={palette.text}>
        {'What the save was writing'}
      </Label>
      <Label x={84} y={158} size={13} anchor="start" color={palette.textMuted} mono>
        {'orders.json, every byte of it'}
      </Label>
      <line x1={84} y1={172} x2={460} y2={172} stroke={palette.border} strokeWidth={1} />
      <g transform="translate(84 0)">
        {INTENDED.map((text, i) => line(text, TORN_LINE_Y[i] as number, palette.textMuted))}
        {line('... and the rest of the file', 344, withAlpha(palette.textMuted, 0.8))}
      </g>
      <Caption
        x={84}
        y={400}
        lines={splitAt('A save rewrites the whole file. There is no smaller unit.', 38)}
        size={15}
        anchor="start"
        color={palette.textMuted}
        lineHeight={1.5}
      />

      {/* ---- what is actually there ---- */}
      <Panel
        x={504}
        y={MAIN_TOP}
        width={416}
        height={348}
        tone={killed ? palette.danger : palette.data}
        strong
      />
      <Label x={524} y={134} size={17} weight={700} anchor="start" color={palette.text}>
        {'What is on disk now'}
      </Label>
      <Label x={524} y={158} size={13} anchor="start" color={palette.textMuted} mono>
        {'orders.json'}
      </Label>
      <Label
        x={900}
        y={158}
        size={13}
        anchor="end"
        color={killed ? palette.danger : palette.accent}
        mono
      >
        {killed ? 'truncated' : 'writing...'}
      </Label>
      <line x1={524} y1={172} x2={900} y2={172} stroke={palette.border} strokeWidth={1} />
      <g transform="translate(524 0)">
        {INTENDED.slice(0, 3).map((text, i) =>
          line(text, TORN_LINE_Y[i] as number, palette.textMuted),
        )}
        {line(partial, TORN_LINE_Y[3] as number, killed ? palette.danger : palette.text, 700)}
        {killed ? line('<- unparseable from here', 344, palette.danger, 700) : null}
      </g>
      <Caption
        x={524}
        y={400}
        lines={splitAt(
          killed
            ? 'Three records, then a key that stops mid-word.'
            : 'As far as the save has got, and no further.',
          38,
        )}
        size={15}
        anchor="start"
        color={killed ? palette.danger : palette.textMuted}
        lineHeight={1.5}
      />

      {/* ---- the verdicts, held from frame 0 ---- */}
      <Panel x={944} y={MAIN_TOP} width={272} height={348} />
      <Label x={964} y={134} size={15} weight={650} anchor="start" color={palette.text}>
        {'What you are left with'}
      </Label>
      <line x1={964} y1={150} x2={1196} y2={150} stroke={palette.border} strokeWidth={1} />
      {TORN_VERDICTS.map((verdict, i) => {
        const y = 184 + i * 82;
        const strength = beat(frame, verdict.at, 0.4);
        return (
          <g key={verdict.key} opacity={strength}>
            <Label
              x={964}
              y={y}
              size={18}
              weight={700}
              anchor="start"
              color={i === 2 ? palette.danger : palette.text}
            >
              {verdict.title}
            </Label>
            <Caption
              x={964}
              y={y + 24}
              lines={splitAt(verdict.note, 28)}
              size={13}
              anchor="start"
              color={palette.textMuted}
              lineHeight={1.5}
            />
          </g>
        );
      })}
      <Caption
        x={964}
        y={422}
        lines={splitAt('And the backup is from last night.', 28)}
        size={14}
        anchor="start"
        color={palette.warn}
        lineHeight={1.5}
      />

      {/* ---- the byte meter ---- */}
      <rect
        x={CONTENT.left}
        y={MAIN_BOTTOM - 6}
        width={FULL_WIDTH}
        height={30}
        rx={8}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      <rect
        x={CONTENT.left + 3}
        y={MAIN_BOTTOM - 3}
        width={Math.max(6, (FULL_WIDTH - 6) * written)}
        height={24}
        rx={6}
        fill={withAlpha(meterTone, killed ? 0.85 : 0.6)}
      />
      <Label
        x={CONTENT.right - 16}
        y={MAIN_BOTTOM + 9}
        size={15}
        anchor="end"
        color={killed ? palette.danger : palette.textMuted}
        weight={killed ? 700 : 500}
      >
        {/* No percentage: the listing beside this shows the write stopping
            inside record 44 of a file that goes on, which fixes no fraction. */}
        {killed ? 'process killed part-way through' : 'writing the file...'}
      </Label>

      <Band {...band} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3
 * Reading everything, beside not having to. Both halves are drawn at frame 0;
 * the right one is held at reduced emphasis until the narration reaches it.
 */
const SCAN_ROWS = [
  { id: '... 318,440 rows before', sku: '', filler: true },
  { id: 'order 318,441', sku: 'SKU-13-8800', filler: false },
  { id: 'order 318,442', sku: 'SKU-02-4417', filler: false },
  { id: 'order 318,443', sku: 'SKU-91-0042', filler: false },
  { id: 'order 318,444', sku: 'SKU-45-6003', filler: false },
  { id: 'order 318,445', sku: 'SKU-08-2291', filler: false },
  { id: '... 681,555 rows after', sku: '', filler: true },
] as const;

const TARGET_ROW = 3;
const INDEX_KEYS = [
  { sku: 'SKU-02-4417', row: '318,442' },
  { sku: 'SKU-08-2291', row: '318,445' },
  { sku: 'SKU-13-8800', row: '318,441' },
  { sku: 'SKU-45-6003', row: '318,444' },
  { sku: 'SKU-91-0042', row: '318,443' },
] as const;

const PANEL_TOP = 156;
const PANEL_H = 314;
const ROWS_TOP = 236;
const ROWS_PITCH = 24;
const SCAN_BEATS = [0, 5.5, 11.0, 17.0] as const;

const SCAN_BAND: readonly BandCopy[] = [
  {
    readout: '900 MB, one order',
    note: [
      'One customer asks about one order. The file holds a',
      'million of them and no way to find this one.',
    ],
    tone: 'accent',
  },
  {
    readout: 'full table scan',
    note: [
      'Every record is read and compared. The cost grows in a',
      'straight line with the number of rows you hold.',
    ],
    tone: 'danger',
  },
  {
    readout: 'one lookup, one row',
    note: [
      'A second structure, sorted by sku, records where each row',
      'is. Finding a key no longer means reading them all.',
    ],
    tone: 'ok',
  },
  {
    readout: 'the bet you are making',
    note: [
      'Every insert, update and delete has to change the index',
      'too. A table with fifteen indexes is slow to write.',
    ],
    tone: 'warn',
  },
];

function ScanScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const sweep = interpolate(frame, [sec(5.5), sec(10.5)], [0, SCAN_ROWS.length]);
  const scanning = seconds >= 5.5;
  const indexed = beat(frame, 11.0, 0.42);
  const lookup = interpolate(frame, [sec(12.0), sec(13.2)], [0, 1]);
  const index = beatIndex(seconds, SCAN_BEATS);
  const band = SCAN_BAND[index] as BandCopy;

  const rowsX = (panelX: number) => panelX + 212;
  const rowsW = 336;
  const rowY = (i: number) => ROWS_TOP + i * ROWS_PITCH;

  const rowBlock = (panelX: number, scanned: boolean) => (
    <g>
      {SCAN_ROWS.map((row, i) => {
        const read = scanned && sweep > i;
        const isTarget = i === TARGET_ROW;
        /*
         * Nothing is known about a row in the scanning half until the sweep
         * reaches it. Marking the target from frame 0 handed the viewer the
         * answer the half is meant to be unable to find.
         */
        const found = isTarget && (!scanned || read);
        const fill = found
          ? withAlpha(palette.ok, 0.45)
          : read
            ? withAlpha(palette.danger, 0.32)
            : palette.surfaceAlt;
        return (
          <g key={`${panelX}-${row.id}`}>
            <rect
              x={rowsX(panelX)}
              y={rowY(i)}
              width={rowsW}
              height={20}
              rx={4}
              fill={row.filler ? (read ? withAlpha(palette.danger, 0.18) : 'none') : fill}
              stroke={palette.border}
              strokeWidth={1}
              strokeDasharray={row.filler ? '5 4' : undefined}
            />
            <text
              x={rowsX(panelX) + 12}
              y={rowY(i) + 14}
              fontSize={12}
              fill={row.filler ? palette.textMuted : palette.text}
              style={{ fontFamily: MONO_STACK }}
            >
              {row.id}
            </text>
            {row.sku ? (
              <text
                x={rowsX(panelX) + 180}
                y={rowY(i) + 14}
                fontSize={12}
                fontWeight={found ? 700 : 400}
                fill={found ? palette.ok : palette.textMuted}
                style={{ fontFamily: MONO_STACK }}
              >
                {row.sku}
              </text>
            ) : null}
          </g>
        );
      })}
    </g>
  );

  const gaugeFill = Math.min(1, Math.max(0, sweep / SCAN_ROWS.length));
  const scanned = Math.round(1_000_000 * gaugeFill);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Heading>{'Find one order in a million'}</Heading>

      {/* ---- the question both halves answer ---- */}
      <rect
        x={CONTENT.left}
        y={MAIN_TOP}
        width={FULL_WIDTH}
        height={40}
        rx={8}
        fill={palette.surfaceAlt}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      <text
        x={CONTENT.left + 20}
        y={MAIN_TOP + 26}
        fontSize={17}
        fill={palette.text}
        style={{ fontFamily: MONO_STACK }}
      >
        {"select * from orders where sku = 'SKU-91-0042'"}
      </text>
      <Label
        x={CONTENT.right - 20}
        y={MAIN_TOP + 20}
        size={14}
        anchor="end"
        color={palette.textMuted}
      >
        {'1,000,000 orders · 900 MB'}
      </Label>

      {/* ---- left: read everything ---- */}
      <Panel x={CONTENT.left} y={PANEL_TOP} width={564} height={PANEL_H} tone={palette.danger} />
      <Label x={84} y={186} size={19} weight={700} anchor="start" color={palette.danger}>
        {'No index'}
      </Label>
      <Label x={84} y={210} size={14} anchor="start" color={palette.textMuted}>
        {'read every record and compare it'}
      </Label>
      <line x1={84} y1={224} x2={612} y2={224} stroke={palette.border} strokeWidth={1} />

      <text
        x={174}
        y={256}
        fontSize={15}
        fontWeight={700}
        textAnchor="middle"
        fill={scanning ? palette.danger : palette.textMuted}
        style={{ fontFamily: MONO_STACK }}
      >
        {scanned.toLocaleString('en-US')}
      </text>
      <rect
        x={134}
        y={268}
        width={80}
        height={118}
        rx={6}
        fill={palette.surfaceAlt}
        stroke={palette.border}
        strokeWidth={1.2}
      />
      {/* Anchored to the bottom of the box: a block that grew down from the
          top read as a tank draining rather than a count filling up. */}
      <rect
        x={137}
        y={271 + 112 * (1 - gaugeFill)}
        width={74}
        height={112 * gaugeFill}
        rx={4}
        fill={withAlpha(palette.danger, 0.75)}
      />
      <Label x={174} y={400} size={12} color={palette.textMuted}>
        {scanning ? 'rows read so far' : 'rows read'}
      </Label>

      {rowBlock(CONTENT.left, true)}

      <rect
        x={80}
        y={414}
        width={532}
        height={40}
        rx={8}
        fill={palette.surfaceAlt}
        stroke={palette.border}
        strokeWidth={1}
      />
      <text
        x={96}
        y={432}
        fontSize={18}
        fontWeight={700}
        fill={palette.danger}
        style={{ fontFamily: MONO_STACK }}
      >
        {scanning ? `${scanned.toLocaleString('en-US')} rows read` : '1,000,000 rows to search'}
      </text>
      <Label x={96} y={446} size={13} anchor="start" color={palette.textMuted}>
        {'900 MB off the disk — seconds, not milliseconds'}
      </Label>

      {/* ---- right: go straight there ---- */}
      <g opacity={indexed}>
        <Panel x={652} y={PANEL_TOP} width={564} height={PANEL_H} tone={palette.ok} />
        <Label x={672} y={186} size={19} weight={700} anchor="start" color={palette.ok}>
          {'An index on sku'}
        </Label>
        <Label x={672} y={210} size={14} anchor="start" color={palette.textMuted}>
          {'one lookup, then read one row'}
        </Label>
        <line x1={672} y1={224} x2={1200} y2={224} stroke={palette.border} strokeWidth={1} />

        {/* The other side of the bet. 26 characters at 13px is the ceiling
            inside this 200px chip. */}
        <g opacity={beat(frame, 17.0, 0.3)}>
          <rect
            x={1000}
            y={176}
            width={200}
            height={32}
            rx={8}
            fill={palette.surface}
            stroke={palette.warn}
            strokeWidth={1.4}
          />
          <Label x={1100} y={192} size={13} color={palette.warn}>
            {'on write: + 1 index update'}
          </Label>
        </g>

        <rect
          x={668}
          y={236}
          width={156}
          height={168}
          rx={8}
          fill={palette.surfaceAlt}
          stroke={palette.accent}
          strokeWidth={1.4}
        />
        <Label x={746} y={254} size={12} color={palette.accent} mono>
          {'sku -> row'}
        </Label>
        {INDEX_KEYS.map((key, i) => {
          const y = 268 + i * 22;
          const isTarget = key.sku === 'SKU-91-0042';
          return (
            <g key={key.sku}>
              <rect
                x={676}
                y={y}
                width={140}
                height={19}
                rx={4}
                fill={isTarget ? withAlpha(palette.ok, 0.4) : 'none'}
              />
              <text
                x={682}
                y={y + 14}
                fontSize={11}
                fontWeight={isTarget ? 700 : 400}
                fill={isTarget ? palette.ok : palette.textMuted}
                style={{ fontFamily: MONO_STACK }}
              >
                {`${key.sku}  ${key.row}`}
              </text>
            </g>
          );
        })}
        <Label x={746} y={392} size={12} color={palette.textMuted}>
          {'sorted, so it is searchable'}
        </Label>

        {rowBlock(652, false)}

        <Arrow
          from={{ x: 820, y: 365 }}
          to={{ x: 860, y: rowY(TARGET_ROW) + 10 }}
          via={[{ x: 842, y: 365 }]}
          progress={lookup}
          color={palette.ok}
          width={2.2}
        />

        <rect
          x={668}
          y={414}
          width={532}
          height={40}
          rx={8}
          fill={palette.surfaceAlt}
          stroke={palette.border}
          strokeWidth={1}
        />
        <text
          x={684}
          y={432}
          fontSize={18}
          fontWeight={700}
          fill={palette.ok}
          style={{ fontFamily: MONO_STACK }}
        >
          {'1 row read'}
        </text>
        <Label x={684} y={446} size={13} anchor="start" color={palette.textMuted}>
          {'a few kilobytes — milliseconds, and flat as the table grows'}
        </Label>
      </g>

      <Band {...band} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4
 * What "the write succeeded" is a claim about. The four promises, both write
 * paths and the two costs are drawn at frame 0; the cue moves between them.
 */
const PROMISES = [
  { key: 'durable', title: 'Survives a crash', note: 'durability' },
  { key: 'concurrent', title: 'Writers do not collide', note: 'concurrency' },
  { key: 'lookup', title: 'Lookups without a scan', note: 'indexes' },
  { key: 'atomic', title: 'All of it, or none', note: 'transactions' },
] as const;

const DURABLE_BEATS = [0, 5.5, 12.0, 18.0] as const;

const DURABLE_BAND: readonly BandCopy[] = [
  {
    readout: 'four promises',
    note: [
      'A database is a program that owns these files outright,',
      'and will not let anything else touch them.',
    ],
    tone: 'accent',
  },
  {
    readout: 'ok, but ok where?',
    note: [
      'write() copies the bytes into memory and returns. The',
      'device has not been asked for anything yet.',
    ],
    tone: 'warn',
  },
  {
    readout: 'fsync: the real cost',
    note: [
      'It returns only once the hardware says the bytes are there.',
      'That wait is what durability is made of.',
    ],
    tone: 'warn',
  },
  {
    readout: 'sync the log, not the data',
    note: [
      'One small sequential append is synced; the data files are',
      'brought up to date afterwards, at leisure.',
    ],
    tone: 'ok',
  },
];

function DurabilityScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const index = beatIndex(seconds, DURABLE_BEATS);
  const band = DURABLE_BAND[index] as BandCopy;
  const buffered = beat(frame, 5.5, 0.55);
  const durable = beat(frame, 12.0, 0.55);
  const logged = beat(frame, 18.0, 0.6);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Heading>{'What "the write succeeded" is a claim about'}</Heading>

      {/* ---- the complete set, with the focus on the one being explained ---- */}
      {PROMISES.map((promise, i) => {
        const x = CONTENT.left + i * 292;
        const focus = i === 0 ? 1 : 1 - 0.4 * progress(frame, sec(5.5), 20, easeInOut);
        return (
          <g key={promise.key} opacity={focus}>
            <rect
              x={x}
              y={MAIN_TOP}
              width={276}
              height={50}
              rx={10}
              fill={palette.surface}
              stroke={i === 0 ? palette.data : palette.border}
              strokeWidth={i === 0 ? 2 : 1.4}
            />
            {/* 24 characters at 15px is the ceiling across a 276px chip. */}
            <Label x={x + 138} y={MAIN_TOP + 19} size={15} weight={650} color={palette.text}>
              {promise.title}
            </Label>
            <Label x={x + 138} y={MAIN_TOP + 38} size={12} color={palette.textMuted}>
              {promise.note}
            </Label>
          </g>
        );
      })}

      {/* ---- the process that owns the files ---- */}
      <Server x={144} y={318} width={160} height={200} label="database process" />

      {/* ---- the fast path ---- */}
      <g opacity={buffered}>
        <rect
          x={352}
          y={196}
          width={260}
          height={100}
          rx={12}
          fill={withAlpha(palette.cache, 0.12)}
          stroke={palette.cache}
          strokeWidth={2}
        />
        <Label x={482} y={222} size={14} color={palette.cache}>
          {'page cache, in memory'}
        </Label>
        <Label x={482} y={250} size={19} weight={650} color={palette.text}>
          {'fast, not yet safe'}
        </Label>
        <Label x={482} y={276} size={13} color={palette.textMuted}>
          {'the device has not been asked'}
        </Label>
        <Arrow
          from={{ x: 228, y: 240 }}
          to={{ x: 346, y: 240 }}
          progress={1}
          color={palette.client}
          width={2.2}
          label="write()"
        />
        <Arrow
          from={{ x: 346, y: 272 }}
          to={{ x: 228, y: 272 }}
          progress={1}
          color={palette.ok}
          width={2.2}
          label="ok, immediately"
        />
        <Arrow
          from={{ x: 618, y: 246 }}
          to={{ x: 734, y: 246 }}
          progress={1}
          color={palette.textMuted}
          width={1.8}
          dashed
          label="eventually"
        />
      </g>

      {/* ---- the durable path ---- */}
      <g opacity={durable}>
        <rect
          x={352}
          y={344}
          width={260}
          height={100}
          rx={12}
          fill={withAlpha(palette.data, 0.14)}
          stroke={palette.data}
          strokeWidth={2}
          opacity={logged}
        />
        <Label x={482} y={370} size={14} color={palette.data} opacity={logged}>
          {'write-ahead log'}
        </Label>
        <Label x={482} y={398} size={19} weight={650} color={palette.text} opacity={logged}>
          {'one small append'}
        </Label>
        <Label x={482} y={424} size={13} color={palette.textMuted} opacity={logged}>
          {'sequential, and synced on its own'}
        </Label>
        <Arrow
          from={{ x: 228, y: 394 }}
          to={{ x: 346, y: 394 }}
          progress={1}
          color={palette.client}
          width={2.2}
          label="append"
        />
        <Arrow
          from={{ x: 618, y: 394 }}
          to={{ x: 734, y: 394 }}
          progress={1}
          color={palette.data}
          width={3}
          label="fsync()"
        />
      </g>

      <Database
        x={810}
        y={318}
        width={140}
        height={176}
        label="disk"
        sublabel="survives power loss"
      />

      {/* ---- the two costs, side by side ---- */}
      <Panel x={904} y={168} width={312} height={302} />
      <Label x={924} y={198} size={15} weight={650} anchor="start" color={palette.text}>
        {'Two different kinds of ok'}
      </Label>
      <line x1={924} y1={214} x2={1196} y2={214} stroke={palette.border} strokeWidth={1} />

      <g opacity={buffered}>
        <Label x={924} y={246} size={15} anchor="start" color={palette.cache}>
          {'ok from the page cache'}
        </Label>
        <text
          x={924}
          y={288}
          fontSize={26}
          fontWeight={700}
          fill={palette.text}
          style={{ fontFamily: MONO_STACK }}
        >
          {'microseconds'}
        </text>
        <Caption
          x={924}
          y={314}
          lines={splitAt('A power cut here loses the write.', 30)}
          size={13}
          anchor="start"
          color={palette.textMuted}
          lineHeight={1.5}
        />
      </g>
      <line x1={924} y1={340} x2={1196} y2={340} stroke={palette.border} strokeWidth={1} />
      <g opacity={durable}>
        <Label x={924} y={372} size={15} anchor="start" color={palette.data}>
          {'ok after fsync'}
        </Label>
        <text
          x={924}
          y={414}
          fontSize={26}
          fontWeight={700}
          fill={palette.text}
          style={{ fontFamily: MONO_STACK }}
        >
          {'milliseconds'}
        </text>
        <Caption
          x={924}
          y={440}
          lines={splitAt('The bytes are on the device. That is the whole promise.', 30)}
          size={13}
          anchor="start"
          color={palette.textMuted}
          lineHeight={1.5}
        />
      </g>

      <Band {...band} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5
 * Two changes, and the three ways they can land. Both failing orders and the
 * transaction are drawn at frame 0, so the claim "neither order is safe" is
 * on screen while it is being made.
 */
const MONEY_PANELS = [
  {
    key: 'debit-first',
    title: 'Debit first',
    subtitle: 'then credit B',
    first: 'A',
    steps: ['1.  A = 75', '2.  B = 65'],
    total: 'total 115',
    verdict: '25 destroyed',
  },
  {
    key: 'credit-first',
    title: 'Credit first',
    subtitle: 'then debit A',
    first: 'B',
    steps: ['1.  B = 65', '2.  A = 75'],
    total: 'total 165',
    verdict: '25 created',
  },
] as const;

const MONEY_BEATS = [0, 6.0, 12.0] as const;

const MONEY_BAND: readonly BandCopy[] = [
  {
    readout: 'one transfer, two writes',
    note: [
      'Taking 25 out of A and putting 25 into B are two separate',
      'changes to two separate rows.',
    ],
    tone: 'accent',
  },
  {
    readout: 'neither order is safe',
    note: [
      'Debit first and a crash destroys 25. Credit first and a crash',
      'creates 25. Swapping them only swaps the bug.',
    ],
    tone: 'danger',
  },
  {
    readout: 'all of them, or none',
    note: [
      'The database applies both changes or neither of them, and',
      'no crash can leave you anywhere in between.',
    ],
    tone: 'ok',
  },
];

const MONEY_TOP = 104;
const MONEY_H = 366;
const CARD_TOP = 176;
const CARD_H = 106;

function TransactionScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const moved = seconds >= 2.5;
  const crashed = seconds >= 6.5;
  /*
   * The band turns over to "all of them, or none" on the beat at local 12.0.
   * Rolling back at 13.5 left the panel showing A 75 / B 65 and a crash chip —
   * the one in-between state on screen — under a band already saying no crash
   * can leave you in between. It turns over with the beat instead.
   */
  const rolledBack = seconds >= 12.0;
  /**
   * And it is drawn out rather than cut: the crash chip and the staged arrow
   * cross the beat rather than popping off it, centred on the frame the
   * numbers turn over so neither outlasts the state it belongs to.
   */
  const rollback = progress(frame, sec(11.9), 6, easeInOut);
  const index = beatIndex(seconds, MONEY_BEATS);
  const band = MONEY_BAND[index] as BandCopy;
  const committed = beat(frame, 12.0, 0.45);

  const transfer = interpolate(frame, [sec(1.6), sec(2.5)], [0, 1]);
  /** How far the leg that never ran has pulled back from the crash. */
  const retract = progress(frame, sec(6.5), 10, easeInOut);

  const account = (x: number, name: string, value: string, tone: string, opacity = 1) => (
    <g opacity={opacity}>
      <rect
        x={x}
        y={CARD_TOP}
        width={140}
        height={CARD_H}
        rx={10}
        fill={palette.surfaceAlt}
        stroke={tone}
        strokeWidth={1.8}
      />
      <Label x={x + 70} y={CARD_TOP + 26} size={13} color={palette.textMuted}>
        {name}
      </Label>
      <text
        x={x + 70}
        y={CARD_TOP + 82}
        textAnchor="middle"
        fontSize={38}
        fontWeight={700}
        fill={tone}
        style={{ fontFamily: MONO_STACK }}
      >
        {value}
      </text>
    </g>
  );

  const crashChip = (centre: number, label: string, opacity: number) => (
    <g opacity={opacity}>
      <rect
        x={centre - 74}
        y={300}
        width={148}
        height={36}
        rx={9}
        fill={palette.surface}
        stroke={palette.danger}
        strokeWidth={2.2}
        opacity={0.7 + 0.3 * pulse(frame, 34)}
      />
      <Label x={centre} y={318} size={16} weight={700} color={palette.danger}>
        {label}
      </Label>
    </g>
  );

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Heading>{'Move 25 from A to B, and there are two writes'}</Heading>

      {MONEY_PANELS.map((panel, i) => {
        const x = CONTENT.left + i * 390;
        const debited = panel.first === 'A';
        const aValue = moved && debited ? '75' : '100';
        const bValue = moved && !debited ? '65' : '40';
        const total = moved ? panel.total : 'total 140';
        const verdict = crashed ? panel.verdict : moved ? 'mid-transfer' : 'balanced';
        const tone = crashed ? palette.danger : moved ? palette.warn : palette.textMuted;
        const landedTone = crashed ? palette.danger : palette.warn;
        const state = [moved ? 'written' : 'pending', crashed ? 'never ran' : 'pending'];
        return (
          <g key={panel.key}>
            <Panel x={x} y={MONEY_TOP} width={372} height={MONEY_H} tone={palette.border} />
            <Label x={x + 24} y={134} size={18} weight={700} anchor="start" color={palette.text}>
              {panel.title}
            </Label>
            <Label x={x + 24} y={156} size={13} anchor="start" color={palette.textMuted}>
              {panel.subtitle}
            </Label>
            {account(x + 24, 'Account A', aValue, moved && debited ? landedTone : palette.text)}
            {account(x + 208, 'Account B', bValue, moved && !debited ? landedTone : palette.text)}
            {/*
             * At the crash the half of the transfer that never ran retreats,
             * so the arrow stops asserting a movement the numbers below it say
             * did not happen: debit first, the 25 leaves A and never arrives;
             * credit first, it lands on B having never left A.
             */}
            <Arrow
              from={{ x: x + 170 + (debited ? 0 : 16 * retract), y: 229 }}
              to={{ x: x + 202, y: 229 }}
              progress={transfer * (debited ? 1 - 0.5 * retract : 1)}
              color={crashed ? palette.danger : palette.accent}
              width={2.2}
            />
            <Label x={x + 186} y={206} size={12} color={crashed ? palette.danger : palette.accent}>
              {'25'}
            </Label>
            {crashChip(x + 186, 'crash', beat(frame, 6.5, 0))}
            {panel.steps.map((stepText, s) => (
              <text
                key={stepText}
                x={x + 24}
                y={360 + s * 24}
                fontSize={14}
                fill={
                  s === 0
                    ? moved
                      ? palette.text
                      : palette.textMuted
                    : crashed
                      ? palette.danger
                      : palette.textMuted
                }
                style={{ fontFamily: MONO_STACK }}
              >
                {`${stepText}    ${state[s] as string}`}
              </text>
            ))}
            <rect
              x={x + 16}
              y={414}
              width={340}
              height={40}
              rx={8}
              fill={palette.surfaceAlt}
              stroke={palette.border}
              strokeWidth={1}
            />
            <text
              x={x + 32}
              y={440}
              fontSize={20}
              fontWeight={700}
              fill={tone}
              style={{ fontFamily: MONO_STACK }}
            >
              {total}
            </text>
            <Label x={x + 340} y={436} size={13} anchor="end" color={tone}>
              {verdict}
            </Label>
          </g>
        );
      })}

      {/* ---- and the same crash, inside a transaction ---- */}
      <g opacity={committed}>
        <Panel x={844} y={MONEY_TOP} width={372} height={MONEY_H} tone={palette.ok} strong />
        <Label x={868} y={134} size={18} weight={700} anchor="start" color={palette.ok}>
          {'One transaction'}
        </Label>
        <Label x={1030} y={158} size={13} color={palette.ok} mono>
          {'begin ... commit'}
        </Label>
        <Region x={860} y={168} width={340} height={126} color={palette.ok} />
        {account(
          868,
          'Account A',
          moved && !rolledBack ? '75' : '100',
          rolledBack ? palette.ok : palette.textMuted,
        )}
        {account(
          1052,
          'Account B',
          moved && !rolledBack ? '65' : '40',
          rolledBack ? palette.ok : palette.textMuted,
        )}
        <g opacity={1 - rollback}>
          <Arrow
            from={{ x: 1014, y: 229 }}
            to={{ x: 1046, y: 229 }}
            progress={transfer}
            color={palette.accent}
            width={2.2}
          />
        </g>
        {crashChip(1030, 'crash', (1 - rollback) * beat(frame, 6.5, 0))}
        {[
          rolledBack
            ? '1.  A = 100   rolled back'
            : `1.  A = 75    ${moved ? 'staged' : 'pending'}`,
          rolledBack
            ? '2.  B = 40    rolled back'
            : `2.  B = 65    ${moved ? 'staged' : 'pending'}`,
        ].map((stepText, s) => (
          <text
            key={stepText}
            x={868}
            y={360 + s * 24}
            fontSize={14}
            fill={rolledBack ? palette.ok : palette.textMuted}
            style={{ fontFamily: MONO_STACK }}
          >
            {stepText}
          </text>
        ))}
        <rect
          x={860}
          y={414}
          width={340}
          height={40}
          rx={8}
          fill={palette.surfaceAlt}
          stroke={palette.border}
          strokeWidth={1}
        />
        <text
          x={876}
          y={440}
          fontSize={20}
          fontWeight={700}
          fill={rolledBack ? palette.ok : palette.textMuted}
          style={{ fontFamily: MONO_STACK }}
        >
          {'total 140'}
        </text>
        <Label
          x={1184}
          y={436}
          size={13}
          anchor="end"
          color={rolledBack ? palette.ok : palette.textMuted}
        >
          {rolledBack
            ? 'as though nothing happened'
            : crashed
              ? 'crash before commit'
              : moved
                ? 'both staged'
                : 'balanced'}
        </Label>
      </g>

      <Band {...band} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 6
 * The closing card. One line of type, by design.
 */
function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const { opacity, dy } = riseIn(frame, 2, 20, 18);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <g opacity={opacity} transform={`translate(0 ${dy})`}>
        <Label x={WIDTH / 2} y={228} size={FONT.heading} color={palette.accent}>
          {'What you are actually running it for'}
        </Label>
        <Caption
          x={WIDTH / 2}
          y={296}
          lines={['Not storage.', 'Four promises a file cannot make.']}
          size={40}
          color={palette.text}
          lineHeight={1.4}
        />
        <rect
          x={WIDTH / 2 - 38}
          y={400}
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

export default function WhatADatabaseDoes() {
  return (
    <LessonVideo title={title} eyebrow="How Software Runs" cues={cues}>
      <Scene from={2.4} durationInSeconds={14.1} name="lost-write">
        <LostWriteScene />
      </Scene>

      <Scene from={16.5} durationInSeconds={10.5} name="torn-write">
        <TornWriteScene />
      </Scene>

      <Scene from={27} durationInSeconds={20.5} name="scan-vs-index">
        <ScanScene />
      </Scene>

      <Scene from={47.5} durationInSeconds={22.5} name="durability">
        <DurabilityScene />
      </Scene>

      <Scene from={70} durationInSeconds={17.5} name="transaction">
        <TransactionScene />
      </Scene>

      <Scene from={87.5} durationInSeconds={7.2} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
