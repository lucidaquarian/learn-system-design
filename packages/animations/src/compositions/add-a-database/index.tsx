import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  Client,
  Database,
  FONT,
  Label,
  MONO_STACK,
  Packet,
  Queue,
  Server,
  Stage,
  clamp01,
  easeInOut,
  fadeIn,
  heldEmphasis,
  interpolate,
  packetTravel,
  progress,
  usePalette,
  withAlpha,
  type Palette,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CONTENT, FPS, HEIGHT, WIDTH } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Adding a Database';
export const durationInFrames = narrationDuration(cues);
export { cues };

/*
 * Every scene here is built on the same skeleton, because the frame has to be
 * composed at every second and not only at the one the last cue lands on:
 *
 *   masthead   CONTENT.top+6 .. +84   full width, heading + claim + live tag
 *   content    160 .. 500             the diagram, spread across CONTENT
 *   band       530 .. 596             the beat's readout and its two-line note
 *
 * The masthead and the band are full width, so the top and bottom of the frame
 * are never dark; the diagram between them is drawn complete from frame 0 and
 * the cues move emphasis across it rather than adding it a piece at a time.
 */
const MAST_TOP = CONTENT.top + 6; // 62
const MAST_H = 78; // 62..140
const BAND_TOP = 530;
const BAND_H = 66; // 530..596, clear of CONTENT.bottom at 600

/** The module's shared layout, kept from `deploy-a-tiny-app`. */
const CODES = ['k3f9x2', 'p0m4a1', 'z7qr2v'] as const;

type Tone = 'text' | 'muted' | 'accent' | 'ok' | 'warn' | 'danger' | 'data' | 'compute';

const toneOf = (palette: Palette, tone: Tone): string => {
  switch (tone) {
    case 'muted':
      return palette.textMuted;
    case 'accent':
      return palette.accent;
    case 'ok':
      return palette.ok;
    case 'warn':
      return palette.warn;
    case 'danger':
      return palette.danger;
    case 'data':
      return palette.data;
    case 'compute':
      return palette.compute;
    default:
      return palette.text;
  }
};

/** Opacity for something on screen from frame 0 that takes the foreground on
 *  its cue. Cues are scene-local seconds. */
const held = (frame: number, atSeconds: number, rest = 0.45, duration = 16): number =>
  heldEmphasis(frame, atSeconds * FPS, rest, duration);

/** A focus ring's opacity, in and out of a window of scene-local seconds. */
const ringAt = (frame: number, from: number, to?: number): number =>
  clamp01(
    progress(frame, from * FPS, 14, easeInOut) -
      (to === undefined ? 0 : progress(frame, to * FPS, 14, easeInOut)),
  );

/** Opacity for a dashed slot that a later reveal fills. It clears in the eight
 *  frames before the text arrives, so the two are never on screen together. */
const slotEmpty = (frame: number, atFrames: number): number =>
  1 - progress(frame, atFrames - 8, 8, easeInOut);

/** Which beat the scene is on, from scene-local seconds. */
const beatIndex = (seconds: number, beats: readonly number[]): number =>
  beats.reduce<number>((best, at, i) => (seconds >= at ? i : best), 0);

interface BeatCopy {
  readonly tag: string;
  readonly readout: string;
  readonly note: readonly string[];
  readonly tone: Tone;
}

/** Full-width heading block. Its bottom edge is what keeps the second row of
 *  the frame from going dark while a diagram is still being drawn. */
function Masthead({
  heading,
  claim,
  tag,
  tone,
}: {
  heading: string;
  claim: string;
  tag: string;
  tone: string;
}) {
  const palette = usePalette();
  return (
    <g>
      <rect
        x={CONTENT.left}
        y={MAST_TOP}
        width={CONTENT.right - CONTENT.left}
        height={MAST_H}
        rx={10}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      {/* 48 characters at 20px is the ceiling before the tag's column. */}
      <Label
        x={CONTENT.left + 22}
        y={MAST_TOP + 28}
        size={FONT.heading}
        weight={600}
        anchor="start"
        color={palette.text}
      >
        {heading}
      </Label>
      {/* 72 characters at 15px. */}
      <Label
        x={CONTENT.left + 22}
        y={MAST_TOP + 56}
        size={15}
        anchor="start"
        color={palette.textMuted}
      >
        {claim}
      </Label>
      {/* 26 characters at 20px mono. */}
      <text
        x={CONTENT.right - 22}
        y={MAST_TOP + MAST_H / 2 + 7}
        textAnchor="end"
        fontSize={20}
        fontWeight={700}
        fill={tone}
        style={{ fontFamily: MONO_STACK }}
      >
        {tag}
      </text>
    </g>
  );
}

/** Full-width readout for the beat the scene is on. */
function Band({ readout, note, tone }: { readout: string; note: readonly string[]; tone: string }) {
  const palette = usePalette();
  return (
    <g>
      <rect
        x={CONTENT.left}
        y={BAND_TOP}
        width={CONTENT.right - CONTENT.left}
        height={BAND_H}
        rx={10}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      {/* 26 characters at 22px mono is the ceiling before the note's column. */}
      <text
        x={CONTENT.left + 22}
        y={BAND_TOP + BAND_H / 2 + 7}
        fontSize={22}
        fontWeight={700}
        fill={tone}
        style={{ fontFamily: MONO_STACK }}
      >
        {readout}
      </text>
      {/* 44 characters a line at 16px. */}
      <Caption
        x={CONTENT.right - 22}
        y={BAND_TOP + 26}
        lines={[...note]}
        size={16}
        anchor="end"
        color={palette.text}
        lineHeight={1.5}
      />
    </g>
  );
}

/** The in-process memory the module opened on, drawn so it can be emptied. */
function HeapBox({
  x,
  y,
  width,
  height,
  codes,
  codeOpacity = 1,
  empty,
  emptyTone = 'danger',
  opacity = 1,
}: {
  x: number;
  y: number;
  width: number;
  height: number;
  codes: readonly string[];
  codeOpacity?: number;
  empty?: string;
  emptyTone?: Tone;
  opacity?: number;
}) {
  const palette = usePalette();
  const top = y - height / 2;
  return (
    <g opacity={opacity}>
      <rect
        x={x - width / 2}
        y={top}
        width={width}
        height={height}
        rx={10}
        fill={withAlpha(palette.surfaceAlt, 0.55)}
        stroke={palette.border}
        strokeWidth={1.6}
        strokeDasharray="7 6"
      />
      <text
        x={x - width / 2 + 16}
        y={top + 24}
        fontSize={12}
        fontWeight={700}
        fill={palette.textMuted}
      >
        {'in this process'}
      </text>
      {codes.length > 0 ? (
        <g opacity={codeOpacity}>
          {codes.map((code, i) => (
            <text
              key={code}
              x={x}
              y={top + 54 + i * 26}
              textAnchor="middle"
              fontSize={16}
              fill={palette.text}
              style={{ fontFamily: MONO_STACK }}
            >
              {`${code} -> example.com`}
            </text>
          ))}
        </g>
      ) : null}
      {empty ? (
        <Label
          x={x}
          y={top + height / 2 + 8}
          size={18}
          weight={700}
          color={toneOf(palette, emptyTone)}
        >
          {empty}
        </Label>
      ) : null}
    </g>
  );
}

/* ------------------------------------------------------------------ scene 1
 * Two bugs that are not bugs. Both instance rows are drawn from frame 0 —
 * the second at reduced emphasis — so the lower half of the frame is never
 * dark while the first sentence is spoken.
 */
const TWO_BUGS_BEATS = [0, 4.8, 7.0] as const;

const TWO_BUGS_COPY: readonly BeatCopy[] = [
  {
    tag: 'links that survive: 3',
    readout: '3 links, 1 process',
    note: ['Whichever instance served the write kept', 'the link in its own process memory.'],
    tone: 'accent',
  },
  {
    tag: 'links that survive: 0',
    readout: 'after the restart: 0',
    note: ['A deploy replaces the process. Nothing', 'read the heap out before it went.'],
    tone: 'warn',
  },
  {
    tag: 'links that survive: 0',
    readout: 'instance 2: 0 links',
    note: ['It started after the writes, and nothing', 'ever copied them across.'],
    tone: 'danger',
  },
] as const;

function InstanceRow({
  top,
  title,
  titleTone,
  instance,
  codes,
  codeOpacity,
  empty,
  request,
  verdict,
  verdictTone,
  ring,
  opacity,
}: {
  top: number;
  title: string;
  titleTone: Tone;
  instance: string;
  codes: readonly string[];
  codeOpacity: number;
  empty?: string;
  request: string;
  verdict: string;
  verdictTone: Tone;
  ring: number;
  opacity: number;
}) {
  const palette = usePalette();
  const height = 160;
  const y = top + 80;
  return (
    <g opacity={opacity}>
      <rect
        x={CONTENT.left}
        y={top}
        width={CONTENT.right - CONTENT.left}
        height={height}
        rx={12}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      <rect
        x={CONTENT.left - 5}
        y={top - 5}
        width={CONTENT.right - CONTENT.left + 10}
        height={height + 10}
        rx={15}
        fill="none"
        stroke={palette.accent}
        strokeWidth={2}
        opacity={ring * 0.9}
      />
      {/* 52 characters at 13px. */}
      <text
        x={CONTENT.left + 20}
        y={top + 26}
        fontSize={13}
        fontWeight={700}
        fill={toneOf(palette, titleTone)}
      >
        {title}
      </text>

      <Client x={150} y={y} label="client" />
      <Arrow from={{ x: 210, y }} to={{ x: 334, y }} progress={1} color={palette.client} />
      <Server x={420} y={y} width={160} label={instance} />
      <Arrow
        from={{ x: 506, y }}
        to={{ x: 570, y }}
        progress={1}
        color={palette.border}
        width={1.6}
      />
      <HeapBox
        x={740}
        y={y}
        width={328}
        height={120}
        codes={codes}
        codeOpacity={codeOpacity}
        {...(empty ? { empty } : {})}
      />

      <text
        x={1060}
        y={y - 14}
        textAnchor="middle"
        fontSize={16}
        fill={palette.textMuted}
        style={{ fontFamily: MONO_STACK }}
      >
        {request}
      </text>
      {/* 14 characters at 26px. */}
      <Label x={1060} y={y + 24} size={26} weight={700} color={toneOf(palette, verdictTone)}>
        {verdict}
      </Label>
    </g>
  );
}

function TwoBugsScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const copy = TWO_BUGS_COPY[beatIndex(seconds, TWO_BUGS_BEATS)] as BeatCopy;

  const deploy = TWO_BUGS_BEATS[1] * FPS;
  const wiped = frame >= deploy + 12;
  const swap = progress(frame, deploy + 6, 10, easeInOut);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Masthead
        heading="Every short link lives inside the process"
        claim="One instance, one heap, and nothing outside it that remembers."
        tag={copy.tag}
        tone={toneOf(palette, copy.tone)}
      />

      <InstanceRow
        top={140}
        title={
          wiped
            ? 'instance 1 · restarted by deploy v1.4.1'
            : 'instance 1 · the process that served the writes'
        }
        titleTone={wiped ? 'warn' : 'muted'}
        instance="instance 1"
        codes={wiped ? [] : CODES}
        codeOpacity={1 - progress(frame, deploy, 12, easeInOut)}
        {...(wiped ? { empty: 'empty after the restart' } : {})}
        request="GET /k3f9x2"
        verdict={swap > 0.5 ? '404 not found' : '200 OK'}
        verdictTone={swap > 0.5 ? 'danger' : 'ok'}
        ring={1 - ringAt(frame, TWO_BUGS_BEATS[2])}
        opacity={1}
      />

      <InstanceRow
        top={330}
        title="instance 2 · started after the writes"
        titleTone="muted"
        instance="instance 2"
        codes={[]}
        codeOpacity={1}
        empty="never had them"
        request="GET /k3f9x2"
        verdict="404 not found"
        verdictTone="danger"
        ring={ringAt(frame, TWO_BUGS_BEATS[2])}
        opacity={held(frame, TWO_BUGS_BEATS[2], 0.45, 18)}
      />

      <Band readout={copy.readout} note={copy.note} tone={toneOf(palette, copy.tone)} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2
 * The state moves out. Both processes, and the slot the database will occupy,
 * are on screen from frame 0; the cue fills the slot rather than revealing it.
 */
const MOVE_BEATS = [0, 5.0, 10.5] as const;

const MOVE_COPY: readonly BeatCopy[] = [
  {
    tag: 'inside the heap',
    readout: 'two heaps, no path',
    note: ['Instance 2 cannot read instance 1 memory,', 'and a restart empties either one.'],
    tone: 'warn',
  },
  {
    tag: 'one copy, outside',
    readout: 'one copy, on disk',
    note: ['A database is a process whose job is to', 'outlive yours, and to be shared.'],
    tone: 'data',
  },
  {
    tag: 'interchangeable',
    readout: 'stateless instances',
    note: ['Add one, kill one, restart one: none of', 'them holds what the others need.'],
    tone: 'ok',
  },
] as const;

function ProcessCard({
  top,
  label,
  stateless,
  codes,
  codeOpacity,
  emptyNote,
  tone,
}: {
  top: number;
  label: string;
  stateless: number;
  codes: readonly string[];
  codeOpacity: number;
  emptyNote?: string;
  tone: string;
}) {
  const palette = usePalette();
  const height = 140;
  const y = top + 70;
  return (
    <g>
      <rect
        x={300}
        y={top}
        width={510}
        height={height}
        rx={12}
        fill={withAlpha(palette.surfaceAlt, 0.45)}
        stroke={tone}
        strokeWidth={1.6}
        strokeDasharray="8 7"
      />
      <text x={316} y={top + 24} fontSize={12} fontWeight={700} fill={palette.textMuted}>
        {'in this process'}
      </text>
      <text
        x={794}
        y={top + 24}
        textAnchor="end"
        fontSize={12}
        fontWeight={700}
        fill={palette.compute}
        opacity={stateless}
      >
        {'stateless'}
      </text>
      <Server x={400} y={y} width={150} label={label} />
      {codes.length > 0 ? (
        <g opacity={codeOpacity}>
          {codes.map((code, i) => (
            <text
              key={code}
              x={520}
              y={y - 22 + i * 26}
              fontSize={16}
              fill={palette.text}
              style={{ fontFamily: MONO_STACK }}
            >
              {`${code} -> example.com`}
            </text>
          ))}
        </g>
      ) : null}
      {emptyNote ? (
        <Label x={660} y={y} size={16} weight={600} color={palette.textMuted}>
          {emptyNote}
        </Label>
      ) : null}
    </g>
  );
}

function MoveOutScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const copy = MOVE_COPY[beatIndex(seconds, MOVE_BEATS)] as BeatCopy;

  const move = MOVE_BEATS[1] * FPS;
  const dbIn = progress(frame, move, 12, easeInOut);
  const emptied = frame >= move + 34;
  const stateless = fadeIn(frame, MOVE_BEATS[2] * FPS, 16);
  const travel = interpolate(frame, [move, move + 36], [0, 1]);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Masthead
        heading="The data has to outlive the process"
        claim="Move the one thing that cannot be rebuilt, and the instances stop mattering."
        tag={copy.tag}
        tone={toneOf(palette, copy.tone)}
      />

      <Client x={140} y={335} label="client" />
      <Arrow
        from={{ x: 198, y: 318 }}
        to={{ x: 319, y: 258 }}
        progress={1}
        color={palette.client}
      />
      <Arrow
        from={{ x: 198, y: 352 }}
        to={{ x: 319, y: 412 }}
        progress={1}
        color={palette.client}
      />

      <ProcessCard
        top={180}
        label="instance 1"
        stateless={stateless}
        codes={emptied ? [] : CODES}
        codeOpacity={1 - progress(frame, move + 10, 20, easeInOut)}
        {...(emptied ? { emptyNote: 'nothing kept here' } : {})}
        tone={stateless > 0.5 ? palette.compute : palette.border}
      />
      <ProcessCard
        top={350}
        label="instance 2"
        stateless={stateless}
        codes={[]}
        codeOpacity={1}
        emptyNote="never had them"
        tone={stateless > 0.5 ? palette.compute : palette.border}
      />

      {/* The slot the database will fill, drawn dashed from frame 0. */}
      <rect
        x={900}
        y={180}
        width={308}
        height={310}
        rx={14}
        fill={withAlpha(palette.data, 0.06)}
        stroke={palette.data}
        strokeWidth={1.6}
        strokeDasharray="8 7"
      />
      <Label x={1054} y={206} size={13} weight={700} color={palette.data}>
        {'outside every process'}
      </Label>

      <g opacity={1 - dbIn}>
        <rect
          x={964}
          y={252}
          width={180}
          height={116}
          rx={12}
          fill="none"
          stroke={palette.border}
          strokeWidth={1.6}
          strokeDasharray="6 6"
        />
        <Caption
          x={1054}
          y={300}
          lines={['a process whose job', 'is to outlive yours']}
          size={14}
          color={palette.textMuted}
          lineHeight={1.5}
        />
      </g>

      <g opacity={dbIn}>
        <Database x={1054} y={310} width={140} height={116} label="links" />
      </g>
      <Caption
        x={1054}
        y={420}
        lines={['one copy, on disk,', 'shared by every instance']}
        size={14}
        color={palette.textMuted}
        lineHeight={1.5}
        opacity={dbIn}
      />

      <Arrow
        from={{ x: 814, y: 250 }}
        to={{ x: 896, y: 288 }}
        progress={dbIn}
        color={palette.data}
        width={2.2}
      />
      <Arrow
        from={{ x: 814, y: 420 }}
        to={{ x: 896, y: 382 }}
        progress={dbIn}
        color={palette.data}
        width={2.2}
      />

      {CODES.map((code, i) => {
        const t = clamp01(travel * 1.3 - i * 0.14);
        if (t <= 0 || t >= 1) return null;
        const from = { x: 610, y: 228 + i * 26 };
        const to = { x: 1054, y: 306 };
        return (
          <Packet
            key={code}
            at={{ x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t }}
            size={13}
            color={palette.data}
            trail={18}
          />
        );
      })}

      <Band readout={copy.readout} note={copy.note} tone={toneOf(palette, copy.tone)} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3
 * The connection string and the pool. Ten slots are drawn from frame 0 as
 * outlines; the cues open them, borrow one, and fill them all.
 */
const POOL_BEATS = [0, 5.5, 11.0, 16.5] as const;
const POOL_SLOTS = 10;

const POOL_COPY: readonly BeatCopy[] = [
  {
    tag: '',
    readout: 'a password, a secret',
    note: ['The string names the host, the database', 'and the user. It never ships in the image.'],
    tone: 'warn',
  },
  {
    tag: '',
    readout: 'opened at start-up',
    note: ['A new connection means a TCP handshake,', 'TLS and authentication, every time.'],
    tone: 'data',
  },
  {
    tag: '',
    readout: 'borrow, query, return',
    note: ['It goes back to the pool still open, for', 'the next request to take.'],
    tone: 'accent',
  },
  {
    tag: '',
    readout: 'every one is busy',
    note: ['The next request waits for one to come', 'back. That wait is the pool queue.'],
    tone: 'danger',
  },
] as const;

function PoolScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const copy = POOL_COPY[beatIndex(seconds, POOL_BEATS)] as BeatCopy;

  const open = Math.round(
    clamp01(progress(frame, POOL_BEATS[1] * FPS, 36, easeInOut)) * POOL_SLOTS,
  );
  const busy = Math.round(
    clamp01(progress(frame, POOL_BEATS[2] * FPS, 42, easeInOut)) * 3 +
      clamp01(progress(frame, POOL_BEATS[3] * FPS, 44, easeInOut)) * 7,
  );
  const waiting = Math.round(
    clamp01(progress(frame, (POOL_BEATS[3] + 1.4) * FPS, 50, easeInOut)) * 4,
  );

  const slotH = 12;
  const gap = 5;
  const stackH = POOL_SLOTS * slotH + (POOL_SLOTS - 1) * gap;
  const slotTop = 318 - stackH / 2;

  // One connection borrowed and handed back, on a loop, once borrowing starts.
  const cycle = (frame - POOL_BEATS[2] * FPS) % 62;
  const out = packetTravel(cycle, 0, 22, [
    { x: 492, y: 318 },
    { x: 594, y: 318 },
  ]);
  const back = packetTravel(cycle, 34, 22, [
    { x: 594, y: 318 },
    { x: 492, y: 318 },
  ]);
  const hop = frame < POOL_BEATS[2] * FPS ? null : out.visible ? out : back.visible ? back : null;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Masthead
        heading="Finding the database, and reusing the connection"
        claim="One string to find it, and a pool so it is not reopened per request."
        tag={`${open} open, ${busy} busy`}
        tone={toneOf(palette, copy.tone)}
      />

      {/* The connection string. 50 characters at 19px mono. */}
      <rect
        x={CONTENT.left}
        y={152}
        width={CONTENT.right - CONTENT.left}
        height={56}
        rx={10}
        fill={palette.surface}
        stroke={palette.data}
        strokeWidth={1.8}
      />
      <text
        x={CONTENT.left + 22}
        y={186}
        fontSize={19}
        fill={palette.text}
        style={{ fontFamily: MONO_STACK }}
      >
        {'postgres://app_user:PASSWORD@db.internal:5432/links'}
      </text>
      <Label x={CONTENT.right - 22} y={186} size={15} anchor="end" color={palette.warn}>
        {'it carries a password, so it comes from the secret store'}
      </Label>

      <Client x={150} y={318} label="client" />
      <Arrow
        from={{ x: 210, y: 318 }}
        to={{ x: 304, y: 318 }}
        progress={1}
        color={palette.client}
      />
      <Server x={395} y={318} width={170} label="instance" sublabel="one pool per instance" />
      <Arrow from={{ x: 486, y: 318 }} to={{ x: 594, y: 318 }} progress={1} color={palette.data} />

      {/* The pool: ten slots from frame 0, opened and then taken. */}
      <rect
        x={600}
        y={228}
        width={230}
        height={180}
        rx={12}
        fill={withAlpha(palette.data, 0.07)}
        stroke={palette.data}
        strokeWidth={1.8}
      />
      {Array.from({ length: POOL_SLOTS }, (_, i) => {
        const isOpen = i < open;
        const isBusy = i < busy;
        return (
          <rect
            key={i}
            x={620}
            y={slotTop + i * (slotH + gap)}
            width={190}
            height={slotH}
            rx={4}
            fill={isBusy ? withAlpha(palette.data, 0.8) : 'none'}
            stroke={palette.data}
            strokeWidth={1.5}
            strokeOpacity={isOpen ? 1 : 0.4}
            strokeDasharray={isOpen ? undefined : '5 4'}
          />
        );
      })}
      <Label x={715} y={428} size={15} weight={700} color={palette.data}>
        {'connection pool'}
      </Label>

      <Arrow from={{ x: 836, y: 318 }} to={{ x: 1014, y: 318 }} progress={1} color={palette.data} />
      <Database x={1090} y={318} width={140} height={116} label="links" />
      <Caption
        x={1090}
        y={428}
        lines={['max_connections is a limit', 'on the server, not per app']}
        size={14}
        color={palette.textMuted}
        lineHeight={1.5}
      />

      {hop ? <Packet at={hop.point} size={13} color={palette.packet} trail={18} /> : null}

      <Caption
        x={CONTENT.left + 16}
        y={408}
        lines={['borrow a connection,', 'run the query,', 'hand it back']}
        size={16}
        anchor="start"
        color={palette.text}
        lineHeight={1.45}
        opacity={held(frame, POOL_BEATS[2])}
      />

      <Queue
        x={715}
        y={478}
        width={300}
        height={42}
        slots={5}
        filled={waiting}
        label="requests waiting for a connection"
        opacity={held(frame, POOL_BEATS[3], 0.5)}
      />

      <Band readout={copy.readout} note={copy.note} tone={toneOf(palette, copy.tone)} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4
 * Both failure modes and the arithmetic are drawn at frame 0; the cues move a
 * ring across them and bring the table forward.
 */
const SIZE_BEATS = [0, 5.5] as const;

const SIZE_COPY: readonly BeatCopy[] = [
  {
    tag: 'per instance',
    readout: 'size it for the server',
    note: ['The right pool is the one the database can', 'serve, not the one the app would like.'],
    tone: 'warn',
  },
  {
    tag: 'the database sees 200',
    readout: '10 x 20 = 200',
    note: ['Pool size and instance count are one', 'decision, not two.'],
    tone: 'danger',
  },
] as const;

const SIZE_PANELS = [
  {
    key: 'small',
    x: CONTENT.left,
    title: 'too small',
    tone: 'warn' as const,
    lines: [
      'Requests wait for a connection.',
      'The database sits half idle.',
      'Throughput caps below what it could do.',
    ],
    watch: 'watch: time spent waiting for a connection',
  },
  {
    key: 'large',
    x: 648,
    title: 'too large',
    tone: 'danger' as const,
    lines: [
      'Every open connection costs memory.',
      'More queries at once makes all of them',
      'slower, not faster.',
    ],
    watch: 'watch: open connections against the limit',
  },
] as const;

const SIZE_ROWS = [
  {
    instances: '1 instance',
    pool: 'pool of 20',
    total: '20 connections',
    verdict: 'comfortably under',
    tone: 'ok' as const,
  },
  {
    instances: '5 instances',
    pool: 'pool of 20',
    total: '100 connections',
    verdict: 'at the ceiling, none spare',
    tone: 'warn' as const,
  },
  {
    instances: '10 instances',
    pool: 'pool of 20',
    total: '200 connections',
    verdict: 'over it: connections refused',
    tone: 'danger' as const,
  },
] as const;

function PoolSizeScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const copy = SIZE_COPY[beatIndex(seconds, SIZE_BEATS)] as BeatCopy;

  const rings = [ringAt(frame, 0, 2.6), ringAt(frame, 2.6, 5.5)];
  const table = held(frame, SIZE_BEATS[1], 0.5);
  const tableRing = ringAt(frame, SIZE_BEATS[1]);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Masthead
        heading="Two ways to get the pool size wrong"
        claim="The pool is per instance, so the total is what the database has to serve."
        tag={copy.tag}
        tone={toneOf(palette, copy.tone)}
      />

      {SIZE_PANELS.map((panel, i) => {
        const tone = toneOf(palette, panel.tone);
        return (
          <g key={panel.key}>
            <rect
              x={panel.x}
              y={160}
              width={568}
              height={170}
              rx={12}
              fill={palette.surface}
              stroke={tone}
              strokeWidth={1.8}
            />
            <rect
              x={panel.x - 5}
              y={155}
              width={578}
              height={180}
              rx={15}
              fill="none"
              stroke={palette.accent}
              strokeWidth={2}
              opacity={(rings[i] ?? 0) * 0.9}
            />
            <Label x={panel.x + 284} y={196} size={26} weight={700} color={tone}>
              {panel.title}
            </Label>
            {/* 40 characters a line at 17px. */}
            <Caption
              x={panel.x + 284}
              y={232}
              lines={[...panel.lines]}
              size={17}
              color={palette.text}
              lineHeight={1.45}
            />
            <Label x={panel.x + 284} y={312} size={15} weight={650} color={palette.textMuted}>
              {panel.watch}
            </Label>
          </g>
        );
      })}

      <g opacity={table}>
        {(
          [
            'instances',
            'pool each',
            'open connections',
            'against max_connections, about 100',
          ] as const
        ).map((head, c) => (
          <Label
            key={head}
            x={[86, 330, 560, 850][c] as number}
            y={372}
            size={14}
            anchor="start"
            color={palette.textMuted}
          >
            {head}
          </Label>
        ))}
        {SIZE_ROWS.map((row, r) => {
          const y = 386 + r * 36;
          const tone = toneOf(palette, row.tone);
          return (
            <g key={row.instances}>
              <rect
                x={CONTENT.left}
                y={y}
                width={CONTENT.right - CONTENT.left}
                height={32}
                rx={6}
                fill={
                  r === 2 ? withAlpha(palette.danger, 0.14) : withAlpha(palette.surfaceAlt, 0.8)
                }
              />
              {r === 2 ? (
                <rect
                  x={CONTENT.left - 4}
                  y={y - 4}
                  width={CONTENT.right - CONTENT.left + 8}
                  height={40}
                  rx={9}
                  fill="none"
                  stroke={palette.accent}
                  strokeWidth={2}
                  opacity={tableRing * 0.9}
                />
              ) : null}
              {[row.instances, row.pool, row.total].map((cell, c) => (
                <text
                  key={cell}
                  x={[86, 330, 560][c] as number}
                  y={y + 22}
                  fontSize={16}
                  fill={palette.text}
                  style={{ fontFamily: MONO_STACK }}
                >
                  {cell}
                </text>
              ))}
              {/* 30 characters at 16px. */}
              <text x={850} y={y + 22} fontSize={16} fontWeight={650} fill={tone}>
                {row.verdict}
              </text>
            </g>
          );
        })}
      </g>

      <Band readout={copy.readout} note={copy.note} tone={toneOf(palette, copy.tone)} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5
 * Migrations. The chain of four files and all three environments are on
 * screen from frame 0; what arrives is the record that each one ran.
 */
const MIGRATION_BEATS = [0, 6.0] as const;

const MIGRATION_COPY: readonly BeatCopy[] = [
  {
    tag: 'in order',
    readout: 'in order, exactly once',
    note: ['Each file runs once and is recorded.', 'The record is what makes it once.'],
    tone: 'accent',
  },
  {
    tag: 'order is the definition',
    readout: 'all three at 004',
    note: ['Same files, same order, so development,', 'staging and production end up identical.'],
    tone: 'ok',
  },
] as const;

const MIGRATION_FILES = [
  '001_create_links.sql',
  '002_add_clicks.sql',
  '003_add_expires_at.sql',
  '004_backfill_expires.sql',
] as const;

const ENVIRONMENTS = [
  { key: 'development', x: CONTENT.left, delay: 0 },
  { key: 'staging', x: 456, delay: 0.5 },
  { key: 'production', x: 848, delay: 1.0 },
] as const;

function MigrationScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const copy = MIGRATION_COPY[beatIndex(seconds, MIGRATION_BEATS)] as BeatCopy;

  const appliedAt = (i: number) => 0.8 + i * 0.8;
  const converge = fadeIn(frame, 4.6 * FPS, 16);
  const envRing = ringAt(frame, MIGRATION_BEATS[1]);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Masthead
        heading="Numbered files, applied in order, exactly once"
        claim="The schema is not a file. It is every migration, in the order they were written."
        tag={copy.tag}
        tone={toneOf(palette, copy.tone)}
      />

      {MIGRATION_FILES.map((file, i) => {
        const x = CONTENT.left + i * 296;
        const applied = frame >= appliedAt(i) * FPS;
        const emphasis = held(frame, appliedAt(i), 0.55, 12);
        return (
          <g key={file}>
            <rect
              x={x}
              y={158}
              width={264}
              height={80}
              rx={10}
              fill={palette.surface}
              stroke={applied ? palette.ok : palette.border}
              strokeWidth={1.8}
              opacity={emphasis}
            />
            {/* 24 characters at 15px mono. */}
            <text
              x={x + 132}
              y={194}
              textAnchor="middle"
              fontSize={15}
              fill={palette.text}
              style={{ fontFamily: MONO_STACK }}
              opacity={emphasis}
            >
              {file}
            </text>
            <Label
              x={x + 132}
              y={218}
              size={14}
              weight={650}
              color={applied ? palette.ok : palette.textMuted}
              opacity={emphasis}
            >
              {applied ? 'applied' : 'not yet applied'}
            </Label>
            {i < MIGRATION_FILES.length - 1 ? (
              <Arrow
                from={{ x: x + 268, y: 198 }}
                to={{ x: x + 292, y: 198 }}
                progress={1}
                color={palette.border}
                width={1.6}
              />
            ) : null}
          </g>
        );
      })}

      {ENVIRONMENTS.map((env) => (
        <g key={env.key}>
          <rect
            x={env.x}
            y={262}
            width={368}
            height={228}
            rx={12}
            fill={palette.surface}
            stroke={palette.border}
            strokeWidth={1.4}
          />
          <rect
            x={env.x - 5}
            y={257}
            width={378}
            height={238}
            rx={15}
            fill="none"
            stroke={palette.accent}
            strokeWidth={2}
            opacity={envRing * 0.9}
          />
          <Label x={env.x + 20} y={292} size={17} weight={650} anchor="start" color={palette.text}>
            {env.key}
          </Label>
          <Database x={env.x + 96} y={368} width={104} height={88} label="links" />
          <Label
            x={env.x + 186}
            y={318}
            size={12}
            weight={700}
            anchor="start"
            color={palette.textMuted}
          >
            {'schema_migrations'}
          </Label>
          {MIGRATION_FILES.map((file, i) => {
            const y = 344 + i * 26;
            const at = (appliedAt(i) + env.delay) * FPS;
            const on = fadeIn(frame, at, 10);
            return (
              <g key={file}>
                <line
                  x1={env.x + 186}
                  y1={y + 4}
                  x2={env.x + 300}
                  y2={y + 4}
                  stroke={palette.border}
                  strokeWidth={1.4}
                  strokeDasharray="5 4"
                  opacity={0.7 * slotEmpty(frame, at)}
                />
                <text
                  x={env.x + 186}
                  y={y}
                  fontSize={15}
                  fill={palette.ok}
                  style={{ fontFamily: MONO_STACK }}
                  opacity={on}
                >
                  {`${file.slice(0, 3)}  applied`}
                </text>
              </g>
            );
          })}
          <Label
            x={env.x + 186}
            y={462}
            size={15}
            weight={650}
            anchor="start"
            color={palette.ok}
            opacity={converge}
          >
            {'schema at 004'}
          </Label>
        </g>
      ))}

      <Band readout={copy.readout} note={copy.note} tone={toneOf(palette, copy.tone)} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 6
 * Two writers at the same instant. The interleaving, both instances and both
 * answer slots are drawn at frame 0; the answers land on the cue that says so.
 */
const RACE_BEATS = [0, 6.0, 11.5] as const;

const RACE_COPY: readonly BeatCopy[] = [
  {
    tag: 'both insert',
    readout: 'both see no row',
    note: ['They check in the same millisecond, so', 'neither check sees the other insert.'],
    tone: 'warn',
  },
  {
    tag: 'one refused',
    readout: 'one insert refused',
    note: ['A primary key on code makes the second', 'insert fail instead of overwrite.'],
    tone: 'danger',
  },
  {
    tag: 'the database decides',
    readout: 'the shared thing wins',
    note: ['Two processes share nothing but the', 'database, so only it can arbitrate.'],
    tone: 'accent',
  },
] as const;

const RACE_STEPS = [
  {
    tag: 't1',
    who: 'instance 1',
    statement: 'select code = k3f9x2',
    result: 'no row yet',
    tone: 'muted' as const,
    at: 1.0,
  },
  {
    tag: 't2',
    who: 'instance 2',
    statement: 'select code = k3f9x2',
    result: 'no row yet',
    tone: 'muted' as const,
    at: 2.2,
  },
  {
    tag: 't3',
    who: 'instance 1',
    statement: 'insert code = k3f9x2',
    result: 'inserted',
    tone: 'ok' as const,
    at: 3.4,
  },
  {
    tag: 't4',
    who: 'instance 2',
    statement: 'insert code = k3f9x2',
    result: 'duplicate key',
    tone: 'danger' as const,
    at: 6.0,
  },
] as const;

function AnswerSlot({
  top,
  height,
  title,
  result,
  tone,
  note,
  shown,
  empty,
}: {
  top: number;
  height: number;
  title: string;
  result: string;
  tone: string;
  note?: string;
  shown: number;
  empty: number;
}) {
  const palette = usePalette();
  return (
    <g>
      <rect
        x={920}
        y={top}
        width={CONTENT.right - 920}
        height={height}
        rx={10}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
        strokeDasharray={shown > 0.8 ? undefined : '7 6'}
      />
      <Label x={936} y={top + 24} size={14} anchor="start" color={palette.textMuted}>
        {title}
      </Label>
      <line
        x1={936}
        y1={top + 54}
        x2={1120}
        y2={top + 54}
        stroke={palette.border}
        strokeWidth={1.6}
        strokeDasharray="6 5"
        opacity={0.8 * empty}
      />
      {/* 14 characters at 22px mono. */}
      <text
        x={936}
        y={top + 60}
        fontSize={22}
        fontWeight={700}
        fill={tone}
        style={{ fontFamily: MONO_STACK }}
        opacity={shown}
      >
        {result}
      </text>
      {note ? (
        <Label
          x={936}
          y={top + 84}
          size={13}
          anchor="start"
          color={palette.textMuted}
          opacity={shown}
        >
          {note}
        </Label>
      ) : null}
    </g>
  );
}

function RaceScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const index = beatIndex(seconds, RACE_BEATS);
  const copy = RACE_COPY[index] as BeatCopy;

  const refused = fadeIn(frame, RACE_BEATS[1] * FPS, 14);
  const arbitrate = fadeIn(frame, RACE_BEATS[2] * FPS, 16);
  const shared = held(frame, RACE_BEATS[2], 0.5);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Masthead
        heading="Two writers, one instant"
        claim="Both read nothing, both insert the same code, and only one of them can win."
        tag={copy.tag}
        tone={toneOf(palette, copy.tone)}
      />

      {RACE_STEPS.map((stepItem, i) => {
        const x = CONTENT.left + i * 296;
        const on = fadeIn(frame, stepItem.at * FPS, 12);
        const ring = ringAt(frame, stepItem.at - 0.6, i === 3 ? undefined : stepItem.at + 0.8);
        return (
          <g key={stepItem.tag}>
            <rect
              x={x}
              y={156}
              width={264}
              height={84}
              rx={10}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            <rect
              x={x - 5}
              y={151}
              width={274}
              height={94}
              rx={13}
              fill="none"
              stroke={palette.accent}
              strokeWidth={2}
              opacity={ring * 0.9}
            />
            <text x={x + 16} y={180} fontSize={13} fontWeight={700} fill={palette.textMuted}>
              {stepItem.tag}
            </text>
            <Label x={x + 46} y={175} size={14} anchor="start" color={palette.text}>
              {stepItem.who}
            </Label>
            {/* 20 characters at 14px mono. */}
            <text
              x={x + 16}
              y={206}
              fontSize={14}
              fill={palette.text}
              style={{ fontFamily: MONO_STACK }}
            >
              {stepItem.statement}
            </text>
            <line
              x1={x + 16}
              y1={226}
              x2={x + 150}
              y2={226}
              stroke={palette.border}
              strokeWidth={1.4}
              strokeDasharray="5 4"
              opacity={0.8 * slotEmpty(frame, stepItem.at * FPS)}
            />
            <Label
              x={x + 16}
              y={229}
              size={14}
              weight={650}
              anchor="start"
              color={toneOf(palette, stepItem.tone)}
              opacity={on}
            >
              {stepItem.result}
            </Label>
          </g>
        );
      })}

      <Server x={290} y={300} width={160} label="instance 1" />
      <Server x={290} y={440} width={160} label="instance 2" />
      {/* Both Servers are 160x74 on their centre, so box 1 ends at 337 and its
          "instance 1" caption sits on the baseline at 355. The divider starts
          below the descenders at 362, which also centres the dash run in the
          358..403 gap rather than ruling through the label. */}
      <line
        x1={290}
        y1={362}
        x2={290}
        y2={400}
        stroke={palette.border}
        strokeWidth={1.8}
        strokeDasharray="7 6"
        opacity={shared}
      />
      <Caption
        x={196}
        y={358}
        lines={['no shared memory', 'between the two']}
        size={14}
        anchor="end"
        color={index === 2 ? palette.warn : palette.textMuted}
        lineHeight={1.5}
        opacity={shared}
      />

      {/* The hop to the database is data purple in every other scene; keep it
          purple here so one relationship does not change colour mid-video. */}
      <Arrow
        from={{ x: 374, y: 300 }}
        to={{ x: 724, y: 348 }}
        progress={1}
        color={palette.data}
        opacity={0.75}
      />
      <Arrow
        from={{ x: 374, y: 440 }}
        to={{ x: 724, y: 392 }}
        progress={1}
        color={palette.data}
        opacity={0.75}
      />

      <Label x={800} y={284} size={15} weight={650} color={palette.accent} opacity={arbitrate}>
        {'the only thing both touch'}
      </Label>
      <Database x={800} y={370} width={140} height={118} label="links" />
      {/* 700..900, centred under the 140-wide Database at 800, so the chip
          clears the answer panels at x=920 by 20px. The label measures 174px,
          which leaves 13px of padding: 23 characters is the ceiling here. */}
      <rect
        x={700}
        y={458}
        width={200}
        height={32}
        rx={8}
        fill={withAlpha(palette.data, 0.12)}
        stroke={palette.data}
        strokeWidth={1.6}
      />
      {/* 21 characters at 14px mono. */}
      <text
        x={800}
        y={479}
        textAnchor="middle"
        fontSize={14}
        fill={palette.data}
        style={{ fontFamily: MONO_STACK }}
      >
        {'code text primary key'}
      </text>

      <AnswerSlot
        top={262}
        height={88}
        title="instance 1 gets back"
        result="inserted"
        tone={palette.ok}
        shown={fadeIn(frame, 3.4 * FPS, 12)}
        empty={slotEmpty(frame, 3.4 * FPS)}
      />
      <AnswerSlot
        top={388}
        height={98}
        title="instance 2 gets back"
        result="duplicate key"
        tone={palette.danger}
        note="catch it, retry with a different code"
        shown={refused}
        empty={slotEmpty(frame, RACE_BEATS[1] * FPS)}
      />

      <Band readout={copy.readout} note={copy.note} tone={toneOf(palette, copy.tone)} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 7
 * The closing card: the diagram you now have, and the ledger of what it cost.
 */
const NOW_GAINED = [
  'Links survive a deploy and a restart.',
  'Any instance can serve any request.',
  'One copy to back up, in one place.',
] as const;

const NOW_COST = [
  'A network hop on every request.',
  'A pool to size, on every instance.',
  'Migrations to apply, in order.',
] as const;

function NowScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const rings = [ringAt(frame, 0, 2.6), ringAt(frame, 2.6)];

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Masthead
        heading="What you have now"
        claim="The links outlive the process, and every read crosses a network."
        tag="one hop added"
        tone={palette.accent}
      />

      <Client x={150} y={230} label="client" />
      <Arrow
        from={{ x: 210, y: 230 }}
        to={{ x: 469, y: 230 }}
        progress={1}
        color={palette.client}
        width={2.4}
      />
      <Server x={560} y={230} width={170} label="instance" sublabel="stateless" />
      <Arrow
        from={{ x: 651, y: 230 }}
        to={{ x: 984, y: 230 }}
        progress={1}
        color={palette.data}
        width={2.4}
      />
      <Label x={817} y={210} size={14} weight={650} color={palette.warn}>
        {'a network hop, every request'}
      </Label>
      <Database x={1060} y={230} width={140} height={116} label="links" />

      {(
        [
          {
            key: 'gained',
            x: CONTENT.left,
            title: 'what you gained',
            tone: 'ok' as const,
            lines: NOW_GAINED,
          },
          { key: 'cost', x: 648, title: 'what it cost', tone: 'warn' as const, lines: NOW_COST },
        ] as const
      ).map((panel, i) => (
        <g key={panel.key}>
          <rect
            x={panel.x}
            y={340}
            width={568}
            height={156}
            rx={12}
            fill={palette.surface}
            stroke={toneOf(palette, panel.tone)}
            strokeWidth={1.8}
          />
          <rect
            x={panel.x - 5}
            y={335}
            width={578}
            height={166}
            rx={15}
            fill="none"
            stroke={palette.accent}
            strokeWidth={2}
            opacity={(rings[i] ?? 0) * 0.9}
          />
          <Label
            x={panel.x + 284}
            y={372}
            size={17}
            weight={650}
            color={toneOf(palette, panel.tone)}
          >
            {panel.title}
          </Label>
          {/* 38 characters a line at 17px. */}
          <Caption
            x={panel.x + 284}
            y={406}
            lines={[...panel.lines]}
            size={17}
            color={palette.text}
            lineHeight={1.55}
          />
        </g>
      ))}

      <Band
        readout="links survive"
        note={['Next: measure it, then put a cache in', 'front of the database.']}
        tone={palette.accent}
      />
    </Stage>
  );
}

export default function AddADatabase() {
  return (
    <LessonVideo title={title} eyebrow="Your First System" cues={cues}>
      <Scene from={2.4} durationInSeconds={9.6} name="two-bugs">
        <TwoBugsScene />
      </Scene>

      <Scene from={12} durationInSeconds={16} name="move-out">
        <MoveOutScene />
      </Scene>

      <Scene from={28} durationInSeconds={22} name="pool">
        <PoolScene />
      </Scene>

      <Scene from={50} durationInSeconds={11} name="pool-size">
        <PoolSizeScene />
      </Scene>

      <Scene from={61} durationInSeconds={11.5} name="migrations">
        <MigrationScene />
      </Scene>

      <Scene from={72.5} durationInSeconds={17.5} name="two-writers">
        <RaceScene />
      </Scene>

      <Scene from={90} durationInSeconds={7.2} name="now">
        <NowScene />
      </Scene>
    </LessonVideo>
  );
}
