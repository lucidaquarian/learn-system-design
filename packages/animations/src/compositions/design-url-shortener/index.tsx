import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Cache,
  Caption,
  Client,
  Database,
  FONT,
  Label,
  MONO_STACK,
  Server,
  Stage,
  heldEmphasis,
  usePalette,
  withAlpha,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CONTENT, FPS, WIDTH, stackTop } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Design a URL Shortener';
export const durationInFrames = narrationDuration(cues);
export { cues };

/** Scene-local emphasis: on screen from frame 0, foreground on its cue. */
const shortenerBeat = (frame: number, atSeconds: number, rest = 0.45, duration = 16) =>
  heldEmphasis(frame, atSeconds * FPS, rest, duration);

/* ------------------------------------------------------------------ scene 1 */

const RATIO_DECIDES: readonly (readonly [string, string])[] = [
  ['A cache absorbs the read path', 'The mapping never changes, so the entry never goes stale'],
  ['A temporary redirect is affordable', 'Every follow is a request, and a request is a cache hit'],
  ['A read-only copy per region', 'Writes stay in one place; nothing has to agree'],
];

/**
 * Scene 1 — the two rates and the ratio between them, complete from frame 0.
 *
 * The numbers, the ratio bars and the three consequences are all drawn
 * immediately; the cues move the emphasis across them rather than introducing
 * them one at a time.
 */
function RatioScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  // Scene starts at 2.4s absolute.
  const writes = shortenerBeat(frame, 5.1, 0.5);
  const reads = shortenerBeat(frame, 10.6, 0.5);
  const decides = shortenerBeat(frame, 16.6, 0.4);

  const panelW = 440;
  const panelGap = 60;
  const panelX0 = (WIDTH - (2 * panelW + panelGap)) / 2;

  const panel = (i: number, caption: string, figure: string, sub: string, emphasis: number) => {
    const x = panelX0 + i * (panelW + panelGap);
    return (
      <g opacity={emphasis}>
        <rect
          x={x}
          y={96}
          width={panelW}
          height={172}
          rx={12}
          fill={palette.surface}
          stroke={i === 1 ? palette.accent : palette.border}
          strokeWidth={1.6}
        />
        <Label x={x + panelW / 2} y={132} size={18} color={palette.textMuted}>
          {caption}
        </Label>
        <text
          x={x + panelW / 2}
          y={204}
          textAnchor="middle"
          fontSize={54}
          fontWeight={700}
          fill={i === 1 ? palette.accent : palette.text}
          style={{ fontFamily: MONO_STACK }}
        >
          {figure}
        </text>
        <Label x={x + panelW / 2} y={238} size={16} color={palette.textMuted}>
          {sub}
        </Label>
      </g>
    );
  };

  const barX = CONTENT.left + 76;
  const barW = CONTENT.right - barX;

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top - 10} size={FONT.heading} color={palette.textMuted}>
        {'One requirement decides the design'}
      </Label>

      {panel(0, 'Writes per second at peak', '400', '10 million new links a day', writes)}
      {panel(1, 'Reads per second at peak', '36,000', '100 follows per link', reads)}

      {/* The two bars are the ratio made visible, and both are on screen from
          the first frame: the writes bar is 1/90th of the reads bar. */}
      <g>
        <Label x={CONTENT.left + 56} y={300} size={17} anchor="end" color={palette.textMuted}>
          {'write'}
        </Label>
        <rect x={barX} y={290} width={barW / 90} height={20} rx={4} fill={palette.compute} />
        <Label x={CONTENT.left + 56} y={336} size={17} anchor="end" color={palette.textMuted}>
          {'read'}
        </Label>
        <rect
          x={barX}
          y={326}
          width={barW}
          height={20}
          rx={4}
          fill={withAlpha(palette.accent, 0.75)}
        />
      </g>

      <g opacity={decides}>
        {RATIO_DECIDES.map(([heading, detail], i) => {
          const cardW = 368;
          const gap = 24;
          const x0 = (WIDTH - (3 * cardW + 2 * gap)) / 2;
          const x = x0 + i * (cardW + gap);
          return (
            <g key={heading}>
              <rect
                x={x}
                y={386}
                width={cardW}
                height={168}
                rx={12}
                fill={palette.surfaceAlt}
                stroke={palette.border}
                strokeWidth={1.4}
              />
              <Caption
                x={x + cardW / 2}
                y={424}
                lines={[heading]}
                size={21}
                color={palette.text}
                lineHeight={1.3}
              />
              <Caption
                x={x + cardW / 2}
                y={474}
                lines={wrapTo(detail, 34)}
                size={17}
                color={palette.textMuted}
                lineHeight={1.5}
              />
            </g>
          );
        })}
      </g>
    </Stage>
  );
}

/** Greedy wrap, because SVG text does not. Keeps labels inside their boxes. */
function wrapTo(text: string, maxChars: number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(' ')) {
    if (line.length === 0) line = word;
    else if (line.length + 1 + word.length <= maxChars) line = `${line} ${word}`;
    else {
      lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/* ------------------------------------------------------------------ scene 2 */

interface KeyScheme {
  /** Scene-local seconds this column takes the foreground. */
  at: number;
  name: string;
  how: string;
  good: readonly string[];
  bad: readonly string[];
}

const KEY_SCHEMES: readonly KeyScheme[] = [
  {
    at: 6,
    name: 'Counter',
    how: 'Encode a monotonic counter, in blocks of a thousand per server',
    good: ['Cannot collide', 'Shortest keys', 'No read on the write path'],
    bad: ['Keys enumerate in order', 'Needs a bit scramble', 'Gaps when a server dies'],
  },
  {
    at: 12.5,
    name: 'Hash',
    how: 'Hash the long URL and fold it into the seven-character space',
    good: ['Stateless', 'Same URL, same key'],
    bad: ['Collisions are certain at scale', 'A consistent read before every write'],
  },
  {
    at: 19,
    name: 'Pre-generated',
    how: 'A background job fills a pool; creating a link claims one',
    good: ['Uniqueness proved offline', 'No order to enumerate'],
    bad: ['A pool that can run dry', 'Another system to operate'],
  },
];

const SCHEME_W = 368;
const SCHEME_GAP = 28;
const SCHEME_X0 = (WIDTH - (3 * SCHEME_W + 2 * SCHEME_GAP)) / 2;

/** Scene 2 — three key schemes, all three on screen, emphasis moving. */
function KeySchemeScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top - 12} size={FONT.heading} color={palette.textMuted}>
        {'Three ways to make the key'}
      </Label>

      {/* The keyspace arithmetic sits above the columns from the first frame:
          it is what makes one scheme viable and another not. */}
      <rect
        x={CONTENT.left}
        y={74}
        width={CONTENT.right - CONTENT.left}
        height={50}
        rx={10}
        fill={palette.surfaceAlt}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      <text
        x={CONTENT.centreX}
        y={105}
        textAnchor="middle"
        fontSize={21}
        fontWeight={600}
        fill={palette.textMuted}
        style={{ fontFamily: MONO_STACK }}
      >
        {'62^6 = 57 billion    62^7 = 3.5 trillion    five years needs 18 billion'}
      </text>

      {KEY_SCHEMES.map((scheme, i) => {
        const x = SCHEME_X0 + i * (SCHEME_W + SCHEME_GAP);
        const emphasis = shortenerBeat(frame, scheme.at, 0.42);
        const rows = [
          ...scheme.good.map((t) => [t, palette.ok] as const),
          ...scheme.bad.map((t) => [t, palette.danger] as const),
        ];
        return (
          <g key={scheme.name} opacity={emphasis}>
            <rect
              x={x}
              y={146}
              width={SCHEME_W}
              height={414}
              rx={12}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.5}
            />
            <Label x={x + SCHEME_W / 2} y={184} size={26} weight={700} color={palette.accent}>
              {scheme.name}
            </Label>
            <Caption
              x={x + SCHEME_W / 2}
              y={224}
              lines={wrapTo(scheme.how, 36)}
              size={17}
              color={palette.textMuted}
              lineHeight={1.45}
            />
            <line
              x1={x + 28}
              y1={300}
              x2={x + SCHEME_W - 28}
              y2={300}
              stroke={palette.border}
              strokeWidth={1.3}
            />
            {rows.map(([text, tone], r) => (
              <g key={text}>
                <rect x={x + 28} y={330 + r * 40} width={9} height={9} rx={2} fill={tone} />
                <Label
                  x={x + 50}
                  y={335 + r * 40}
                  size={17}
                  anchor="start"
                  color={palette.text}
                  weight={500}
                >
                  {text}
                </Label>
              </g>
            ))}
          </g>
        );
      })}
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3 */

/**
 * Scene 3 — both redirect paths, drawn together.
 *
 * The comparison is the content, so the two rows are one scene and both are on
 * screen throughout; the cues move the emphasis and light the annotations.
 * Splitting them would rebuild the request path under the viewer twice.
 */
function RedirectScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  // Scene starts at 54s absolute.
  const negative = shortenerBeat(frame, 6.5, 0.4);
  const permanent = shortenerBeat(frame, 12.5, 0.45);
  const temporary = shortenerBeat(frame, 19, 0.45);

  const rowTop = stackTop(2, 190, 56);
  const rowA = rowTop + 95;
  const rowB = rowTop + 190 + 56 + 95;

  const nodeX = [168, 452, 736, 1020];

  const link = (i: number, y: number, tone: string, label?: string) => (
    <Arrow
      from={{ x: (nodeX[i] as number) + 68, y }}
      to={{ x: (nodeX[i + 1] as number) - 68, y }}
      color={tone}
      width={2}
      {...(label ? { label } : {})}
    />
  );

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top - 16} size={FONT.heading} color={palette.textMuted}>
        {'The same follow, two status codes'}
      </Label>

      {/* 302 — every follow arrives. */}
      <g opacity={temporary}>
        <Label x={CONTENT.left} y={rowA - 78} size={22} weight={700} anchor="start" color={palette.ok}>
          {'302 temporary: every follow is a request'}
        </Label>
        <Client x={nodeX[0] as number} y={rowA} width={116} height={84} label="browser" />
        {link(0, rowA, palette.client)}
        <Server x={nodeX[1] as number} y={rowA} width={132} height={84} label="shortener" />
        {link(1, rowA, palette.compute)}
        <Cache x={nodeX[2] as number} y={rowA} width={124} height={78} label="key cache" />
        {link(2, rowA, palette.cache)}
        <Database x={nodeX[3] as number} y={rowA} width={116} height={92} label="link store" />
        <Caption
          x={CONTENT.centreX}
          y={rowA + 105}
          lines={['Counted, and the target can be changed or switched off at any time']}
          size={18}
          color={palette.textMuted}
        />
      </g>

      {/* The negative-cache note hangs off the cache it belongs to. */}
      <g opacity={negative}>
        <rect
          x={(nodeX[2] as number) - 136}
          y={rowA - 108}
          width={272}
          height={46}
          rx={9}
          fill={palette.surfaceAlt}
          stroke={palette.warn}
          strokeWidth={1.5}
        />
        <Label x={nodeX[2] as number} y={rowA - 85} size={17} color={palette.warn}>
          {'Cache the misses too'}
        </Label>
      </g>

      {/* 301 — the request stops at the browser. */}
      <g opacity={permanent}>
        <Label
          x={CONTENT.left}
          y={rowB - 78}
          size={22}
          weight={700}
          anchor="start"
          color={palette.warn}
        >
          {'301 permanent: the browser remembers it'}
        </Label>
        <Client x={nodeX[0] as number} y={rowB} width={116} height={84} label="browser" />
        {link(0, rowB, palette.client)}
        <Cache x={nodeX[1] as number} y={rowB} width={132} height={78} label="browser cache" />
        <Arrow
          from={{ x: (nodeX[1] as number) + 68, y: rowB }}
          to={{ x: (nodeX[3] as number) - 62, y: rowB }}
          via={[{ x: nodeX[2] as number, y: rowB - 104 }]}
          color={palette.edge}
          width={2}
          label="straight to the destination"
        />
        <Server
          x={nodeX[2] as number}
          y={rowB}
          width={132}
          height={84}
          label="shortener"
          sublabel="never reached"
          dimmed
        />
        <Server x={nodeX[3] as number} y={rowB} width={116} height={84} label="destination" />
        <Caption
          x={CONTENT.centreX}
          y={rowB + 105}
          lines={['Uncountable after the first follow, and it cannot be switched off']}
          size={18}
          color={palette.textMuted}
        />
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4 */

const ABUSE_CARDS: readonly (readonly [string, string])[] = [
  ['Rate-limit creation', 'Per account and per source address, before the destination check'],
  ['Re-check destinations', 'Clean on Monday is the attack; re-scan popular links'],
  ['Keep the off switch', 'The temporary redirect is what makes this possible'],
  ['Interstitial for new links', 'Show the destination while the link is unverified'],
];

/** Scene 4 — what the happy path hides. */
function AbuseScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  // Scene starts at 80s absolute; the mitigations cue is 86s.
  const mitigations = shortenerBeat(frame, 6, 0.45);

  const cardW = 272;
  const gap = 20;
  const x0 = (WIDTH - (4 * cardW + 3 * gap)) / 2;

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 10} size={FONT.heading} color={palette.textMuted}>
        {'What the happy path hides'}
      </Label>
      <Label x={CONTENT.centreX} y={CONTENT.top + 62} size={28} weight={700} color={palette.danger}>
        {'Your domain stands in front of a destination nobody can see'}
      </Label>

      <g opacity={mitigations}>
        {ABUSE_CARDS.map(([heading, detail], i) => {
          const x = x0 + i * (cardW + gap);
          return (
            <g key={heading}>
              <rect
                x={x}
                y={222}
                width={cardW}
                height={212}
                rx={12}
                fill={palette.surface}
                stroke={palette.border}
                strokeWidth={1.5}
              />
              <rect x={x} y={222} width={cardW} height={4} rx={2} fill={palette.accent} />
              <Caption
                x={x + cardW / 2}
                y={268}
                lines={wrapTo(heading, 22)}
                size={21}
                color={palette.text}
                lineHeight={1.3}
              />
              <Caption
                x={x + cardW / 2}
                y={330}
                lines={wrapTo(detail, 26)}
                size={17}
                color={palette.textMuted}
                lineHeight={1.5}
              />
            </g>
          );
        })}
      </g>

      <Caption
        x={CONTENT.centreX}
        y={492}
        lines={[
          'None of these is a fix. Together they are the difference between a nuisance and an outage.',
        ]}
        size={19}
        color={palette.textMuted}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5 */

function ShortenerClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={CONTENT.centreX} y={248} size={FONT.heading} color={palette.accent}>
        {'The question to ask'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={312}
        lines={['Which single requirement is doing', 'the most work here, and have I let it?']}
        size={36}
        color={palette.text}
        lineHeight={1.45}
      />
      <rect
        x={CONTENT.centreX - 38}
        y={436}
        width={76}
        height={3}
        rx={2}
        fill={palette.accent}
        opacity={shortenerBeat(frame, 0.5, 0.3, 14)}
      />
    </Stage>
  );
}

export default function DesignUrlShortener() {
  return (
    <LessonVideo title={title} eyebrow="Capstone Designs" cues={cues}>
      <Scene from={2.4} durationInSeconds={23.6} name="ratio">
        <RatioScene />
      </Scene>

      <Scene from={26} durationInSeconds={28} name="keys">
        <KeySchemeScene />
      </Scene>

      <Scene from={54} durationInSeconds={26} name="redirect">
        <RedirectScene />
      </Scene>

      <Scene from={80} durationInSeconds={12.5} name="abuse">
        <AbuseScene />
      </Scene>

      <Scene from={92.5} durationInSeconds={7.7} name="closing">
        <ShortenerClosingScene />
      </Scene>
    </LessonVideo>
  );
}
