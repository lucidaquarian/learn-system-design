import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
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
import { CONTENT, FPS, WIDTH } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Design Search Autocomplete';
export const durationInFrames = narrationDuration(cues);
export { cues };

const typeBeat = (frame: number, atSeconds: number, rest = 0.45, duration = 16) =>
  heldEmphasis(frame, atSeconds * FPS, rest, duration);

/* ------------------------------------------------------------------ scene 1 */

const BUDGET_PARTS: readonly (readonly [string, number, 'net' | 'server' | 'render'])[] = [
  ['network out', 30, 'net'],
  ['server', 30, 'server'],
  ['network back', 30, 'net'],
  ['render', 10, 'render'],
];

const FORBIDDEN: readonly string[] = [
  'A database query',
  'A cross-service call',
  'A model scored per request',
];

/** Scene 1 — the budget, drawn whole from the first frame. */
function BudgetScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  // Scene starts at 2.4s absolute.
  const target = typeBeat(frame, 6.1, 0.4);
  const server = typeBeat(frame, 12.6, 0.4);
  const forbids = typeBeat(frame, 19.1, 0.35);

  const barX = CONTENT.left;
  const barW = CONTENT.right - CONTENT.left;
  const msToPx = barW / 150;
  const barY = 160;

  let cursor = 0;

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top - 10} size={FONT.heading} color={palette.textMuted}>
        {'150 milliseconds between keystrokes'}
      </Label>

      {/* The whole keystroke interval, as a track. */}
      <rect
        x={barX}
        y={barY}
        width={barW}
        height={72}
        rx={8}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />

      {BUDGET_PARTS.map(([name, ms, kind]) => {
        const x = barX + cursor * msToPx;
        const w = ms * msToPx;
        cursor += ms;
        const tone =
          kind === 'net' ? palette.route : kind === 'server' ? palette.compute : palette.cache;
        const emphasis = kind === 'server' ? server : target;
        return (
          <g key={name} opacity={emphasis}>
            <rect
              x={x + 3}
              y={barY + 3}
              width={w - 6}
              height={66}
              rx={6}
              fill={withAlpha(tone, 0.55)}
              stroke={tone}
              strokeWidth={1.4}
            />
            <Label x={x + w / 2} y={barY + 42} size={18} color={palette.text}>
              {name}
            </Label>
            <text
              x={x + w / 2}
              y={barY + 96}
              textAnchor="middle"
              fontSize={17}
              fill={palette.textMuted}
              style={{ fontFamily: MONO_STACK }}
            >
              {`${ms} ms`}
            </text>
          </g>
        );
      })}

      <g opacity={target}>
        <rect
          x={barX}
          y={barY - 26}
          width={100 * msToPx}
          height={16}
          rx={4}
          fill={withAlpha(palette.accent, 0.3)}
          stroke={palette.accent}
          strokeWidth={1.3}
        />
        <Label x={barX + 50 * msToPx} y={barY - 38} size={17} color={palette.accent}>
          {'100 ms target, end to end'}
        </Label>
      </g>

      <g opacity={server}>
        <Label x={CONTENT.centreX} y={304} size={27} weight={700} color={palette.compute}>
          {'20 to 40 milliseconds are left inside the server, queueing included'}
        </Label>
      </g>

      <g opacity={forbids}>
        <Label x={CONTENT.centreX} y={356} size={21} weight={650} color={palette.danger}>
          {'What that forbids'}
        </Label>
        {FORBIDDEN.map((item, i) => {
          const w = 368;
          const g2 = 24;
          const fx0 = (WIDTH - (3 * w + 2 * g2)) / 2;
          const x = fx0 + i * (w + g2);
          return (
            <g key={item}>
              <rect
                x={x}
                y={382}
                width={w}
                height={72}
                rx={10}
                fill={palette.surface}
                stroke={palette.danger}
                strokeWidth={1.4}
              />
              <Label x={x + w / 2} y={424} size={20} color={palette.text}>
                {item}
              </Label>
            </g>
          );
        })}
        <Label x={CONTENT.centreX} y={504} size={22} weight={650} color={palette.ok}>
          {'What it permits: one in-memory lookup that already holds the answer'}
        </Label>
        <Caption
          x={CONTENT.centreX}
          y={538}
          lines={['Illustrative: 700,000 requests a second mean, 2 million at peak - ten times the search traffic.']}
          size={17}
          color={palette.textMuted}
        />
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2 */

const TRIE_PATH = ['p', 'y', 't', 'h'] as const;
const TRIE_BRANCHES: readonly (readonly [string, string])[] = [
  ['a', 'pa\u2026'],
  ['r', 'pr\u2026'],
];
const TOP_FIVE: readonly string[] = [
  'python',
  'python tutorial',
  'python dict',
  'python regex',
  'pythagoras',
];

/** Scene 2 — the trie, with the answer stored at the node. */
function TrieScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  // Scene starts at 28s absolute.
  const walk = typeBeat(frame, 6.5, 0.45);
  const stored = typeBeat(frame, 13, 0.4);

  const nodeY = 196;
  const x0 = CONTENT.left + 90;
  const step = 150;

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top - 14} size={FONT.heading} color={palette.textMuted}>
        {'Every node is a prefix'}
      </Label>

      {TRIE_PATH.map((ch, i) => {
        const x = x0 + i * step;
        const prefix = TRIE_PATH.slice(0, i + 1).join('');
        return (
          <g key={ch} opacity={i === 0 ? 1 : walk}>
            <circle
              cx={x}
              cy={nodeY}
              r={34}
              fill={withAlpha(palette.route, 0.35)}
              stroke={palette.route}
              strokeWidth={1.8}
            />
            <Label x={x} y={nodeY + 8} size={26} weight={700} color={palette.text}>
              {ch}
            </Label>
            <text
              x={x}
              y={nodeY + 62}
              textAnchor="middle"
              fontSize={17}
              fill={palette.textMuted}
              style={{ fontFamily: MONO_STACK }}
            >
              {prefix}
            </text>
            {i < TRIE_PATH.length - 1 ? (
              <Arrow
                from={{ x: x + 36, y: nodeY }}
                to={{ x: x + step - 36, y: nodeY }}
                color={palette.route}
                width={1.6}
              />
            ) : null}
          </g>
        );
      })}

      {/* Branches that are not taken, so the tree is a tree from frame zero. */}
      {TRIE_BRANCHES.map(([ch, label], i) => (
        <g key={ch} opacity={0.5}>
          <circle
            cx={x0 + step * 0.72}
            cy={nodeY + (i === 0 ? -92 : 92)}
            r={26}
            fill="none"
            stroke={palette.border}
            strokeWidth={1.5}
          />
          <Label x={x0 + step * 0.72} y={nodeY + (i === 0 ? -84 : 100)} size={20} color={palette.textMuted}>
            {ch}
          </Label>
          <Arrow
            from={{ x: x0 + 30, y: nodeY + (i === 0 ? -16 : 16) }}
            to={{ x: x0 + step * 0.72 - 24, y: nodeY + (i === 0 ? -74 : 74) }}
            color={palette.border}
            width={1.3}
          />
          <Label
            x={x0 + step * 0.72 + 56}
            y={nodeY + (i === 0 ? -84 : 100)}
            size={17}
            anchor="start"
            color={palette.textMuted}
          >
            {label}
          </Label>
        </g>
      ))}

      {/* The answer, stored at the node you land on. */}
      <g opacity={stored}>
        <rect
          x={CONTENT.right - 470}
          y={110}
          width={470}
          height={268}
          rx={12}
          fill={palette.surface}
          stroke={palette.ok}
          strokeWidth={1.6}
        />
        <Label x={CONTENT.right - 235} y={148} size={21} weight={700} color={palette.ok}>
          {'Precomputed at this node'}
        </Label>
        {TOP_FIVE.map((entry, i) => (
          <g key={entry}>
            <rect
              x={CONTENT.right - 440}
              y={168 + i * 40}
              width={410}
              height={34}
              rx={6}
              fill={withAlpha(palette.ok, 0.1)}
            />
            <text
              x={CONTENT.right - 424}
              y={191 + i * 40}
              fontSize={18}
              fill={palette.text}
              style={{ fontFamily: MONO_STACK }}
            >
              {entry}
            </text>
          </g>
        ))}
        <Arrow
          from={{ x: x0 + 3 * step + 38, y: nodeY }}
          to={{ x: CONTENT.right - 480, y: nodeY }}
          color={palette.ok}
          width={1.7}
        />
      </g>

      <rect
        x={CONTENT.left}
        y={426}
        width={CONTENT.right - CONTENT.left}
        height={128}
        rx={12}
        fill={palette.surfaceAlt}
        stroke={palette.border}
        strokeWidth={1.5}
      />
      <Label x={CONTENT.centreX} y={464} size={24} weight={700} color={palette.text}>
        {'No subtree walk, no scoring, no sorting at request time'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={500}
        lines={[
          'Ranking happened at build time, from frequency and recency. Personalisation merges on the client,',
          'so the server\u2019s answer stays the same for everybody - and therefore cacheable.',
        ]}
        size={18}
        color={palette.textMuted}
        lineHeight={1.5}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3 */

/** Scene 3 — build offline, swap a pointer, and keep trending on its own path. */
function SwapScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  // Scene starts at 48s absolute.
  const swap = typeBeat(frame, 7, 0.45);
  const twoCopies = typeBeat(frame, 14, 0.4);
  const trending = typeBeat(frame, 21, 0.4);

  const nodeY = 180;

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top - 14} size={FONT.heading} color={palette.textMuted}>
        {'Built offline, never modified in place'}
      </Label>

      <Server
        x={CONTENT.left + 150}
        y={nodeY}
        width={260}
        height={82}
        label="Build job"
        sublabel="query logs, every few hours"
        color={palette.compute}
      />
      <Arrow
        from={{ x: CONTENT.left + 282, y: nodeY }}
        to={{ x: CONTENT.centreX - 134, y: nodeY }}
        color={palette.compute}
        width={1.7}
      />
      <Database
        x={CONTENT.centreX}
        y={nodeY}
        width={250}
        height={92}
        label="Index v41"
        sublabel="immutable artefact"
        color={palette.data}
      />
      <Arrow
        from={{ x: CONTENT.centreX + 134, y: nodeY }}
        to={{ x: CONTENT.right - 282, y: nodeY }}
        color={palette.data}
        width={1.7}
      />
      <Server
        x={CONTENT.right - 150}
        y={nodeY}
        width={260}
        height={82}
        label="Serving node"
        color={palette.route}
      />

      <g opacity={twoCopies}>
        <rect
          x={CONTENT.right - 300}
          y={272}
          width={300}
          height={146}
          rx={12}
          fill={palette.surface}
          stroke={palette.border}
          strokeWidth={1.4}
        />
        <rect
          x={CONTENT.right - 280}
          y={292}
          width={122}
          height={56}
          rx={8}
          fill={withAlpha(palette.textMuted, 0.18)}
          stroke={palette.textMuted}
          strokeWidth={1.3}
        />
        <Label x={CONTENT.right - 219} y={326} size={18} color={palette.textMuted}>
          {'v40'}
        </Label>
        <rect
          x={CONTENT.right - 142}
          y={292}
          width={122}
          height={56}
          rx={8}
          fill={withAlpha(palette.ok, 0.22)}
          stroke={palette.ok}
          strokeWidth={1.5}
        />
        <Label x={CONTENT.right - 81} y={326} size={18} color={palette.ok}>
          {'v41'}
        </Label>
        <Label x={CONTENT.right - 150} y={380} size={18} color={palette.text}>
          {'two copies, briefly'}
        </Label>
        <Label x={CONTENT.right - 150} y={406} size={17} color={palette.textMuted}>
          {'which is what the node is sized for'}
        </Label>
      </g>

      <g opacity={swap}>
        <rect
          x={CONTENT.left}
          y={272}
          width={700}
          height={146}
          rx={12}
          fill={palette.surfaceAlt}
          stroke={palette.accent}
          strokeWidth={1.6}
        />
        <Label x={CONTENT.left + 350} y={310} size={25} weight={700} color={palette.accent}>
          {'The swap is a pointer move'}
        </Label>
        <Caption
          x={CONTENT.left + 350}
          y={348}
          lines={[
            'Atomic to every reader, impossible to leave half-applied,',
            'and a rollback is pointing back at the old one.',
          ]}
          size={18}
          color={palette.textMuted}
          lineHeight={1.5}
        />
      </g>

      <g opacity={trending}>
        <rect
          x={CONTENT.left}
          y={440}
          width={CONTENT.right - CONTENT.left}
          height={118}
          rx={12}
          fill={palette.surface}
          stroke={palette.warn}
          strokeWidth={1.5}
        />
        <Label x={CONTENT.centreX} y={478} size={24} weight={700} color={palette.warn}>
          {'A second, tiny path for what is trending right now'}
        </Label>
        <Caption
          x={CONTENT.centreX}
          y={514}
          lines={[
            'Consulted first, rebuilt every minute or two. Making one structure do both jobs is how this design usually fails.',
          ]}
          size={18}
          color={palette.textMuted}
        />
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4 */

const INITIAL_FREQ: readonly (readonly [string, number])[] = [
  ['a', 7],
  ['b', 6],
  ['c', 9],
  ['d', 4],
  ['e', 3],
  ['f', 5],
  ['g', 4],
  ['h', 6],
  ['i', 4],
  ['j', 2],
  ['k', 1.5],
  ['l', 3],
  ['m', 5],
  ['n', 3],
  ['o', 3],
  ['p', 5],
  ['q', 0.5],
  ['r', 3],
  ['s', 8],
  ['t', 6],
  ['u', 1],
  ['v', 1],
  ['w', 6],
  ['x', 0.3],
  ['y', 1],
  ['z', 0.4],
];

/** Scene 4 — replicate rather than shard, and why the first letter is the worst key. */
function ShardScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  // Scene starts at 76s absolute.
  const histogram = typeBeat(frame, 7, 0.4);
  const cannotSplit = typeBeat(frame, 14, 0.4);

  const barW = (CONTENT.right - CONTENT.left) / INITIAL_FREQ.length;
  const baseY = 404;
  const maxH = 150;

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top - 14} size={FONT.heading} color={palette.textMuted}>
        {'A few gigabytes, and a trivial write rate'}
      </Label>

      <rect
        x={CONTENT.left}
        y={104}
        width={CONTENT.right - CONTENT.left}
        height={104}
        rx={12}
        fill={palette.surfaceAlt}
        stroke={palette.ok}
        strokeWidth={1.6}
      />
      <Label x={CONTENT.centreX} y={142} size={26} weight={700} color={palette.ok}>
        {'It fits on one machine, so replicate it to every node'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={178}
        lines={['Every node answers every query. No routing layer, no cross-shard read, no rebalancing.']}
        size={18}
        color={palette.textMuted}
      />

      <g opacity={histogram}>
        <Label x={CONTENT.centreX} y={248} size={22} weight={650} color={palette.danger}>
          {'And if you must shard, not by first character'}
        </Label>
        {INITIAL_FREQ.map(([letter, freq]) => {
          const i = INITIAL_FREQ.findIndex(([l]) => l === letter);
          const h = (freq / 9) * maxH;
          const hot = freq >= 6;
          return (
            <g key={letter}>
              <rect
                x={CONTENT.left + i * barW + 4}
                y={baseY - h}
                width={barW - 8}
                height={h}
                rx={3}
                fill={hot ? palette.danger : withAlpha(palette.route, 0.65)}
              />
              <text
                x={CONTENT.left + i * barW + barW / 2}
                y={baseY + 24}
                textAnchor="middle"
                fontSize={18}
                fill={hot ? palette.danger : palette.textMuted}
                style={{ fontFamily: MONO_STACK }}
              >
                {letter}
              </text>
            </g>
          );
        })}
      </g>

      <g opacity={cannotSplit}>
        <rect
          x={CONTENT.left}
          y={452}
          width={CONTENT.right - CONTENT.left}
          height={106}
          rx={12}
          fill={palette.surface}
          stroke={palette.danger}
          strokeWidth={1.6}
        />
        <Label x={CONTENT.centreX} y={490} size={24} weight={700} color={palette.danger}>
          {'You cannot split a letter, so adding shards does not fix that hotspot'}
        </Label>
        <Caption
          x={CONTENT.centreX}
          y={526}
          lines={['Hash the first few characters instead. Locality buys nothing here, because a lookup is one prefix.']}
          size={18}
          color={palette.textMuted}
        />
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5 */

function AutocompleteClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={CONTENT.centreX} y={244} size={FONT.heading} color={palette.accent}>
        {'The question to ask'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={308}
        lines={['What is the budget inside the server', 'once the network has taken its share -', 'and what does that forbid?']}
        size={34}
        color={palette.text}
        lineHeight={1.45}
      />
      <rect
        x={CONTENT.centreX - 38}
        y={466}
        width={76}
        height={3}
        rx={2}
        fill={palette.accent}
        opacity={typeBeat(frame, 0.5, 0.3, 14)}
      />
    </Stage>
  );
}

export default function DesignAutocomplete() {
  return (
    <LessonVideo title={title} eyebrow="Capstone Designs" cues={cues}>
      <Scene from={2.4} durationInSeconds={25.6} name="budget">
        <BudgetScene />
      </Scene>

      <Scene from={28} durationInSeconds={20} name="trie">
        <TrieScene />
      </Scene>

      <Scene from={48} durationInSeconds={28} name="swap">
        <SwapScene />
      </Scene>

      <Scene from={76} durationInSeconds={21} name="sharding">
        <ShardScene />
      </Scene>

      <Scene from={97} durationInSeconds={7.7} name="closing">
        <AutocompleteClosingScene />
      </Scene>
    </LessonVideo>
  );
}
