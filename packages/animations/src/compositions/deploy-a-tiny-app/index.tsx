import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  Client,
  FONT,
  Label,
  LoadBalancer,
  MONO_STACK,
  Packet,
  Region,
  Server,
  Stage,
  easeInOut,
  heldEmphasis,
  packetTravel,
  progress,
  riseIn,
  usePalette,
  withAlpha,
  type Point,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CONTENT, FPS, HEIGHT, WIDTH } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Deploying Your First App';
export const durationInFrames = narrationDuration(cues);
export { cues };

/* ------------------------------------------------------------------ layout
 * Every scene is laid out against CONTENT: a heading on the top line, panels
 * filling the content area, and a readout band holding the bottom of the
 * frame. Nothing is gated on its own narration cue — the whole set is drawn
 * from the scene's first frame and the cue moves the emphasis, which is what
 * keeps the frame composed at every second rather than only at the last one.
 */
const HEADING_Y = CONTENT.top + 18;
const PANEL_TOP = CONTENT.top + 44;
const BAND_HEIGHT = 84;
const BAND_TOP = CONTENT.bottom - BAND_HEIGHT - 4;
const PANEL_BOTTOM = BAND_TOP - 14;
const PANEL_W = CONTENT.right - CONTENT.left;

/** Emphasis keyed to a scene-local cue in seconds, held from frame 0. */
const beat = (frame: number, at: number, rest = 0.45, duration = 16): number =>
  heldEmphasis(frame, at * FPS, rest, duration);

/** Which beat the scene is in, given its cue times in scene-local seconds. */
const beatIndex = (seconds: number, beats: readonly number[]): number =>
  beats.reduce<number>((best, at, i) => (seconds >= at ? i : best), 0);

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

/**
 * The readout band. It is on screen for every frame of every scene and its
 * text changes on the beat, so the bottom of the content area is never empty
 * and each cue still gets something of its own.
 */
function Band({ readout, note, tone }: { readout: string; note: readonly string[]; tone: string }) {
  const palette = usePalette();
  return (
    <g>
      <rect
        x={CONTENT.left}
        y={BAND_TOP}
        width={PANEL_W}
        height={BAND_HEIGHT}
        rx={10}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      {/* 26 characters at 22px is the ceiling before the note's column. */}
      <text
        x={CONTENT.left + 22}
        y={BAND_TOP + BAND_HEIGHT / 2 + 8}
        fontSize={22}
        fontWeight={700}
        fill={tone}
        style={{ fontFamily: MONO_STACK }}
      >
        {readout}
      </text>
      {/* 58 characters a line at 16px, right-aligned, clears the readout. */}
      <Caption
        x={CONTENT.right - 22}
        y={BAND_TOP + 32}
        lines={[...note]}
        size={16}
        anchor="end"
        color={palette.text}
        lineHeight={1.5}
      />
    </g>
  );
}

/** A panel: the surface every scene's content sits on. */
function Panel({
  x,
  y,
  width,
  height,
  accent,
}: {
  x: number;
  y: number;
  width: number;
  height: number;
  accent?: string;
}) {
  const palette = usePalette();
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        rx={12}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      {accent ? <rect x={x} y={y} width={width} height={4} rx={2} fill={accent} /> : null}
    </g>
  );
}

/** The course's blocked-request mark: a cross where the request stops. */
function Blocked({
  x,
  y,
  color,
  size = 11,
  opacity = 1,
}: {
  x: number;
  y: number;
  color: string;
  size?: number;
  opacity?: number;
}) {
  return (
    <path
      d={`M ${x - size} ${y - size} l ${size * 2} ${size * 2} M ${x + size} ${y - size} l ${-size * 2} ${size * 2}`}
      stroke={color}
      strokeWidth={3.5}
      strokeLinecap="round"
      opacity={opacity}
    />
  );
}

/* ------------------------------------------------------------------ scene 1
 * The laptop. One process holding one port, what the app actually is, and the
 * three things that are missing — all drawn at frame 0, with the second cue
 * taking the blocked strangers and the missing column to full emphasis.
 */
const LAPTOP_BEATS = [0, 4.6] as const;

const LAPTOP_BAND = [
  {
    readout: 'one process, one port',
    note: [
      'Your code loaded into memory, holding TCP port 3000',
      'on the one machine already running it.',
    ],
  },
  {
    readout: 'reachable by: you',
    note: [
      'localhost means this machine, the one asking, so',
      "every other laptop's localhost is its own.",
    ],
  },
] as const;

const LAPTOP_FACTS = [
  { label: 'process', value: '48213', late: false },
  { label: 'port', value: ':3000 on 127.0.0.1', late: false },
  { label: 'can reach it', value: 'you', late: true },
  { label: 'restarts it', value: 'nothing', late: true },
  { label: 'name in DNS', value: 'none', late: true },
] as const;

const LAPTOP_MISSING = [
  { claim: 'Nobody else can reach it', note: 'their localhost is their own machine' },
  { claim: 'Nothing restarts it', note: 'close the lid and the process is gone' },
  { claim: 'Nobody has a name for it', note: 'and the address would change anyway' },
] as const;

function LaptopScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const band = LAPTOP_BAND[beatIndex(seconds, LAPTOP_BEATS)] ?? LAPTOP_BAND[0];
  const alone = beat(frame, LAPTOP_BEATS[1], 0.42);

  const pictureBottom = PANEL_TOP + 216;
  const lowerTop = pictureBottom + 16;
  const lowerHeight = PANEL_BOTTOM - lowerTop;
  const rowY = PANEL_TOP + 114;
  const leftW = 572;
  const rightX = CONTENT.left + leftW + 16;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={HEADING_Y} size={FONT.heading} color={palette.textMuted}>
        {'What "it runs on my laptop" actually is'}
      </Label>

      {/* ---- the picture ---- */}
      <Panel x={CONTENT.left} y={PANEL_TOP} width={PANEL_W} height={216} />
      <Label
        x={CONTENT.left + 20}
        y={PANEL_TOP + 26}
        size={15}
        color={palette.textMuted}
        anchor="start"
      >
        {'One process, on one machine'}
      </Label>

      {/* two people who cannot get in */}
      <g opacity={alone}>
        {[rowY - 44, rowY + 40].map((y) => (
          <g key={y}>
            <Client x={146} y={y} width={92} height={58} dimmed />
            <Arrow
              from={{ x: 198, y }}
              to={{ x: 288, y }}
              progress={1}
              color={palette.danger}
              dashed
              head={false}
              opacity={0.85}
            />
            <Blocked x={304} y={y} color={palette.danger} />
          </g>
        ))}
        <Caption x={146} y={PANEL_TOP + 200} lines={['anyone else']} size={14} />
      </g>

      {/* the laptop itself */}
      <Region x={330} y={PANEL_TOP + 36} width={550} height={164} label="your laptop" />
      <Client x={440} y={rowY} width={100} height={72} label="you" />
      <Arrow
        from={{ x: 494, y: rowY }}
        to={{ x: 662, y: rowY }}
        progress={1}
        color={palette.client}
        label="localhost:3000"
      />
      <Server x={745} y={rowY} width={150} height={72} label="your app" sublabel="one process" />

      {/* what exists today, in five lines */}
      <Label x={900} y={PANEL_TOP + 46} size={13} color={palette.textMuted} anchor="start">
        {'the whole system, today'}
      </Label>
      {LAPTOP_FACTS.map((fact, i) => {
        const y = PANEL_TOP + 76 + i * 26;
        return (
          <g key={fact.label} opacity={fact.late ? alone : 1}>
            <Label x={900} y={y} size={14} color={palette.textMuted} anchor="start">
              {fact.label}
            </Label>
            <Label
              x={CONTENT.right - 20}
              y={y}
              size={13}
              color={fact.late ? palette.danger : palette.text}
              anchor="end"
              mono
            >
              {fact.value}
            </Label>
          </g>
        );
      })}

      {/* ---- what the app is ---- */}
      <Panel x={CONTENT.left} y={lowerTop} width={leftW} height={lowerHeight} />
      <Label
        x={CONTENT.left + 20}
        y={lowerTop + 30}
        size={17}
        weight={650}
        color={palette.text}
        anchor="start"
      >
        {'What the app is'}
      </Label>
      {/* 37 characters at 15px is the ceiling before the state box. */}
      <Label
        x={CONTENT.left + 20}
        y={lowerTop + 68}
        size={15}
        color={palette.text}
        anchor="start"
        mono
      >
        {'POST /links  -> {"code":"k3f9x2"}'}
      </Label>
      <Label
        x={CONTENT.left + 20}
        y={lowerTop + 98}
        size={15}
        color={palette.text}
        anchor="start"
        mono
      >
        {'GET  /k3f9x2 -> 301, to the long URL'}
      </Label>
      <Label
        x={CONTENT.left + 20}
        y={lowerTop + 134}
        size={14}
        color={palette.textMuted}
        anchor="start"
      >
        {'Two endpoints, far more reads than writes'}
      </Label>
      <Region
        x={CONTENT.left + 376}
        y={lowerTop + 20}
        width={180}
        height={126}
        label="state"
        color={palette.warn}
      />
      <Caption
        x={CONTENT.left + 466}
        y={lowerTop + 70}
        lines={['code to URL,', 'in this process,', 'in memory']}
        size={14}
        lineHeight={1.5}
      />

      {/* ---- and what is missing ---- */}
      <Panel x={rightX} y={lowerTop} width={CONTENT.right - rightX} height={lowerHeight} />
      <Label
        x={rightX + 20}
        y={lowerTop + 30}
        size={17}
        weight={650}
        color={palette.text}
        anchor="start"
      >
        {'What is missing'}
      </Label>
      {LAPTOP_MISSING.map((row, i) => {
        const y = lowerTop + 68 + i * 40;
        return (
          <g key={row.claim} opacity={alone}>
            {i > 0 ? (
              <line
                x1={rightX + 20}
                y1={y - 22}
                x2={CONTENT.right - 20}
                y2={y - 22}
                stroke={palette.border}
                strokeWidth={1}
              />
            ) : null}
            {/* 25 characters at 16px clears the note's column. */}
            <Label
              x={rightX + 20}
              y={y}
              size={16}
              weight={650}
              color={palette.danger}
              anchor="start"
            >
              {row.claim}
            </Label>
            <Label x={CONTENT.right - 20} y={y} size={14} color={palette.textMuted} anchor="end">
              {row.note}
            </Label>
          </g>
        );
      })}

      <Band readout={band.readout} note={band.note} tone={palette.accent} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2
 * The five parts of a deploy, as five columns that are complete at frame 0.
 * Gated on their own cues they arrived at 5.5, 10.5, 15.5, 20.5 and 25.5
 * seconds, so a thirty-one-second scene opened on a line reading "a deploy is
 * five things" above an empty frame. A ring walks the set instead, and each
 * column carries where that part happens and what goes wrong without it.
 */
const STEP_COLUMNS = 5;
const STEP_W = 220;
const STEP_GAP = (PANEL_W - STEP_COLUMNS * STEP_W) / (STEP_COLUMNS - 1);
const stepX = (i: number): number => CONTENT.left + i * (STEP_W + STEP_GAP);

const STEPS = [
  {
    key: 'build',
    name: 'Build',
    where: 'a build server, once',
    missing: 'The same commit can give different bytes on Tuesday.',
    at: 5.5,
  },
  {
    key: 'artifact',
    name: 'Artifact',
    where: 'an artifact store',
    missing: 'Roll back has nothing to name and nothing to run.',
    at: 10.5,
  },
  {
    key: 'process',
    name: 'Process',
    where: 'the target machine',
    missing: 'It exits in the night and stays exited.',
    at: 15.5,
  },
  {
    key: 'port',
    name: 'Port',
    where: 'inside the instance',
    missing: 'On 127.0.0.1 it is healthy and unreachable.',
    at: 20.5,
  },
  {
    key: 'name',
    name: 'Name',
    where: 'DNS, then the router',
    missing: 'Everyone must use an address that changes.',
    at: 25.5,
  },
] as const;

const DEPLOY_BEATS = [0, 5.5, 10.5, 15.5, 20.5, 25.5] as const;

const DEPLOY_BAND = [
  {
    readout: 'five parts, five places',
    note: ['Every deploy you ever debug is one of these five', 'not happening.'],
    tone: 'accent' as const,
  },
  {
    readout: 'built once',
    note: [
      'Dependencies resolved and pinned on a machine you',
      "control, so Monday's bytes are Tuesday's bytes.",
    ],
    tone: 'compute' as const,
  },
  {
    readout: 'artifact v1.4.0',
    note: [
      'One immutable package you can copy and version, so',
      'a roll back is running the previous one.',
    ],
    tone: 'accent' as const,
  },
  {
    readout: 'kept running',
    note: [
      'systemd on a plain Linux box, the platform supervisor',
      'anywhere else. Be able to say which.',
    ],
    tone: 'compute' as const,
  },
  {
    readout: '0.0.0.0, not 127.0.0.1',
    note: [
      'Bound to its own machine, a process is perfectly',
      'healthy and completely unreachable.',
    ],
    tone: 'ok' as const,
  },
  {
    readout: 'links.example.com',
    note: ['DNS points the name at the router, and the router', 'forwards to the process.'],
    tone: 'route' as const,
  },
] as const;

/** The small drawing inside one step column. Bespoke, so it lives here. */
function StepArt({
  step,
  cx,
  top,
}: {
  step: (typeof STEPS)[number]['key'];
  cx: number;
  top: number;
}) {
  const palette = usePalette();

  if (step === 'build') {
    return (
      <g>
        <rect
          x={cx - 88}
          y={top + 14}
          width={74}
          height={44}
          rx={8}
          fill={palette.surfaceAlt}
          stroke={palette.border}
          strokeWidth={1.4}
        />
        <Label x={cx - 51} y={top + 30} size={12} color={palette.textMuted}>
          {'source'}
        </Label>
        <Label x={cx - 51} y={top + 48} size={12} color={palette.textMuted} mono>
          {'a91f0c'}
        </Label>
        <Arrow
          from={{ x: cx - 10, y: top + 36 }}
          to={{ x: cx + 10, y: top + 36 }}
          progress={1}
          color={palette.border}
          width={1.8}
        />
        <rect
          x={cx + 14}
          y={top + 14}
          width={74}
          height={44}
          rx={8}
          fill={withAlpha(palette.compute, 0.14)}
          stroke={palette.compute}
          strokeWidth={1.6}
        />
        <Label x={cx + 51} y={top + 30} size={12} color={palette.text}>
          {'runnable'}
        </Label>
        <Label x={cx + 51} y={top + 48} size={12} color={palette.compute} mono>
          {'v1.4.0'}
        </Label>
        <Caption x={cx} y={top + 86} lines={['dependencies pinned']} size={13} />
      </g>
    );
  }

  if (step === 'artifact') {
    return (
      <g>
        <rect
          x={cx - 80}
          y={top + 2}
          width={116}
          height={40}
          rx={8}
          fill={palette.surfaceAlt}
          stroke={palette.border}
          strokeWidth={1.4}
        />
        <Label x={cx - 22} y={top + 23} size={13} color={palette.textMuted} mono>
          {'v1.3.0'}
        </Label>
        <rect
          x={cx - 36}
          y={top + 48}
          width={116}
          height={44}
          rx={8}
          fill={withAlpha(palette.accent, 0.16)}
          stroke={palette.accent}
          strokeWidth={1.8}
        />
        <Label x={cx + 22} y={top + 71} size={15} color={palette.accent} mono weight={700}>
          {'v1.4.0'}
        </Label>
        <Caption x={cx} y={top + 110} lines={['roll back means run v1.3.0']} size={12} />
      </g>
    );
  }

  if (step === 'process') {
    return (
      <Server
        x={cx}
        y={top + 44}
        width={132}
        height={58}
        label="one instance"
        sublabel="restarted if it exits"
        status="ok"
      />
    );
  }

  if (step === 'port') {
    return (
      <g>
        <Server x={cx} y={top + 30} width={132} height={54} />
        <rect
          x={cx - 52}
          y={top + 66}
          width={104}
          height={32}
          rx={8}
          fill={withAlpha(palette.ok, 0.16)}
          stroke={palette.ok}
          strokeWidth={1.8}
        />
        <Label x={cx} y={top + 82} size={18} weight={700} color={palette.ok} mono>
          {':8080'}
        </Label>
        <Caption x={cx} y={top + 114} lines={['bound to 0.0.0.0']} size={13} />
      </g>
    );
  }

  return (
    <g>
      <rect
        x={cx - 92}
        y={top + 2}
        width={184}
        height={46}
        rx={8}
        fill={palette.surfaceAlt}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      <Label x={cx} y={top + 18} size={13} color={palette.text} mono>
        {'links.example.com'}
      </Label>
      <Label x={cx} y={top + 36} size={12} color={palette.textMuted} mono>
        {'A  203.0.113.9'}
      </Label>
      <Arrow
        from={{ x: cx, y: top + 52 }}
        to={{ x: cx, y: top + 64 }}
        progress={1}
        color={palette.route}
        width={1.8}
      />
      <LoadBalancer x={cx} y={top + 90} width={96} height={54} />
    </g>
  );
}

function DeployScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const index = beatIndex(seconds, DEPLOY_BEATS);
  const band = DEPLOY_BAND[index] ?? DEPLOY_BAND[0];
  const bandTone =
    band.tone === 'compute'
      ? palette.compute
      : band.tone === 'ok'
        ? palette.ok
        : band.tone === 'route'
          ? palette.route
          : palette.accent;

  const artTop = PANEL_TOP + 80;
  const height = PANEL_BOTTOM - PANEL_TOP;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={HEADING_Y} size={FONT.heading} color={palette.textMuted}>
        {'A deploy is five things, and each one happens somewhere'}
      </Label>

      {STEPS.map((step, i) => {
        const x = stepX(i);
        const cx = x + STEP_W / 2;
        const active = index - 1 === i;
        const ring = active ? progress(frame, step.at * FPS, 14, easeInOut) : 0;
        return (
          <g key={step.key}>
            <Panel x={x} y={PANEL_TOP} width={STEP_W} height={height} accent={palette.accent} />
            <rect
              x={x - 5}
              y={PANEL_TOP - 5}
              width={STEP_W + 10}
              height={height + 10}
              rx={16}
              fill="none"
              stroke={palette.accent}
              strokeWidth={2}
              opacity={ring * 0.9}
            />
            <Label
              x={x + 18}
              y={PANEL_TOP + 32}
              size={13}
              weight={700}
              color={palette.accent}
              anchor="start"
            >
              {`Step ${i + 1}`}
            </Label>
            {/* 10 characters at 21px is the ceiling inside a 220px column. */}
            <Label
              x={x + 18}
              y={PANEL_TOP + 62}
              size={21}
              weight={700}
              color={palette.text}
              anchor="start"
            >
              {step.name}
            </Label>

            <StepArt step={step.key} cx={cx} top={artTop} />

            <line
              x1={x + 16}
              y1={PANEL_TOP + 212}
              x2={x + STEP_W - 16}
              y2={PANEL_TOP + 212}
              stroke={palette.border}
              strokeWidth={1}
            />
            <Label
              x={x + 18}
              y={PANEL_TOP + 236}
              size={13}
              color={palette.textMuted}
              anchor="start"
            >
              {'Happens on'}
            </Label>
            {/* 24 characters at 15px is the ceiling inside a 220px column. */}
            <Caption
              x={x + 18}
              y={PANEL_TOP + 262}
              lines={splitAt(step.where, 24)}
              size={15}
              anchor="start"
              color={palette.text}
              lineHeight={1.4}
            />

            <line
              x1={x + 16}
              y1={PANEL_TOP + 294}
              x2={x + STEP_W - 16}
              y2={PANEL_TOP + 294}
              stroke={palette.border}
              strokeWidth={1}
            />
            <g opacity={beat(frame, step.at, 0.55)}>
              <Label
                x={x + 18}
                y={PANEL_TOP + 318}
                size={13}
                color={palette.textMuted}
                anchor="start"
              >
                {'Leave it out'}
              </Label>
              {/* 26 characters at 14px is the ceiling inside a 220px column. */}
              <Caption
                x={x + 18}
                y={PANEL_TOP + 344}
                lines={splitAt(step.missing, 26)}
                size={14}
                anchor="start"
                color={palette.warn}
                lineHeight={1.45}
              />
            </g>
          </g>
        );
      })}

      <Band readout={band.readout} note={band.note} tone={bandTone} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3
 * One artifact, two environments, and the one thing that never travels with
 * it. Both environments and the secrets strip are drawn from frame 0; the
 * cues raise the config values and then the secrets rule.
 */
const CONFIG_BEATS = [0, 6, 12] as const;

const CONFIG_BAND = [
  {
    readout: 'one artifact, two places',
    note: [
      'Promote the exact bytes you tested, rather than',
      'rebuilding on the server and hoping.',
    ],
    tone: 'accent' as const,
  },
  {
    readout: 'config at start-up',
    note: [
      'The database address, the log level, a feature flag,',
      'a key: all supplied from outside the artifact.',
    ],
    tone: 'warn' as const,
  },
  {
    readout: 'rotate, not delete',
    note: [
      'A repository is a thing that gets copied, and',
      'deleting the line later does not remove it.',
    ],
    tone: 'danger' as const,
  },
] as const;

const ENVIRONMENTS = [
  {
    key: 'staging',
    name: 'Staging',
    vars: [
      { name: 'DATABASE_URL=', value: 'db.staging.internal' },
      { name: 'LOG_LEVEL=', value: 'debug' },
      { name: 'RATE_LIMIT=', value: 'off' },
    ],
  },
  {
    key: 'production',
    name: 'Production',
    vars: [
      { name: 'DATABASE_URL=', value: 'db.prod.internal' },
      { name: 'LOG_LEVEL=', value: 'info' },
      { name: 'RATE_LIMIT=', value: '120/min' },
    ],
  },
] as const;

/** One `NAME=value` line: the name muted, the value in the config colour. */
function EnvLine({
  x,
  y,
  name,
  value,
  valueColor,
}: {
  x: number;
  y: number;
  name: string;
  value: string;
  valueColor?: string;
}) {
  const palette = usePalette();
  return (
    <text x={x} y={y} fontSize={15} fill={palette.textMuted} style={{ fontFamily: MONO_STACK }}>
      {name}
      <tspan fill={valueColor ?? palette.warn}>{value}</tspan>
    </text>
  );
}

function ConfigScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const index = beatIndex(seconds, CONFIG_BEATS);
  const band = CONFIG_BAND[index] ?? CONFIG_BAND[0];
  const bandTone =
    band.tone === 'warn' ? palette.warn : band.tone === 'danger' ? palette.danger : palette.accent;

  const envTop = PANEL_TOP + 96;
  const envHeight = 224;
  const envW = (PANEL_W - 16) / 2;
  const secretsTop = envTop + envHeight + 16;
  const config = beat(frame, CONFIG_BEATS[1], 0.5);
  const secrets = beat(frame, CONFIG_BEATS[2], 0.5);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={HEADING_Y} size={FONT.heading} color={palette.textMuted}>
        {'The same artifact, in two environments'}
      </Label>

      {/* ---- the artifact that both of them run ---- */}
      <Panel x={CONTENT.left} y={PANEL_TOP} width={PANEL_W} height={64} accent={palette.accent} />
      <Label
        x={CONTENT.left + 22}
        y={PANEL_TOP + 26}
        size={13}
        weight={700}
        color={palette.accent}
        anchor="start"
      >
        {'Step 2'}
      </Label>
      <Label
        x={CONTENT.left + 22}
        y={PANEL_TOP + 48}
        size={20}
        weight={700}
        color={palette.text}
        anchor="start"
      >
        {'artifact v1.4.0'}
      </Label>
      <Label x={CONTENT.centreX} y={PANEL_TOP + 38} size={15} color={palette.textMuted}>
        {'the exact bytes you tested, promoted rather than rebuilt'}
      </Label>
      <Label
        x={CONTENT.right - 22}
        y={PANEL_TOP + 38}
        size={14}
        color={palette.textMuted}
        anchor="end"
        mono
      >
        {'sha256:9f2c4e1b'}
      </Label>

      {ENVIRONMENTS.map((env, i) => {
        const x = CONTENT.left + i * (envW + 16);
        const cx = x + envW / 2;
        return (
          <g key={env.key}>
            <Arrow
              from={{ x: cx, y: PANEL_TOP + 68 }}
              to={{ x: cx, y: envTop - 6 }}
              progress={1}
              color={palette.accent}
              opacity={0.85}
            />
            <Panel x={x} y={envTop} width={envW} height={envHeight} />
            <Label
              x={x + 20}
              y={envTop + 30}
              size={19}
              weight={700}
              color={palette.text}
              anchor="start"
            >
              {env.name}
            </Label>
            <Label x={x + envW - 20} y={envTop + 30} size={14} color={palette.accent} anchor="end">
              {'same bytes, v1.4.0'}
            </Label>
            <Server
              x={x + 110}
              y={envTop + 114}
              width={140}
              height={64}
              label="one instance"
              sublabel="started with its own config"
            />
            {env.vars.map((line, j) => (
              <EnvLine
                key={line.name}
                x={x + 220}
                y={envTop + 72 + j * 34}
                name={line.name}
                value={line.value}
              />
            ))}
            <g opacity={config}>
              <EnvLine
                x={x + 220}
                y={envTop + 174}
                name={'API_KEY='}
                value={'(from the secret store)'}
                valueColor={palette.danger}
              />
            </g>
            <Caption
              x={x + 220}
              y={envTop + 206}
              lines={['supplied at start-up, from outside the artifact']}
              size={13}
              anchor="start"
            />
          </g>
        );
      })}

      {/* ---- the one value that never travels with the artifact ---- */}
      <g opacity={secrets}>
        <rect
          x={CONTENT.left}
          y={secretsTop}
          width={PANEL_W}
          height={PANEL_BOTTOM - secretsTop}
          rx={12}
          fill={palette.surface}
          stroke={palette.danger}
          strokeWidth={1.8}
        />
        <Label
          x={CONTENT.left + 22}
          y={secretsTop + 38}
          size={18}
          weight={700}
          color={palette.warn}
          anchor="start"
          mono
        >
          {'API_KEY'}
        </Label>
        <Label
          x={CONTENT.left + 118}
          y={secretsTop + 38}
          size={18}
          weight={700}
          color={palette.danger}
          anchor="start"
        >
          {'never comes from the repository'}
        </Label>
        <Caption
          x={CONTENT.right - 22}
          y={secretsTop + 26}
          lines={[
            'A clone is a copy, and so is a fork, a CI log and a laptop.',
            'Git remembers: a key once committed is rotated, not deleted.',
          ]}
          size={14}
          anchor="end"
          color={palette.text}
          lineHeight={1.6}
        />
      </g>

      <Band readout={band.readout} note={band.note} tone={bandTone} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4
 * The two checks on the left, the router asking them on the right. Both are
 * complete at frame 0: the probes run from the first frame and the second cue
 * brings the verdicts, which is the only thing that genuinely arrives here.
 */
const HEALTH_BEATS = [0, 6] as const;

const HEALTH_BAND = [
  {
    readout: 'GET /healthz',
    note: [
      'A running process is not a working one. From outside',
      'the two look identical until you ask it a question.',
    ],
    tone: 'ok' as const,
  },
  {
    readout: 'out of rotation',
    note: [
      'The router stops sending it traffic and leaves it',
      'running, because a restart would not help.',
    ],
    tone: 'danger' as const,
  },
] as const;

const CHECKS = [
  {
    key: 'liveness',
    name: 'Liveness',
    question: '"is this process wedged?"',
    asks: 'the supervisor',
    fails: 'it restarts the instance',
    tone: 'warn' as const,
  },
  {
    key: 'readiness',
    name: 'Readiness',
    question: '"can it serve a request right now?"',
    asks: 'the router',
    fails: 'traffic stops, the process stays',
    tone: 'ok' as const,
  },
] as const;

/**
 * Scene-local seconds a probe leaves the router, one every two seconds to
 * match the policy card. The verdict lands at HEALTH_BEATS[1] = 6s, so three
 * probes have already made the trip to instance 2 and gone unanswered by the
 * time it drops out — which is what "out after 3 misses" claims. The probes
 * after the verdict keep the router asking, which is what "back after 1 pass"
 * is waiting for.
 */
const PROBE_STARTS = [0.3, 2.3, 4.3, 6.3, 8.3, 10.3] as const;

const PROBE_POLICY = [
  { label: 'every', value: '2s' },
  { label: 'timeout', value: '1s' },
  { label: 'out after', value: '3 misses' },
  { label: 'back after', value: '1 pass' },
] as const;

function HealthScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const index = beatIndex(seconds, HEALTH_BEATS);
  const band = HEALTH_BAND[index] ?? HEALTH_BAND[0];
  const verdict = HEALTH_BEATS[1] * FPS;

  const leftW = 536;
  const rightX = CONTENT.left + leftW + 16;
  const routerX = 700;
  const routerY = PANEL_TOP + 158;
  const instanceX = 960;
  // The policy card sits under the router, whose probe it describes. It used
  // to sit between the two instance verdicts, where it read as part of one of
  // them, and this corner of the panel was dark on every frame instead.
  const policyX = rightX + 20;
  const policyY = PANEL_TOP + 228;
  // 164 wide keeps the card's top-right corner clear of the probe packet
  // running down the instance-2 arrow, which crosses x = 800 at y = 298.
  const policyW = 164;
  const policyH = 116;
  const instances = [
    { key: 'one', y: PANEL_TOP + 80, label: 'instance 1', healthy: true },
    { key: 'two', y: PANEL_TOP + 270, label: 'instance 2', healthy: false },
  ] as const;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={HEADING_Y} size={FONT.heading} color={palette.textMuted}>
        {'GET /healthz, every few seconds'}
      </Label>

      {/* ---- the two checks ---- */}
      <Panel x={CONTENT.left} y={PANEL_TOP} width={leftW} height={PANEL_BOTTOM - PANEL_TOP} />
      <Label
        x={CONTENT.left + 20}
        y={PANEL_TOP + 34}
        size={17}
        weight={650}
        color={palette.text}
        anchor="start"
      >
        {'Two checks, two different answers'}
      </Label>
      {CHECKS.map((check, i) => {
        const y = PANEL_TOP + 52 + i * 176;
        const tone = check.tone === 'warn' ? palette.warn : palette.ok;
        return (
          <g key={check.key}>
            <rect
              x={CONTENT.left + 16}
              y={y}
              width={leftW - 32}
              height={160}
              rx={10}
              fill={palette.surfaceAlt}
              stroke={palette.border}
              strokeWidth={1.3}
            />
            <rect x={CONTENT.left + 16} y={y} width={4} height={160} rx={2} fill={tone} />
            <Label
              x={CONTENT.left + 40}
              y={y + 34}
              size={20}
              weight={700}
              color={palette.text}
              anchor="start"
            >
              {check.name}
            </Label>
            {/* 35 characters at 16px is the ceiling inside this card. */}
            <Label x={CONTENT.left + 40} y={y + 66} size={16} color={tone} anchor="start">
              {check.question}
            </Label>
            <line
              x1={CONTENT.left + 40}
              y1={y + 88}
              x2={CONTENT.left + leftW - 48}
              y2={y + 88}
              stroke={palette.border}
              strokeWidth={1}
            />
            {[
              { label: 'Who asks', value: check.asks },
              { label: 'If it fails', value: check.fails },
            ].map((row, r) => (
              <g key={row.label}>
                <Label
                  x={CONTENT.left + 40}
                  y={y + 112 + r * 28}
                  size={13}
                  color={palette.textMuted}
                  anchor="start"
                >
                  {row.label}
                </Label>
                <Label
                  x={CONTENT.left + leftW - 48}
                  y={y + 112 + r * 28}
                  size={15}
                  color={palette.text}
                  anchor="end"
                >
                  {row.value}
                </Label>
              </g>
            ))}
          </g>
        );
      })}

      {/* ---- the router asking them ---- */}
      <Panel
        x={rightX}
        y={PANEL_TOP}
        width={CONTENT.right - rightX}
        height={PANEL_BOTTOM - PANEL_TOP}
      />
      <Label
        x={rightX + 20}
        y={PANEL_TOP + 34}
        size={17}
        weight={650}
        color={palette.text}
        anchor="start"
      >
        {'What the router does with the answer'}
      </Label>

      <LoadBalancer x={routerX} y={routerY} label="router" />
      <Label
        x={routerX + 120}
        y={routerY + 6}
        size={14}
        color={palette.textMuted}
        anchor="start"
        mono
      >
        {'GET /healthz'}
      </Label>

      {instances.map((instance, i) => {
        const failed = !instance.healthy && frame >= verdict;
        const path: Point[] = [
          { x: routerX + 62, y: routerY },
          { x: 868, y: instance.y },
          { x: 881, y: instance.y },
        ];
        const probes = PROBE_STARTS.map((at) =>
          packetTravel(frame, (at + i * 0.3) * FPS, 24, path),
        );
        return (
          <g key={instance.key}>
            <Arrow
              from={path[0] as Point}
              to={path[2] as Point}
              via={[path[1] as Point]}
              progress={1}
              color={failed ? palette.danger : palette.route}
              dashed={failed}
              opacity={failed ? 0.6 : 0.9}
            />
            {/*
             * Indigo is the routing colour, so an indigo packet on the failed
             * arrow reads as the traffic the band says has just stopped. From
             * the verdict on, the probes down that arrow go muted: the router
             * is still asking — that is what "back after 1 pass" waits for —
             * but it is a health check, not a request being served.
             */}
            {probes.map((probe, k) =>
              probe.visible ? (
                <Packet
                  key={k}
                  at={probe.point}
                  size={15}
                  color={failed ? palette.textMuted : palette.route}
                  trail={16}
                />
              ) : null,
            )}
            <Server
              x={instanceX}
              y={instance.y}
              width={150}
              height={74}
              label={instance.label}
              status={failed ? 'danger' : frame >= verdict ? 'ok' : 'idle'}
              dimmed={failed}
            />
            <g opacity={progress(frame, verdict + i * 6, 14, easeInOut)}>
              <text
                x={instanceX + 90}
                y={instance.y + 7}
                fontSize={20}
                fontWeight={700}
                fill={instance.healthy ? palette.ok : palette.danger}
                style={{ fontFamily: MONO_STACK }}
              >
                {instance.healthy ? '200 OK' : 'no answer'}
              </text>
              <Caption
                x={instanceX + 90}
                y={instance.y + 34}
                lines={instance.healthy ? ['keeps its traffic'] : ['out of rotation']}
                size={15}
                anchor="start"
              />
            </g>
          </g>
        );
      })}

      {/* the policy the probe runs under: on screen for the whole scene */}
      <rect
        x={policyX}
        y={policyY}
        width={policyW}
        height={policyH}
        rx={10}
        fill={palette.surfaceAlt}
        stroke={palette.border}
        strokeWidth={1.3}
      />
      <Label x={policyX + 16} y={policyY + 20} size={13} color={palette.textMuted} anchor="start">
        {'probe policy'}
      </Label>
      {PROBE_POLICY.map((row, i) => (
        <g key={row.label}>
          <Label
            x={policyX + 16}
            y={policyY + 44 + i * 20}
            size={12}
            color={palette.textMuted}
            anchor="start"
          >
            {row.label}
          </Label>
          <Label
            x={policyX + policyW - 16}
            y={policyY + 44 + i * 20}
            size={12}
            color={palette.text}
            anchor="end"
            mono
          >
            {row.value}
          </Label>
        </g>
      ))}

      {/* 67 characters at 13px is the ceiling across this panel. */}
      <Caption
        x={rightX + 20}
        y={PANEL_BOTTOM - 34}
        lines={[
          'Written badly: a static handler proves only the process is up.',
          'Checking every dependency turns a blip into a total outage.',
        ]}
        size={13}
        anchor="start"
        color={palette.warn}
        lineHeight={1.6}
      />

      <Band
        readout={band.readout}
        note={band.note}
        tone={band.tone === 'ok' ? palette.ok : palette.danger}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5
 * The closing card: what the deploy bought, and the hole the next lesson
 * fills. One cue, one picture, no assembly.
 */
function NowScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const { opacity, dy } = riseIn(frame, 0, 18, 14);
  const rowY = CONTENT.centreY - 60;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={HEADING_Y} size={FONT.heading} color={palette.textMuted}>
        {'What you have now'}
      </Label>

      <g opacity={opacity} transform={`translate(0 ${dy})`}>
        <Region x={782} y={rowY - 70} width={300} height={170} label="state" color={palette.warn} />
        <Client x={CONTENT.left + 176} y={rowY} width={120} height={84} label="a stranger" />
        <Arrow
          from={{ x: CONTENT.left + 240, y: rowY }}
          to={{ x: 496, y: rowY }}
          progress={1}
          color={palette.client}
          width={2.4}
          label="links.example.com"
        />
        <LoadBalancer x={560} y={rowY} label="router" />
        <Arrow
          from={{ x: 622, y: rowY }}
          to={{ x: 806, y: rowY }}
          progress={1}
          color={palette.route}
          width={2.4}
        />
        <Server x={900} y={rowY} width={160} height={84} label="one instance" sublabel=":8080" />
      </g>

      <Caption
        x={CONTENT.centreX}
        y={CONTENT.centreY + 96}
        lines={[
          'Every short link lives in this one process, in memory,',
          'so it lives exactly as long as the process does.',
        ]}
        size={22}
        color={palette.text}
        lineHeight={1.5}
      />
      <rect
        x={CONTENT.centreX - 38}
        y={CONTENT.bottom - 104}
        width={76}
        height={3}
        rx={2}
        fill={palette.accent}
        opacity={progress(frame, 14, 16, easeInOut)}
      />
      <Label
        x={CONTENT.centreX}
        y={CONTENT.bottom - 56}
        size={26}
        weight={700}
        color={palette.accent}
        opacity={progress(frame, 20, 16, easeInOut)}
      >
        {'Next: move the state out'}
      </Label>
    </Stage>
  );
}

export default function DeployATinyApp() {
  return (
    <LessonVideo title={title} eyebrow="Your First System" cues={cues}>
      <Scene from={2.4} durationInSeconds={9.6} name="laptop">
        <LaptopScene />
      </Scene>

      <Scene from={12} durationInSeconds={31} name="deploy">
        <DeployScene />
      </Scene>

      <Scene from={43} durationInSeconds={18} name="config">
        <ConfigScene />
      </Scene>

      <Scene from={61} durationInSeconds={12} name="health">
        <HealthScene />
      </Scene>

      <Scene from={73} durationInSeconds={8.2} name="now">
        <NowScene />
      </Scene>
    </LessonVideo>
  );
}
