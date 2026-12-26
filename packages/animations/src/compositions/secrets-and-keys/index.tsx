import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  Database,
  FONT,
  Label,
  Region,
  Stage,
  heldEmphasis,
  usePalette,
  withAlpha,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CONTENT, FPS, HEIGHT, WIDTH } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Secrets Management and Key Rotation';
export const durationInFrames = narrationDuration(cues);
export { cues };

const beat = (frame: number, at: number, rest = 0.45, duration = 15) =>
  heldEmphasis(frame, at * FPS, rest, duration);

/* ------------------------------------------------------------------ scene 1 */

/** Where a committed password still is after the commit that removed it. */
const COPIES = [
  'The git history',
  'Every clone',
  'Every fork',
  'CI caches',
  'Developer laptops',
  'The removal commit',
] as const;

function CommittedScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const COPIES_BEAT = 6.1;
  const SIGNPOST = 12.6;

  const copies = beat(frame, COPIES_BEAT, 0.42, 16);
  const signpost = beat(frame, SIGNPOST, 0, 16);

  const dotX = (i: number) => 150 + i * 124;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 16} size={FONT.heading} color={palette.textMuted}>
        {'One password, two commits'}
      </Label>

      {/* The history. */}
      <line x1={120} y1={190} x2={1160} y2={190} stroke={palette.border} strokeWidth={2} />
      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => {
        const marked = i === 1 || i === 6;
        const colour = i === 1 ? palette.danger : i === 6 ? palette.ok : palette.textMuted;
        return (
          <circle
            key={i}
            cx={dotX(i)}
            cy={190}
            r={marked ? 12 : 6}
            fill={marked ? colour : palette.surfaceAlt}
            stroke={colour}
            strokeWidth={marked ? 2.4 : 1.6}
          />
        );
      })}
      <Caption
        x={dotX(1)}
        y={136}
        lines={['2019', 'password committed']}
        size={18}
        color={palette.danger}
        lineHeight={1.4}
      />
      <Caption
        x={dotX(6)}
        y={228}
        lines={['2020', 'password removed']}
        size={18}
        color={palette.ok}
        lineHeight={1.4}
      />

      {/* Everywhere the value still is. Drawn complete from the first frame;
          the cue moves the emphasis rather than delivering the squares. */}
      {COPIES.map((text, i) => {
        const col = i % 3;
        const rowIndex = Math.floor(i / 3);
        const x = 120 + col * 360;
        const y = 310 + rowIndex * 110;
        const last = i === COPIES.length - 1;
        const tone = last && signpost > 0.4 ? palette.danger : palette.textMuted;
        return (
          <g key={text} opacity={last ? Math.max(copies, signpost) : copies}>
            <rect
              x={x}
              y={y}
              width={320}
              height={82}
              rx={10}
              fill={last && signpost > 0.4 ? withAlpha(palette.danger, 0.14) : palette.surface}
              stroke={tone}
              strokeWidth={last && signpost > 0.4 ? 2 : 1.4}
            />
            <Label
              x={x + 160}
              y={last ? y + 32 : y + 44}
              size={21}
              weight={600}
              color={last && signpost > 0.4 ? palette.danger : palette.text}
            >
              {text}
            </Label>
            {last ? (
              <Label x={x + 160} y={y + 58} size={16} color={palette.danger} opacity={signpost}>
                {'points straight at the line'}
              </Label>
            ) : null}
          </g>
        );
      })}

      <Label
        x={CONTENT.centreX}
        y={566}
        size={22}
        weight={600}
        color={palette.danger}
        opacity={0.35 + 0.65 * signpost}
      >
        {'Deleting it changes nothing. Rotating it does.'}
      </Label>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2 */

interface Arrangement {
  where: string;
  copies: string;
  validFor: string;
  /** 0..1, how far the exposure bar runs. */
  exposure: number;
  tone: 'bad' | 'warn' | 'ok';
}

const LADDER: readonly Arrangement[] = [
  {
    where: 'In the code',
    copies: 'Every clone, forever',
    validFor: 'Until rotated',
    exposure: 1,
    tone: 'bad',
  },
  {
    where: 'A config file on the host',
    copies: 'Every host and backup',
    validFor: 'Until rotated',
    exposure: 0.78,
    tone: 'bad',
  },
  {
    where: 'An environment variable',
    copies: 'The process and its children',
    validFor: 'Until rotated',
    exposure: 0.54,
    tone: 'warn',
  },
  {
    where: 'Fetched from a secret manager',
    copies: 'One process, in memory',
    validFor: 'Until rotated',
    exposure: 0.32,
    tone: 'warn',
  },
  {
    where: 'Issued on demand',
    copies: 'One process, in memory',
    validFor: 'One hour',
    exposure: 0.1,
    tone: 'ok',
  },
];

function LadderScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const AT = [0, 6.5, 13.0, 19.5];
  let step = 0;
  AT.forEach((at, i) => {
    if (seconds >= at) step = i;
  });

  // Which row the focus ring sits on at each beat.
  const focus = [-1, -1, 2, 4][step] as number;
  const columns = beat(frame, AT[1] as number, 0.4, 16);

  const rowY = (i: number) => 196 + i * 68;
  const toneColour = (tone: Arrangement['tone']) =>
    tone === 'bad' ? palette.danger : tone === 'warn' ? palette.warn : palette.ok;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 16} size={FONT.heading} color={palette.textMuted}>
        {'Not how well it is hidden'}
      </Label>

      <Label x={110} y={142} size={17} weight={600} anchor="start" color={palette.textMuted}>
        {'Where it lives'}
      </Label>
      <Label
        x={624}
        y={142}
        size={17}
        weight={600}
        anchor="start"
        color={palette.textMuted}
        opacity={columns}
      >
        {'How many copies'}
      </Label>
      <Label
        x={1000}
        y={142}
        size={17}
        weight={600}
        anchor="start"
        color={palette.textMuted}
        opacity={columns}
      >
        {'Valid for'}
      </Label>
      <line x1={92} y1={160} x2={1188} y2={160} stroke={palette.border} strokeWidth={1.4} />

      {LADDER.map((row, i) => {
        const tone = toneColour(row.tone);
        const lit = focus < 0 ? 1 : focus === i ? 1 : 0.5;
        return (
          <g key={row.where} opacity={lit}>
            {focus === i ? (
              <rect
                x={92}
                y={rowY(i) - 28}
                width={1096}
                height={56}
                rx={9}
                fill={withAlpha(tone, 0.12)}
                stroke={tone}
                strokeWidth={1.8}
              />
            ) : null}
            {/* The exposure bar, which is the column the lesson is about. */}
            <rect
              x={110}
              y={rowY(i) + 14}
              width={476 * row.exposure}
              height={7}
              rx={3.5}
              fill={tone}
              opacity={0.55}
            />
            <Label
              x={110}
              y={rowY(i) - 6}
              size={20}
              weight={600}
              anchor="start"
              color={palette.text}
            >
              {row.where}
            </Label>
            <Label
              x={624}
              y={rowY(i)}
              size={19}
              anchor="start"
              color={palette.text}
              opacity={columns}
            >
              {row.copies}
            </Label>
            <Label
              x={1000}
              y={rowY(i)}
              size={19}
              weight={row.tone === 'ok' ? 700 : 400}
              anchor="start"
              color={row.tone === 'ok' ? palette.ok : palette.textMuted}
              opacity={columns}
            >
              {row.validFor}
            </Label>
          </g>
        );
      })}

      <Label
        x={CONTENT.centreX}
        y={566}
        size={21}
        weight={600}
        color={focus === 4 ? palette.ok : palette.textMuted}
      >
        {'Only the last row changes the third column.'}
      </Label>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3 */

const STEPS = [
  'Issue the second key',
  'Roll consumers over',
  'Watch until zero',
  'Revoke the old one',
] as const;

const ROTATION_NOTE = [
  'Every consumer has to have restarted before any of them calls with the old value.',
  'Both keys are accepted. Nothing has moved yet, and nothing is broken.',
  'Deploys move at the pace deploys move. The old key keeps working throughout.',
  'Zero for longer than your longest cache or connection lifetime.',
  'Now the window is closed — and you measured it rather than guessing.',
] as const;

function RotationScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const AT = [0, 6.5, 13.0, 19.5, 26.0];
  let step = 0;
  AT.forEach((at, i) => {
    if (seconds >= at) step = i;
  });

  const naive = step === 0 ? 1 : 0.4;

  // Chart frame.
  const CX0 = 470;
  const CX1 = 1160;
  const BASE = 404;
  const TOP = 168;
  const atX = (t: number) => CX0 + (CX1 - CX0) * t;
  const atY = (v: number) => BASE - (BASE - TOP) * v;

  const oldKey = `${atX(0)},${atY(1)} ${atX(0.22)},${atY(1)} ${atX(0.7)},${atY(0.04)} ${atX(1)},${atY(0.04)}`;
  const newKey = `${atX(0)},${atY(0)} ${atX(0.22)},${atY(0)} ${atX(0.7)},${atY(0.96)} ${atX(1)},${atY(0.96)}`;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'Rotation without an outage'}
      </Label>

      {/* The naive version, kept on screen as the thing being improved on. */}
      <g opacity={naive}>
        <rect
          x={92}
          y={120}
          width={330}
          height={300}
          rx={12}
          fill={palette.surface}
          stroke={step === 0 ? palette.danger : palette.border}
          strokeWidth={step === 0 ? 2 : 1.4}
        />
        <Label x={116} y={152} size={20} weight={700} anchor="start" color={palette.danger}>
          {'One switch'}
        </Label>
        <polyline
          points={`128,200 236,200 238,330 400,330`}
          fill="none"
          stroke={palette.danger}
          strokeWidth={2.4}
        />
        <rect x={238} y={200} width={162} height={130} fill={withAlpha(palette.danger, 0.16)} />
        <Label x={320} y={266} size={19} weight={700} color={palette.danger} mono>
          {'401'}
        </Label>
        <Caption
          x={116}
          y={366}
          lines={['Every consumer must already', 'have restarted. Some have not.']}
          size={17}
          anchor="start"
          color={palette.textMuted}
          lineHeight={1.45}
        />
      </g>

      {/* Two keys accepted at once. The whole chart is drawn from frame 0 and
          the beats move the emphasis along it. */}
      <line x1={CX0} y1={BASE} x2={CX1} y2={BASE} stroke={palette.border} strokeWidth={1.6} />
      <line x1={CX0} y1={TOP - 14} x2={CX0} y2={BASE} stroke={palette.border} strokeWidth={1.6} />

      <g opacity={step >= 3 ? 1 : 0.25}>
        <rect
          x={atX(0.72)}
          y={TOP - 14}
          width={atX(0.94) - atX(0.72)}
          height={BASE - TOP + 14}
          fill={withAlpha(palette.accent, 0.14)}
        />
        <Label x={(atX(0.72) + atX(0.94)) / 2} y={300} size={16} color={palette.accent}>
          {'watch window'}
        </Label>
      </g>

      <polyline points={oldKey} fill="none" stroke={palette.danger} strokeWidth={3} />
      <polyline points={newKey} fill="none" stroke={palette.ok} strokeWidth={3} />
      <Label
        x={atX(0.06)}
        y={atY(1) - 20}
        size={17}
        weight={600}
        anchor="start"
        color={palette.danger}
      >
        {'old key'}
      </Label>
      <Label
        x={atX(0.84)}
        y={atY(0.96) - 20}
        size={17}
        weight={600}
        anchor="start"
        color={palette.ok}
      >
        {'new key'}
      </Label>

      <g opacity={step >= 4 ? 1 : 0.2}>
        <line
          x1={atX(0.94)}
          y1={TOP - 14}
          x2={atX(0.94)}
          y2={BASE + 10}
          stroke={palette.text}
          strokeWidth={2}
        />
        <Label
          x={atX(0.94) - 8}
          y={BASE + 28}
          size={16}
          weight={600}
          anchor="end"
          color={palette.text}
        >
          {'revoke'}
        </Label>
      </g>
      <Label x={CX1} y={BASE + 28} size={15} anchor="end" color={palette.textMuted}>
        {'time'}
      </Label>

      {/* The four steps, present from frame 0, lit as they come round. */}
      {STEPS.map((label, i) => {
        const w = 264;
        const x = 92 + i * (w + 16);
        const active = step === i + 1;
        return (
          <g key={label} opacity={active ? 1 : 0.5}>
            <rect
              x={x}
              y={452}
              width={w}
              height={66}
              rx={10}
              fill={active ? withAlpha(palette.accent, 0.14) : palette.surface}
              stroke={active ? palette.accent : palette.border}
              strokeWidth={active ? 2 : 1.4}
            />
            <Label
              x={x + 20}
              y={485}
              size={21}
              weight={700}
              anchor="start"
              color={active ? palette.accent : palette.textMuted}
              mono
            >
              {String(i + 1)}
            </Label>
            {/* 22 characters is the ceiling at this size inside 264px. */}
            <Label x={x + 46} y={485} size={17} anchor="start" color={palette.text}>
              {label}
            </Label>
          </g>
        );
      })}

      <Label x={CONTENT.centreX} y={556} size={19} color={palette.text}>
        {ROTATION_NOTE[step] as string}
      </Label>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4 */

const ENVELOPE_POINTS = [
  {
    heading: 'The key that never moves',
    body: [
      'The key encryption key stays inside',
      'the management service. Nothing',
      'else has to be guarded that hard.',
    ],
  },
  {
    heading: 'Cheap rotation',
    body: [
      'Rotating it re-encrypts three small',
      'keys. The terabytes underneath are',
      'never read or rewritten.',
    ],
  },
  {
    heading: 'A small blast radius',
    body: [
      'A leaked data key costs you one',
      'object. The rest of the store is',
      'encrypted under different keys.',
    ],
  },
] as const;

function EnvelopeScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const AT = [0, 6.5, 13.0];
  let step = 0;
  AT.forEach((at, i) => {
    if (seconds >= at) step = i;
  });

  const dekX = [175, 355, 535];

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'A key for every object, and one key above them'}
      </Label>

      {/* A management service boundary is a hard edge, so it is solid (D-030).
          The name is drawn below at 14px rather than as Region's 12px corner
          caption, because it names the thing the scene is about. */}
      <Region x={90} y={112} width={530} height={108} color={palette.cache} solid />
      <Label x={112} y={134} size={14} weight={600} anchor="start" color={palette.cache}>
        {'Key management service'}
      </Label>
      <rect
        x={205}
        y={152}
        width={300}
        height={52}
        rx={8}
        fill={withAlpha(palette.cache, 0.2)}
        stroke={palette.cache}
        strokeWidth={1.8}
      />
      <Label x={355} y={178} size={20} weight={700} color={palette.text} mono>
        {'KEK'}
      </Label>

      {dekX.map((x, i) => (
        <g key={x}>
          <Arrow
            from={{ x: 355, y: 222 }}
            to={{ x, y: 282 }}
            color={palette.cache}
            width={1.8}
            opacity={step === 0 ? 1 : 0.6}
          />
          <rect
            x={x - 76}
            y={284}
            width={152}
            height={46}
            rx={8}
            fill={withAlpha(palette.data, 0.16)}
            stroke={palette.data}
            strokeWidth={1.6}
          />
          <Label x={x} y={307} size={17} weight={600} color={palette.text} mono>
            {`DEK ${i + 1}`}
          </Label>
          <Arrow
            from={{ x, y: 332 }}
            to={{ x, y: 384 }}
            color={palette.data}
            width={1.8}
            opacity={0.8}
          />
          <Database
            x={x}
            y={434}
            width={132}
            height={92}
            label={`object ${i + 1}`}
            status={step === 2 && i === 1 ? 'danger' : undefined}
          />
        </g>
      ))}
      {/* Right of the KEK-to-DEK-3 arrow, not on it: across this label's glyph
          band (y 240-254) that line runs x 409-451, so the word starts at 472. */}
      <Label x={472} y={250} size={15} anchor="start" color={palette.cache}>
        {'wraps'}
      </Label>
      <Label x={355} y={540} size={17} color={palette.textMuted}>
        {'ciphertext, with its wrapped key beside it'}
      </Label>

      {/* What the hierarchy buys, one card per beat, all three on screen. */}
      {ENVELOPE_POINTS.map((point, i) => {
        const active = step === i;
        const y = 120 + i * 152;
        return (
          <g key={point.heading} opacity={active ? 1 : 0.46}>
            <rect
              x={660}
              y={y}
              width={530}
              height={134}
              rx={11}
              fill={active ? withAlpha(palette.accent, 0.1) : palette.surface}
              stroke={active ? palette.accent : palette.border}
              strokeWidth={active ? 2 : 1.4}
            />
            <Label
              x={686}
              y={y + 34}
              size={21}
              weight={700}
              anchor="start"
              color={active ? palette.accent : palette.text}
            >
              {point.heading}
            </Label>
            <Caption
              x={686}
              y={y + 66}
              lines={[...point.body]}
              size={17}
              anchor="start"
              color={palette.text}
              lineHeight={1.45}
            />
          </g>
        );
      })}
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5 */

const RESPONSE = [
  {
    n: '1',
    heading: 'Detect it',
    body: ['Scan commits, logs and pull', 'requests on the push path.', 'Accept false positives.'],
  },
  {
    n: '2',
    heading: 'Rotate first',
    body: [
      'Rotation closes the window.',
      'The forensics are still there',
      'an hour later. Order matters.',
    ],
  },
  {
    n: '3',
    heading: 'Assume it was used',
    body: [
      '"It was private" and "only',
      'twenty minutes" are arguments',
      'about likelihood, not evidence.',
    ],
  },
] as const;

function ResponseScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const ASSUME = 6.0;
  const CLOSING = 12.0;
  const step = seconds >= CLOSING ? 2 : seconds >= ASSUME ? 1 : 0;
  const closing = beat(frame, CLOSING, 0.35, 18);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'When one leaks'}
      </Label>

      {RESPONSE.map((card, i) => {
        const w = 360;
        const x = 74 + i * (w + 26);
        const active = (step === 0 && i <= 1) || (step === 1 && i === 2) || step === 2;
        const tone = i === 2 ? palette.danger : palette.accent;
        return (
          <g key={card.heading} opacity={active ? 1 : 0.5}>
            <rect
              x={x}
              y={112}
              width={w}
              height={200}
              rx={12}
              fill={active ? withAlpha(tone, 0.1) : palette.surface}
              stroke={active ? tone : palette.border}
              strokeWidth={active ? 2 : 1.4}
            />
            <Label x={x + 24} y={152} size={24} weight={700} anchor="start" color={tone} mono>
              {card.n}
            </Label>
            <Label x={x + 54} y={152} size={22} weight={700} anchor="start" color={palette.text}>
              {card.heading}
            </Label>
            <Caption
              x={x + 24}
              y={204}
              lines={[...card.body]}
              size={17}
              anchor="start"
              color={palette.text}
              lineHeight={1.5}
            />
          </g>
        );
      })}

      <rect
        x={90}
        y={356}
        width={1100}
        height={204}
        rx={12}
        fill={palette.surface}
        stroke={palette.accent}
        strokeWidth={closing > 0.6 ? 2 : 1.4}
        opacity={0.5 + 0.5 * closing}
      />
      <Label
        x={CONTENT.centreX}
        y={400}
        size={19}
        color={palette.accent}
        opacity={0.5 + 0.5 * closing}
      >
        {'Ask of every secret in the design'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={460}
        lines={['What does it reach, how will we know,', 'and how long does the replacement take?']}
        size={30}
        color={palette.text}
        lineHeight={1.4}
        opacity={0.5 + 0.5 * closing}
      />
    </Stage>
  );
}

export default function SecretsAndKeys() {
  return (
    <LessonVideo title={title} eyebrow="Security and Tenancy" cues={cues}>
      <Scene from={2.4} durationInSeconds={19.6} name="committed">
        <CommittedScene />
      </Scene>

      <Scene from={22} durationInSeconds={26} name="where-it-lives">
        <LadderScene />
      </Scene>

      <Scene from={48} durationInSeconds={32.5} name="rotation">
        <RotationScene />
      </Scene>

      <Scene from={80.5} durationInSeconds={19.5} name="envelope">
        <EnvelopeScene />
      </Scene>

      <Scene from={100} durationInSeconds={19.2} name="when-one-leaks">
        <ResponseScene />
      </Scene>
    </LessonVideo>
  );
}
