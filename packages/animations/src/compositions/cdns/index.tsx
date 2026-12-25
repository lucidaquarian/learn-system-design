import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  Client,
  Database,
  FONT,
  Label,
  MONO_STACK,
  Server,
  Stage,
  countUp,
  easeOutCubic,
  fadeIn,
  heldEmphasis,
  progress,
  riseIn,
  usePalette,
  withAlpha,
  type Palette,
  type Point,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CONTENT, FPS, WIDTH, stackTop } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'CDNs and Edge Delivery';
export const durationInFrames = narrationDuration(cues);
export { cues };

const beatAt = (frame: number, beats: readonly number[]): number => {
  let index = 0;
  for (let i = 0; i < beats.length; i += 1) {
    if (frame >= (beats[i] as number) * FPS) index = i;
  }
  return index;
};

/** A tick or a cross beside a verdict. Line style says nothing (D-030). */
function Mark({ at, ok, palette }: { at: Point; ok: boolean; palette: Palette }) {
  const colour = ok ? palette.ok : palette.danger;
  const s = 9;
  return (
    <g stroke={colour} strokeWidth={3} strokeLinecap="round" fill="none">
      {ok ? (
        <path d={`M ${at.x - s} ${at.y} L ${at.x - 1} ${at.y + s} L ${at.x + s} ${at.y - s}`} />
      ) : (
        <>
          <line x1={at.x - s} y1={at.y - s} x2={at.x + s} y2={at.y + s} />
          <line x1={at.x - s} y1={at.y + s} x2={at.x + s} y2={at.y - s} />
        </>
      )}
    </g>
  );
}

/* ------------------------------------------------------------------ scene A */

const FAR_BEATS = [0, 5.6, 11.6] as const;
const RTT = 230;

const LEGS = [
  'resolve the name',
  'open the connection',
  'fetch the document',
  'fetch what it names',
];

function DistanceScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const beat = beatAt(frame, FAR_BEATS);

  const barLeft = 332;
  const barRight = 1004;
  const rowY = (i: number) => 330 + i * 54;

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={WIDTH / 2} y={CONTENT.top + 2} size={FONT.heading} color={palette.text}>
        {'The server was never the problem'}
      </Label>

      <Client x={168} y={196} width={116} height={82} label="Singapore" sublabel="one user" />
      <Database x={1092} y={196} width={120} height={104} label="origin" sublabel="us-east" />
      <Arrow
        from={{ x: 230, y: 196 }}
        to={{ x: 1026, y: 196 }}
        progress={progress(frame, 4, 20, easeOutCubic)}
        color={beat >= 1 ? palette.warn : palette.client}
        width={2.6}
        label={`${RTT} ms, each way and back`}
        labelOffset={-18}
        bidirectional
      />

      {/* Four round trips, all on screen from the first frame. */}
      {LEGS.map((leg, i) => (
        <g key={leg} opacity={heldEmphasis(frame, 8 + i * 5, 0.55, 12)}>
          <text
            x={barLeft - 18}
            y={rowY(i) + 6}
            textAnchor="end"
            fontSize={FONT.caption}
            fill={palette.text}
          >
            {leg}
          </text>
          <rect
            x={barLeft}
            y={rowY(i) - 16}
            width={
              (barRight - barLeft) * Math.min(1, progress(frame, 10 + i * 5, 20, easeOutCubic))
            }
            height={32}
            rx={7}
            fill={withAlpha(palette.warn, 0.26)}
            stroke={palette.warn}
            strokeWidth={1.5}
          />
          <text
            x={barRight + 18}
            y={rowY(i) + 6}
            fontSize={FONT.caption}
            fill={palette.textMuted}
            style={{ fontFamily: MONO_STACK }}
          >
            {`${RTT} ms`}
          </text>
        </g>
      ))}

      <g transform={`translate(${(barLeft + barRight) / 2} ${CONTENT.bottom - 42})`}>
        <text
          x={0}
          y={0}
          textAnchor="middle"
          fontSize={34}
          fontWeight={700}
          fill={beat >= 2 ? palette.danger : palette.warn}
          style={{ fontFamily: MONO_STACK }}
        >
          {`${Math.round(countUp(frame, 16, 30, 920))} ms before anything useful`}
        </text>
        <Caption
          x={0}
          y={30}
          lines={[
            beat >= 2
              ? 'Six of those milliseconds were the handler. The rest was the ocean.'
              : 'and the server handled the request in six milliseconds',
          ]}
          size={FONT.caption}
          color={beat >= 2 ? palette.text : palette.textMuted}
        />
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene B */

const EDGE_BEATS = [0, 6.5, 13.0] as const;

const CITIES = [
  { id: 'lis', city: 'Lisbon', pop: 'lis-edge', edge: 8, long: 88 },
  { id: 'gru', city: 'São Paulo', pop: 'gru-edge', edge: 10, long: 122 },
  { id: 'sin', city: 'Singapore', pop: 'sin-edge', edge: 12, long: 220 },
];

function EdgeScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const beat = beatAt(frame, EDGE_BEATS);
  const miss = beat === 1;

  const clientX = 150;
  const edgeX = 368;
  const originX = 940;
  const rowY = (i: number) => stackTop(3, 76, 54) + 38 + i * 130;

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={WIDTH / 2} y={CONTENT.top + 2} size={FONT.heading} color={palette.text}>
        {miss ? 'A miss pays the short hop and then the long one' : 'A copy in their city'}
      </Label>

      {CITIES.map((city, i) => {
        const y = rowY(i);
        const ms = miss ? city.edge + city.long : city.edge;
        return (
          <g key={city.id} opacity={fadeIn(frame, 2 + i * 3, 10)}>
            <Client x={clientX} y={y} width={94} height={62} label={city.city} />
            <Arrow
              from={{ x: clientX + 54, y }}
              to={{ x: edgeX - 56, y }}
              progress={progress(frame, 6, 16, easeOutCubic)}
              color={palette.edge}
              width={2.6}
            />
            <Server
              x={edgeX}
              y={y}
              width={102}
              height={60}
              label={city.pop}
              color={palette.edge}
              highlight={!miss ? 1 : 0}
            />
            <Arrow
              from={{ x: edgeX + 58, y }}
              to={{ x: originX - 64, y: rowY(1) + (y - rowY(1)) * 0.22 }}
              progress={1}
              color={miss ? palette.warn : palette.border}
              width={miss ? 2.6 : 1.2}
              opacity={miss ? 1 : 0.32}
              {...(miss && i === 1 ? { label: 'and only then the answer' } : {})}
              labelOffset={-18}
            />
            {!miss ? (
              <text
                x={edgeX}
                y={y + 74}
                textAnchor="middle"
                fontSize={FONT.small}
                fill={palette.ok}
              >
                {'answered here'}
              </text>
            ) : null}
            <text
              x={CONTENT.right}
              y={y + 8}
              textAnchor="end"
              fontSize={26}
              fontWeight={700}
              fill={miss ? palette.warn : palette.ok}
              style={{ fontFamily: MONO_STACK }}
            >
              {`${ms} ms`}
            </text>
          </g>
        );
      })}

      <Database
        x={originX}
        y={rowY(1)}
        width={112}
        height={118}
        label="origin"
        sublabel="us-east"
      />

      {/* The arithmetic that decides whether any of it was worth it. */}
      <g opacity={heldEmphasis(frame, (EDGE_BEATS[2] as number) * FPS, 0.38, 14)}>
        <Label
          x={WIDTH / 2}
          y={CONTENT.bottom - 70}
          size={FONT.caption}
          weight={700}
          color={palette.text}
        >
          {'Singapore, at a 95% hit rate'}
        </Label>
        <text
          x={WIDTH / 2}
          y={CONTENT.bottom - 34}
          textAnchor="middle"
          fontSize={28}
          fontWeight={700}
          fill={beat >= 2 ? palette.ok : palette.textMuted}
          style={{ fontFamily: MONO_STACK }}
        >
          {'0.95 x 12 ms  +  0.05 x 232 ms  =  23 ms'}
        </text>
        <Caption
          x={WIDTH / 2}
          y={CONTENT.bottom - 8}
          lines={['against 230 ms with no edge at all — and 232 ms if nothing ever hits']}
          size={FONT.small}
        />
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene C */

const KEY_BEATS = [0, 6.5] as const;

const KEYS = [
  {
    id: 'coarse',
    key: '/account',
    verdict: false,
    outcome: 'one entry for everybody — the page built for one person is served to the next',
  },
  {
    id: 'right',
    key: '/p/884',
    verdict: true,
    outcome: 'one entry everybody shares, which is what a cache is for',
  },
  {
    id: 'fine',
    key: '/p/884?ref=email&t=1699',
    verdict: false,
    outcome: 'an entry per visitor — no two requests ever produce the same key',
  },
];

function CacheKeyScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const beat = beatAt(frame, KEY_BEATS);

  const rowH = 96;
  const top = stackTop(3, rowH, 26) + rowH / 2 + 28;

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={WIDTH / 2} y={CONTENT.top + 2} size={FONT.heading} color={palette.text}>
        {'The edge stores each response under a key'}
      </Label>
      <Caption
        x={WIDTH / 2}
        y={CONTENT.top + 32}
        lines={[
          'By default that key is the address asked for, and everything you vary on must be in it',
        ]}
        size={FONT.caption}
      />

      {KEYS.map((entry, i) => {
        const y = top + i * (rowH + 26);
        const accent = entry.verdict ? palette.ok : palette.danger;
        return (
          <g key={entry.id} opacity={heldEmphasis(frame, 6 + i * 6, 0.6, 12)}>
            <rect
              x={CONTENT.left}
              y={y - rowH / 2}
              width={CONTENT.right - CONTENT.left}
              height={rowH}
              rx={12}
              fill={withAlpha(accent, 0.07)}
              stroke={accent}
              strokeWidth={1.5}
            />
            <Mark at={{ x: CONTENT.left + 42, y }} ok={entry.verdict} palette={palette} />
            <text
              x={CONTENT.left + 80}
              y={y - 8}
              fontSize={24}
              fontWeight={700}
              fill={palette.text}
              style={{ fontFamily: MONO_STACK }}
            >
              {entry.key}
            </text>
            <text x={CONTENT.left + 80} y={y + 22} fontSize={FONT.caption} fill={palette.textMuted}>
              {entry.outcome}
            </text>
          </g>
        );
      })}

      <Caption
        x={WIDTH / 2}
        y={CONTENT.bottom - 16}
        lines={[
          beat >= 1
            ? 'Both failures look like a cache. One is a privacy incident; the other is an origin with no shield.'
            : 'A key too coarse is wrong. A key too fine is useless. Neither of them looks broken from outside.',
        ]}
        size={FONT.caption}
        color={beat >= 1 ? palette.warn : palette.textMuted}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene D */

const PURGE_BEATS = [0, 6.5] as const;
const POPS = ['lis', 'cdg', 'fra', 'iad', 'gru', 'sin', 'nrt', 'syd'];

function PurgeScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const beat = beatAt(frame, PURGE_BEATS);
  const wave = progress(frame, 16, 150, easeOutCubic);

  const popY = 210;
  const popX = (i: number) => 196 + i * 128;

  const strategies = [
    {
      id: 'tag',
      heading: 'Purge by tag',
      lines: ['tag every response that mentions', 'product 884, then purge the tag'],
      accent: palette.accent,
      x: 352,
    },
    {
      id: 'version',
      heading: 'Or never purge',
      lines: ['name the file app.7f21a9.js,', 'cache it for a year, deploy a new name'],
      accent: palette.ok,
      x: 928,
    },
  ];

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={WIDTH / 2} y={CONTENT.top + 2} size={FONT.heading} color={palette.text}>
        {'Purging is the hard part'}
      </Label>

      {POPS.map((pop, i) => {
        const reached = wave >= (i + 1) / POPS.length;
        return (
          <g key={pop}>
            <Server
              x={popX(i)}
              y={popY}
              width={96}
              height={58}
              label={pop}
              color={reached ? palette.ok : palette.edge}
              highlight={reached ? 0.7 : 0}
            />
            <text
              x={popX(i)}
              y={popY + 62}
              textAnchor="middle"
              fontSize={FONT.small}
              fill={reached ? palette.ok : palette.textMuted}
            >
              {reached ? 'dropped' : 'still holding it'}
            </text>
          </g>
        );
      })}

      <Caption
        x={WIDTH / 2}
        y={popY + 108}
        lines={[
          'One instruction, hundreds of locations — and you have to know every key the change touched.',
        ]}
        size={FONT.caption}
      />

      {strategies.map((strategy, i) => (
        <g
          key={strategy.id}
          opacity={heldEmphasis(frame, (PURGE_BEATS[1] as number) * FPS + i * 8, 0.5, 14)}
        >
          <rect
            x={strategy.x - 266}
            y={CONTENT.bottom - 198}
            width={532}
            height={126}
            rx={12}
            fill={withAlpha(strategy.accent, 0.08)}
            stroke={strategy.accent}
            strokeWidth={1.6}
          />
          <Label
            x={strategy.x}
            y={CONTENT.bottom - 162}
            size={FONT.label}
            weight={700}
            color={strategy.accent}
          >
            {strategy.heading}
          </Label>
          <Caption
            x={strategy.x}
            y={CONTENT.bottom - 130}
            lines={[...strategy.lines]}
            size={FONT.caption}
            lineHeight={1.7}
          />
        </g>
      ))}

      <Caption
        x={WIDTH / 2}
        y={CONTENT.bottom - 28}
        lines={[
          beat >= 1
            ? 'Design so that you rarely need to purge. It is the escape hatch, not the plan.'
            : 'A purge is a distributed operation and a cache invalidation problem at the same time.',
        ]}
        size={FONT.caption}
        color={beat >= 1 ? palette.ok : palette.textMuted}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene E */

const FIT_BEATS = [0, 6.5, 13.0] as const;

const CANDIDATES = [
  {
    id: 'static',
    what: 'Scripts, images, fonts, downloads',
    verdict: 1,
    why: 'identical for everyone, usually versioned already',
  },
  {
    id: 'public',
    what: 'Public, non-personalised HTML',
    verdict: 1,
    why: 'short lifetime, refreshed in the background',
  },
  {
    id: 'personal',
    what: 'Personalised responses',
    verdict: -1,
    why: 'one entry per person stores almost nothing useful',
  },
  {
    id: 'auth',
    what: 'Anything carrying Set-Cookie',
    verdict: -1,
    why: 'one session cookie, cached, served to thousands',
  },
] as const;

function FitScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const beat = beatAt(frame, FIT_BEATS);

  const rowH = 76;
  const top = stackTop(CANDIDATES.length, rowH, 14) + rowH / 2 - 16;

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={WIDTH / 2} y={CONTENT.top + 2} size={FONT.heading} color={palette.text}>
        {'What should go through it'}
      </Label>

      {CANDIDATES.map((row, i) => {
        const y = top + i * (rowH + 14);
        const ok = row.verdict > 0;
        const live = (beat === 0 && i < 2) || (beat === 1 && i >= 2);
        return (
          <g key={row.id} opacity={live ? 1 : heldEmphasis(frame, 4, 0.52, 12)}>
            <rect
              x={CONTENT.left}
              y={y - rowH / 2}
              width={CONTENT.right - CONTENT.left}
              height={rowH}
              rx={11}
              fill={live ? withAlpha(ok ? palette.ok : palette.danger, 0.09) : palette.surface}
              stroke={live ? (ok ? palette.ok : palette.danger) : palette.border}
              strokeWidth={live ? 1.8 : 1.1}
            />
            <Mark at={{ x: CONTENT.left + 40, y }} ok={ok} palette={palette} />
            <Label
              x={CONTENT.left + 76}
              y={y - 10}
              size={FONT.label}
              color={palette.text}
              anchor="start"
            >
              {row.what}
            </Label>
            <Label
              x={CONTENT.left + 76}
              y={y + 16}
              size={FONT.small}
              color={palette.textMuted}
              anchor="start"
            >
              {row.why}
            </Label>
          </g>
        );
      })}

      {/* Even what cannot be cached still wants to go through the edge. */}
      <g opacity={heldEmphasis(frame, (FIT_BEATS[2] as number) * FPS, 0.42, 14)}>
        <rect
          x={CONTENT.left}
          y={CONTENT.bottom - 88}
          width={CONTENT.right - CONTENT.left}
          height={76}
          rx={11}
          fill={withAlpha(palette.accent, beat >= 2 ? 0.12 : 0.05)}
          stroke={palette.accent}
          strokeWidth={beat >= 2 ? 2 : 1.2}
        />
        <Label
          x={CONTENT.left + 28}
          y={CONTENT.bottom - 62}
          size={FONT.label}
          weight={700}
          color={palette.accent}
          anchor="start"
        >
          {'Even the ones you cannot cache'}
        </Label>
        <Label
          x={CONTENT.left + 28}
          y={CONTENT.bottom - 36}
          size={FONT.caption}
          color={palette.text}
          anchor="start"
        >
          {'The handshake happens 8 ms away, and the long leg runs on a connection already open.'}
        </Label>
      </g>
    </Stage>
  );
}

/* ---------------------------------------------------------------- closing */

function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const { opacity, dy } = riseIn(frame, 2, 20, 18);

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <g opacity={opacity} transform={`translate(0 ${dy})`}>
        <Label x={WIDTH / 2} y={246} size={FONT.heading} color={palette.accent}>
          {'The question to ask'}
        </Label>
        <Caption
          x={WIDTH / 2}
          y={308}
          lines={[
            'What fraction of these requests can the edge answer,',
            'and what happens to the rest?',
          ]}
          size={36}
          color={palette.text}
          lineHeight={1.4}
        />
        <rect
          x={WIDTH / 2 - 38}
          y={402}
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

export default function Cdns() {
  return (
    <LessonVideo title={title} eyebrow="Networking and Delivery" cues={cues}>
      <Scene from={2.4} durationInSeconds={17.6} name="the-distance">
        <DistanceScene />
      </Scene>

      <Scene from={20} durationInSeconds={19.5} name="the-edge">
        <EdgeScene />
      </Scene>

      <Scene from={39.5} durationInSeconds={13} name="cache-keys">
        <CacheKeyScene />
      </Scene>

      <Scene from={52.5} durationInSeconds={13} name="purging">
        <PurgeScene />
      </Scene>

      <Scene from={65.5} durationInSeconds={19.5} name="what-fits">
        <FitScene />
      </Scene>

      <Scene from={85} durationInSeconds={7.2} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
