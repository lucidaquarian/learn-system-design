import { AbsoluteFill, useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  Database,
  FONT,
  IncidentReplay,
  Label,
  MONO_STACK,
  Server,
  Stage,
  easeInOut,
  heldEmphasis,
  progress,
  usePalette,
  withAlpha,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CAPTION_BAND_HEIGHT, CONTENT, FPS, HEIGHT, WIDTH } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'When Config Changes Take Down Production';
export const durationInFrames = narrationDuration(cues);
export { cues };

const configBeat = (frame: number, at: number, rest = 0.45, duration = 16) =>
  heldEmphasis(frame, at * FPS, rest, duration);

const configActive = (seconds: number, beats: readonly number[]): number =>
  beats.reduce<number>((best, at, i) => (seconds >= at ? i : best), 0);

interface ConfigBandCopy {
  readout: string;
  note: readonly string[];
}

function ConfigBand({
  readout,
  note,
  tone,
  top = 492,
  height = 86,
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
      {/* 22 characters at this size is the ceiling before the note's column. */}
      <text
        x={CONTENT.left + 24}
        y={top + height / 2 + 8}
        fontSize={23}
        fontWeight={700}
        fill={tone}
        style={{ fontFamily: MONO_STACK }}
      >
        {readout}
      </text>
      <Caption
        x={CONTENT.right - 24}
        y={top + 32}
        lines={[...note]}
        size={17}
        anchor="end"
        color={palette.text}
        lineHeight={1.5}
      />
    </g>
  );
}

function ConfigMark({ x, y, ok, color }: { x: number; y: number; ok: boolean; color: string }) {
  return ok ? (
    <polyline
      points={`${x - 6},${y} ${x - 1},${y + 6} ${x + 7},${y - 7}`}
      fill="none"
      stroke={color}
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ) : (
    <g stroke={color} strokeWidth={2.4} strokeLinecap="round">
      <line x1={x - 6} y1={y - 6} x2={x + 6} y2={y + 6} />
      <line x1={x + 6} y1={y - 6} x2={x - 6} y2={y + 6} />
    </g>
  );
}

/* ------------------------------------------------------------------ scene 1
 * Two routes to the same production, side by side and both complete at frame
 * 0. The gates on the top track are the content; the bottom track is short
 * because there is nothing on it, which only reads if both are present.
 */
const DEPLOY_GATES = ['Review', 'Build', 'Tests', 'Staging', 'Canary', 'Gradual'] as const;

const ROUTE_BEATS = [0, 6, 12] as const;

const ROUTE_COPY: readonly ConfigBandCopy[] = [
  {
    readout: 'six gates',
    note: [
      'Every one of them is a place where somebody or something',
      'can stop a change before it reaches all of production.',
    ],
  },
  {
    readout: 'none',
    note: [
      'Saved in a form, fetched by every host on its next poll.',
      'There is no point in that sequence to intervene at.',
    ],
  },
  {
    readout: 'same effect',
    note: [
      'Configuration is code - it changes what the running system',
      'does - deployed without any of code\u2019s safeguards.',
    ],
  },
];

function RoutesScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const copy = ROUTE_COPY[configActive(seconds, ROUTE_BEATS)] as ConfigBandCopy;
  const configRoute = configBeat(frame, 6, 0.42);
  const verdict = configBeat(frame, 12, 0.3);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'Two routes to the same production'}
      </Label>

      {/* ---- the binary release ---- */}
      <Label x={64} y={150} size={21} weight={650} color={palette.compute} anchor="start">
        {'A binary release'}
      </Label>
      {DEPLOY_GATES.map((gate, i) => {
        const x = 64 + i * 188;
        return (
          <g key={gate}>
            <rect
              x={x}
              y={178}
              width={172}
              height={58}
              rx={9}
              fill={withAlpha(palette.compute, 0.14)}
              stroke={palette.compute}
              strokeWidth={1.6}
            />
            <Label x={x + 86} y={208} size={18} weight={600} color={palette.text}>
              {gate}
            </Label>
            {i < DEPLOY_GATES.length - 1 ? (
              <Arrow
                from={{ x: x + 174, y: 207 }}
                to={{ x: x + 186, y: 207 }}
                progress={1}
                color={palette.textMuted}
                width={1.8}
                head={false}
              />
            ) : null}
          </g>
        );
      })}
      <text x={64} y={262} fontSize={16} fill={palette.textMuted}>
        {'Six places where a change can be stopped, and a log that somebody is watching.'}
      </text>

      {/* ---- the configuration change ---- */}
      <g opacity={configRoute}>
        <Label x={64} y={318} size={21} weight={650} color={palette.warn} anchor="start">
          {'A configuration change'}
        </Label>
        <rect
          x={64}
          y={346}
          width={300}
          height={58}
          rx={9}
          fill={withAlpha(palette.warn, 0.14)}
          stroke={palette.warn}
          strokeWidth={1.6}
        />
        <Label x={214} y={376} size={18} weight={600} color={palette.text}>
          {'A value saved in a form'}
        </Label>
        <Arrow
          from={{ x: 372, y: 375 }}
          to={{ x: 820, y: 375 }}
          progress={1}
          color={palette.warn}
          width={2.6}
        />
        <text
          x={596}
          y={360}
          textAnchor="middle"
          fontSize={16}
          fill={palette.warn}
          style={{ fontFamily: MONO_STACK }}
        >
          {'within 30 seconds'}
        </text>
        <rect
          x={828}
          y={346}
          width={348}
          height={58}
          rx={9}
          fill={withAlpha(palette.danger, 0.14)}
          stroke={palette.danger}
          strokeWidth={1.6}
        />
        <Label x={1002} y={376} size={18} weight={600} color={palette.text}>
          {'Every one of 600 hosts'}
        </Label>
      </g>

      <g opacity={verdict}>
        <ConfigMark x={78} y={437} ok={false} color={palette.danger} />
        <text x={98} y={443} fontSize={18} fill={palette.text}>
          {
            'Same effect on production. Only one of the two has a point at which a human can stop it.'
          }
        </text>
      </g>

      <ConfigBand readout={copy.readout} note={copy.note} tone={palette.warn} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2
 * Four shapes, all four drawn at frame 0, with a focus ring walking across as
 * the narration names them.
 */
const SHAPE_CARDS = [
  {
    key: 'limit',
    name: 'A limit',
    body: ['Pool sizes, memory ceilings,', 'rate limits, timeouts.'],
    fails: 'fails by arithmetic',
  },
  {
    key: 'flag',
    name: 'A feature flag',
    body: ['Correct in itself. The code', 'behind it is what is untested.'],
    fails: 'fails on an unrun path',
  },
  {
    key: 'routing',
    name: 'A routing rule',
    body: ['Weights, discovery entries,', 'DNS records, allow-lists.'],
    fails: 'fails by sending nowhere',
  },
  {
    key: 'certificate',
    name: 'A certificate',
    body: ['Expires on a date nobody', 'put in a calendar.'],
    fails: 'fails with no change at all',
  },
] as const;

function ShapeGlyph({ kind, x, y }: { kind: string; x: number; y: number }) {
  const palette = usePalette();
  if (kind === 'limit') {
    return (
      <g>
        <rect
          x={x - 58}
          y={y - 20}
          width={116}
          height={40}
          rx={5}
          fill="none"
          stroke={palette.border}
          strokeWidth={1.4}
        />
        <rect x={x - 58} y={y - 20} width={116} height={40} fill={withAlpha(palette.danger, 0.6)} />
        <line
          x1={x + 22}
          y1={y - 28}
          x2={x + 22}
          y2={y + 28}
          stroke={palette.text}
          strokeWidth={2.4}
        />
      </g>
    );
  }
  if (kind === 'flag') {
    return (
      <g>
        <rect
          x={x - 44}
          y={y - 17}
          width={88}
          height={34}
          rx={17}
          fill={withAlpha(palette.ok, 0.3)}
          stroke={palette.ok}
          strokeWidth={1.8}
        />
        <circle cx={x + 24} cy={y} r={12} fill={palette.ok} />
      </g>
    );
  }
  if (kind === 'routing') {
    return (
      <g>
        <circle cx={x - 46} cy={y} r={10} fill="none" stroke={palette.route} strokeWidth={2} />
        <line x1={x - 36} y1={y} x2={x + 10} y2={y - 20} stroke={palette.route} strokeWidth={2} />
        <line
          x1={x - 36}
          y1={y}
          x2={x + 10}
          y2={y + 20}
          stroke={palette.textMuted}
          strokeWidth={2}
        />
        <circle cx={x + 22} cy={y - 24} r={10} fill="none" stroke={palette.route} strokeWidth={2} />
        <g stroke={palette.danger} strokeWidth={2.2} strokeLinecap="round">
          <line x1={x + 16} y1={y + 14} x2={x + 28} y2={y + 26} />
          <line x1={x + 28} y1={y + 14} x2={x + 16} y2={y + 26} />
        </g>
      </g>
    );
  }
  return (
    <g>
      <rect
        x={x - 40}
        y={y - 24}
        width={80}
        height={48}
        rx={5}
        fill="none"
        stroke={palette.edge}
        strokeWidth={1.8}
      />
      <circle cx={x} cy={y} r={13} fill="none" stroke={palette.edge} strokeWidth={1.8} />
      <line x1={x} y1={y} x2={x} y2={y - 9} stroke={palette.edge} strokeWidth={1.8} />
      <line x1={x} y1={y} x2={x + 7} y2={y + 5} stroke={palette.edge} strokeWidth={1.8} />
    </g>
  );
}

function ShapesScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const ringed = seconds < 6 ? 0 : seconds < 11 ? 1 : seconds < 13.5 ? 2 : 3;

  const copy: ConfigBandCopy =
    seconds >= 13.5
      ? {
          readout: 'on a schedule',
          note: [
            'The one shape that breaks while nobody is touching',
            'anything, and the one most likely to break the way in.',
          ],
        }
      : {
          readout: 'four shapes',
          note: [
            'Each fails differently enough to be worth naming, and',
            'each wants a different control in front of it.',
          ],
        };

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'The four values that cause most of these'}
      </Label>

      {SHAPE_CARDS.map((card, i) => {
        const x = 64 + i * 294;
        return (
          <g key={card.key}>
            <rect
              x={x}
              y={136}
              width={266}
              height={330}
              rx={12}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            <rect
              x={x - 5}
              y={131}
              width={276}
              height={340}
              rx={15}
              fill="none"
              stroke={palette.accent}
              strokeWidth={2.2}
              opacity={ringed === i ? 0.9 : 0}
            />
            <ShapeGlyph kind={card.key} x={x + 133} y={212} />
            {/* 22 characters at 24px is the ceiling inside this card. */}
            <Label x={x + 133} y={298} size={24} weight={650} color={palette.text}>
              {card.name}
            </Label>
            <Caption
              x={x + 133}
              y={340}
              lines={[...card.body]}
              size={16}
              color={palette.textMuted}
              lineHeight={1.55}
            />
            <rect
              x={x + 20}
              y={404}
              width={226}
              height={42}
              rx={8}
              fill={withAlpha(palette.danger, 0.12)}
              stroke={withAlpha(palette.danger, 0.5)}
              strokeWidth={1.3}
            />
            {/* 27 characters at 15px is the ceiling inside this chip. */}
            <Label x={x + 133} y={426} size={15} weight={600} color={palette.danger}>
              {card.fails}
            </Label>
          </g>
        );
      })}

      <ConfigBand readout={copy.readout} note={copy.note} tone={palette.accent} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3 */
const REPLAY_WIDTH = 1044;
const REPLAY_HEIGHT = 580;

function IncidentScene() {
  const frame = useCurrentFrame();
  // 4 -> 6 -> 8 -> 11 -> 19, eased, so the playhead travels between beats.
  const minute =
    4 +
    2 * progress(frame, 5.4 * FPS, 1.2 * FPS, easeInOut) +
    2 * progress(frame, 11.4 * FPS, 1.2 * FPS, easeInOut) +
    3 * progress(frame, 17.4 * FPS, 1.2 * FPS, easeInOut) +
    8 * progress(frame, 23.4 * FPS, 2 * FPS, easeInOut);

  return (
    <AbsoluteFill
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        paddingBottom: CAPTION_BAND_HEIGHT,
      }}
    >
      <div style={{ width: REPLAY_WIDTH, height: REPLAY_HEIGHT }}>
        <IncidentReplay
          presentation
          staticFrame={frame}
          scenario="config-change"
          atMinute={minute}
        />
      </div>
    </AbsoluteFill>
  );
}

/* ------------------------------------------------------------------ scene 4
 * The path back, drawn once, with the fatal dependency on it; and the four
 * properties that keep it alive, all present from frame 0.
 */
const PATH_ROWS = [
  {
    key: 'hosting',
    title: 'Not hosted on what it controls',
    note: 'or the undo dies with the thing it undoes',
    at: 6,
  },
  {
    key: 'static',
    title: 'Clients keep the last good value',
    note: 'fail static, and say loudly that it is doing so',
    at: 6,
  },
  {
    key: 'version',
    title: 'Reversal is a stored version',
    note: 'promoted in one action, never retyped from memory',
    at: 12,
  },
  {
    key: 'rehearsed',
    title: 'Somebody has rehearsed it',
    note: 'an untried path back is a hypothesis, not a plan',
    at: 12,
  },
] as const;

const PATH_BEATS = [0, 6, 12] as const;

const PATH_COPY: readonly ConfigBandCopy[] = [
  {
    readout: 'the way back',
    note: [
      'The console, the store, the agents and the network between',
      'them have to work on the day the fleet does not.',
    ],
  },
  {
    readout: 'serve it elsewhere',
    note: [
      'Moving configuration serving off the fleet it serves is the',
      'single change that shortens a fifteen-minute recovery.',
    ],
  },
  {
    readout: 'promote, not retype',
    note: [
      'Every configuration version numbered and addressable, so the',
      'undo is an action rather than an act of memory.',
    ],
  },
];

function PathBackScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const copy = PATH_COPY[configActive(seconds, PATH_BEATS)] as ConfigBandCopy;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'The path back is a system, and it has to survive'}
      </Label>

      {/* ---- the path, drawn complete ---- */}
      <rect
        x={64}
        y={118}
        width={556}
        height={360}
        rx={12}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      <Server
        x={342}
        y={156}
        width={236}
        height={48}
        label="Config console"
        color={palette.route}
      />
      <g>
        <rect
          x={226}
          y={212}
          width={232}
          height={34}
          rx={7}
          fill={withAlpha(palette.danger, 0.14)}
          stroke={palette.danger}
          strokeWidth={1.3}
        />
        <ConfigMark x={248} y={229} ok={false} color={palette.danger} />
        {/* 20 characters at 15px is the ceiling inside this chip. */}
        <text x={264} y={235} fontSize={15} fontWeight={600} fill={palette.danger}>
          {'ran on the API fleet'}
        </text>
      </g>
      <Arrow
        from={{ x: 342, y: 252 }}
        to={{ x: 342, y: 278 }}
        progress={1}
        color={palette.textMuted}
        width={2.2}
      />
      <Database x={342} y={310} width={150} height={60} label="Config store" />
      <Arrow
        from={{ x: 342, y: 368 }}
        to={{ x: 342, y: 394 }}
        progress={1}
        color={palette.textMuted}
        width={2.2}
      />
      <text x={360} y={386} fontSize={14} fill={palette.textMuted}>
        {'agents poll every 30 s'}
      </text>
      <Server x={342} y={420} width={300} height={48} label="API fleet, 600 hosts" />

      {/* ---- the four properties ---- */}
      {PATH_ROWS.map((row, i) => {
        const y = 136 + i * 84;
        const emphasis = configBeat(frame, row.at, 0.4);
        return (
          <g key={row.key} opacity={emphasis}>
            <rect
              x={652}
              y={y}
              width={564}
              height={72}
              rx={10}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.3}
            />
            <text
              x={682}
              y={y + 44}
              fontSize={21}
              fontWeight={700}
              fill={palette.accent}
              style={{ fontFamily: MONO_STACK }}
            >
              {i + 1}
            </text>
            {/* 34 characters at 19px is the ceiling in this column. */}
            <text x={708} y={y + 32} fontSize={19} fontWeight={600} fill={palette.text}>
              {row.title}
            </text>
            <text x={708} y={y + 56} fontSize={15} fill={palette.textMuted}>
              {row.note}
            </text>
          </g>
        );
      })}

      <ConfigBand readout={copy.readout} note={copy.note} tone={palette.accent} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5 */
function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={224} size={FONT.heading} color={palette.textMuted}>
        {'Ask it of the last change your team made'}
      </Label>
      <Label x={CONTENT.centreX} y={292} size={38} weight={650} color={palette.text}>
        {'How many hosts did it reach, and how fast?'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={352}
        lines={[
          'And if it had been wrong, would the way you undo it',
          'still have been working at the time?',
        ]}
        size={24}
        color={palette.textMuted}
        lineHeight={1.45}
      />
      <rect
        x={CONTENT.centreX - 38}
        y={424}
        width={76}
        height={3}
        rx={2}
        fill={palette.accent}
        opacity={progress(frame, 12, 16, easeInOut)}
      />
    </Stage>
  );
}

export default function ConfigChangeOutages() {
  return (
    <LessonVideo title={title} eyebrow="Failure Analysis" cues={cues}>
      <Scene from={2.4} durationInSeconds={20} name="routes">
        <RoutesScene />
      </Scene>

      <Scene from={22.4} durationInSeconds={16} name="shapes">
        <ShapesScene />
      </Scene>

      <Scene from={38.4} durationInSeconds={28} name="incident">
        <IncidentScene />
      </Scene>

      <Scene from={66.4} durationInSeconds={18} name="path-back">
        <PathBackScene />
      </Scene>

      <Scene from={84.4} durationInSeconds={7.2} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
