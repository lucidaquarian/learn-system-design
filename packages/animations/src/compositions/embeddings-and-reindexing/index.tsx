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
  hash32,
  heldEmphasis,
  interpolate,
  usePalette,
  withAlpha,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CONTENT, FPS, HEIGHT, WIDTH } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Embeddings, Drift, and the Re-index Problem';
export const durationInFrames = narrationDuration(cues);
export { cues };

const beat = (frame: number, at: number, rest = 0.45, duration = 16) =>
  heldEmphasis(frame, at * FPS, rest, duration);

const rand = (seed: string) => hash32(seed) / 0xffffffff;

/* ------------------------------------------------------------------ scene 1 */

/** One strip of a vector: cells whose shade stands in for the numbers. */
function VectorStrip({
  x,
  y,
  cells,
  cellWidth,
  colour,
  seed,
  opacity = 1,
}: {
  x: number;
  y: number;
  cells: number;
  cellWidth: number;
  colour: string;
  seed: string;
  opacity?: number;
}) {
  return (
    <g opacity={opacity}>
      {Array.from({ length: cells }, (_, i) => (
        <rect
          key={i}
          x={x + i * (cellWidth + 2)}
          y={y}
          width={cellWidth}
          height={34}
          rx={3}
          fill={withAlpha(colour, 0.2 + 0.72 * rand(`${seed}-${i}`))}
        />
      ))}
      <rect
        x={x - 4}
        y={y - 4}
        width={cells * (cellWidth + 2) + 6}
        height={42}
        rx={6}
        fill="none"
        stroke={colour}
        strokeWidth={1.3}
        opacity={0.7}
      />
    </g>
  );
}

const DOC_X = 96;
const DOC_Y = 186;
const DOC_W = 212;
const DOC_H = 290;

function OneTextTwoModelsScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const SECOND = 5.6;
  const COMPARE = 11.8;

  const second = beat(frame, SECOND, 0.4, 18);
  const compare = beat(frame, COMPARE, 0.12, 18);

  const row = (i: number) => (i === 0 ? 248 : 410);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 22} size={FONT.heading} color={palette.textMuted}>
        {'One document, two embedding models'}
      </Label>

      {/* The source document, unchanged throughout. */}
      <rect
        x={DOC_X}
        y={DOC_Y}
        width={DOC_W}
        height={DOC_H}
        rx={10}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.5}
      />
      {Array.from({ length: 11 }, (_, i) => (
        <rect
          key={i}
          x={DOC_X + 22}
          y={DOC_Y + 34 + i * 22}
          width={(DOC_W - 44) * (0.55 + 0.45 * rand(`er-line-${i}`))}
          height={8}
          rx={4}
          fill={palette.textMuted}
          opacity={0.42}
        />
      ))}
      <Label x={DOC_X + DOC_W / 2} y={DOC_Y + DOC_H + 28} size={17} color={palette.text}>
        {'the same text'}
      </Label>

      {[0, 1].map((i) => {
        const lit = i === 0 ? 1 : second;
        const colour = i === 0 ? palette.route : palette.edge;
        return (
          <g key={i} opacity={lit}>
            <Arrow
              from={{ x: DOC_X + DOC_W + 8, y: DOC_Y + DOC_H / 2 }}
              to={{ x: 414, y: row(i) }}
              color={palette.textMuted}
              width={1.8}
              opacity={0.7}
            />
            <Server
              x={486}
              y={row(i)}
              width={132}
              height={66}
              label={i === 0 ? 'model A' : 'model B'}
              color={colour}
            />
            <VectorStrip
              x={606}
              y={row(i) - 17}
              cells={i === 0 ? 26 : 16}
              cellWidth={18}
              colour={colour}
              seed={`er-vec-${i}`}
            />
            <Label
              x={606}
              y={row(i) + 42}
              size={16}
              anchor="start"
              color={palette.textMuted}
              mono
            >
              {i === 0 ? '1,536 dimensions' : '768 dimensions'}
            </Label>
          </g>
        );
      })}

      {/* The verdict sits in an outlined slot from the first frame. */}
      <g opacity={0.35 + 0.65 * compare}>
        <rect
          x={606}
          y={490}
          width={CONTENT.right - 626}
          height={68}
          rx={10}
          fill={compare > 0.1 ? withAlpha(palette.danger, 0.12) : 'none'}
          stroke={palette.danger}
          strokeWidth={1.5}
          strokeDasharray={compare > 0.9 ? undefined : '8 7'}
        />
        <Caption
          x={606 + (CONTENT.right - 626) / 2}
          y={518}
          lines={[
            'A distance between a model A vector and a model B vector',
            'is not a worse answer. It is an unrelated one.',
          ]}
          size={17}
          color={palette.text}
          lineHeight={1.5}
        />
      </g>
      <line
        x1={592}
        y1={row(0) + 24}
        x2={592}
        y2={row(1) - 24}
        stroke={palette.danger}
        strokeWidth={2}
        opacity={0.25 + 0.65 * compare}
      />
      <g opacity={compare}>
        <line x1={584} y1={322} x2={600} y2={338} stroke={palette.danger} strokeWidth={2.6} />
        <line x1={600} y1={322} x2={584} y2={338} stroke={palette.danger} strokeWidth={2.6} />
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2 */

const GOOD_HITS = [
  'Payment authorisation failures',
  'Why a card is declined',
  'Retrying a failed charge',
];
const NOISE_HITS = ['Shipping to the Isle of Man', 'Change your billing email', 'Holiday opening hours'];

function MixedIndexScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const NOISE = 5.4;
  const SCHEMA = 11.8;

  const noise = beat(frame, NOISE, 0.12, 18);
  const schema = beat(frame, SCHEMA, 0.3, 18);

  const RESULT_X = 668;
  const RESULT_W = CONTENT.right - RESULT_X;
  const resultY = (i: number) => 236 + i * 74;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 22} size={FONT.heading} color={palette.textMuted}>
        {'A query embedded with the wrong model'}
      </Label>

      {/* Left: the query, its model, and the index it is asked of. */}
      <rect
        x={CONTENT.left}
        y={160}
        width={520}
        height={62}
        rx={10}
        fill={palette.surface}
        stroke={palette.client}
        strokeWidth={1.5}
      />
      <Label x={CONTENT.left + 22} y={191} size={20} anchor="start" color={palette.text}>
        {'\u201cmy card was declined\u201d'}
      </Label>

      <Server x={192} y={300} width={150} height={70} label="model B" sublabel="the new one" color={palette.edge} />
      <Arrow
        from={{ x: 192, y: 230 }}
        to={{ x: 192, y: 262 }}
        color={palette.textMuted}
        width={1.8}
      />
      <VectorStrip x={120} y={392} cells={16} cellWidth={17} colour={palette.edge} seed="er-q" />

      <Database x={476} y={300} width={116} height={92} label="index" sublabel="built with model A" />
      <Arrow
        from={{ x: 300, y: 378 }}
        to={{ x: 410, y: 306 }}
        curve={16}
        color={palette.edge}
        width={2}
      />
      {Array.from({ length: 12 }, (_, i) => (
        <rect
          key={i}
          x={436 + (i % 4) * 22}
          y={408 + Math.floor(i / 4) * 22}
          width={16}
          height={16}
          rx={3}
          fill={palette.route}
          opacity={0.55}
        />
      ))}
      <Label x={476} y={484} size={15} color={palette.route} mono>
        {'every vector: model A'}
      </Label>

      {/* Right: the result list, which is the point of the scene. */}
      <rect
        x={RESULT_X}
        y={176}
        width={RESULT_W}
        height={272}
        rx={12}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      <Label x={RESULT_X + 22} y={208} size={16} anchor="start" color={palette.textMuted}>
        {'what comes back'}
      </Label>
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect
            x={RESULT_X + 20}
            y={resultY(i) - 22}
            width={RESULT_W - 40}
            height={52}
            rx={8}
            fill={withAlpha(noise > 0.5 ? palette.danger : palette.ok, 0.1)}
            stroke={noise > 0.5 ? palette.danger : palette.ok}
            strokeWidth={1.3}
          />
          <Label
            x={RESULT_X + 38}
            y={resultY(i) + 4}
            size={17}
            anchor="start"
            color={noise > 0.5 ? palette.danger : palette.text}
          >
            {(noise > 0.5 ? NOISE_HITS[i] : GOOD_HITS[i]) as string}
          </Label>
        </g>
      ))}
      <text
        x={CONTENT.right - 22}
        y={212}
        textAnchor="end"
        fontSize={17}
        fontWeight={650}
        fill={palette.ok}
        style={{ fontFamily: MONO_STACK }}
      >
        {'200 OK \u00b7 7 ms'}
      </text>
      <Caption
        x={RESULT_X + RESULT_W / 2}
        y={478}
        lines={['Nothing failed. Nothing is logged.']}
        size={18}
        color={palette.danger}
        opacity={0.3 + 0.7 * noise}
      />

      {/* The fix: one string that makes the mismatch loud. */}
      <g opacity={0.4 + 0.6 * schema}>
        <rect
          x={CONTENT.left}
          y={514}
          width={CONTENT.right - CONTENT.left}
          height={64}
          rx={10}
          fill={schema > 0.1 ? withAlpha(palette.ok, 0.1) : 'none'}
          stroke={palette.ok}
          strokeWidth={1.5}
          strokeDasharray={schema > 0.9 ? undefined : '8 7'}
        />
        <text
          x={CONTENT.centreX}
          y={554}
          textAnchor="middle"
          fontSize={23}
          fontWeight={650}
          fill={palette.ok}
          style={{ fontFamily: MONO_STACK }}
        >
          {'index name = corpus + model + version + chunking'}
        </text>
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3 */

const MIGRATION_STAGES = [
  { at: 0.06, label: 'v1 serving' },
  { at: 0.3, label: 'build v2 beside it' },
  { at: 0.6, label: 'compare offline' },
  { at: 0.84, label: 'flip the flag' },
];

function MigrationScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const TIME = 6.5;
  const BUILD = 13.0;
  const COMPARE = 19.5;
  const FLIP = 25.0;

  const time = beat(frame, TIME, 0.3, 18);
  const build = beat(frame, BUILD, 0.35, 18);
  const compare = beat(frame, COMPARE, 0.35, 18);
  const flip = beat(frame, FLIP, 0.25, 18);

  const LANE_X = CONTENT.left + 150;
  const LANE_W = CONTENT.right - LANE_X - 20;
  const atX = (t: number) => LANE_X + LANE_W * t;
  const CUTOVER = 0.84;

  const buildFill = interpolate(frame, [BUILD * FPS, (BUILD + 4.5) * FPS], [0.3, CUTOVER]);
  // At the cutover the lanes trade places: v2 runs on to the end of the band,
  // v1 stops there and stays only as the thing you can flip back to.
  const serveOut = interpolate(frame, [FLIP * FPS, (FLIP + 1.4) * FPS], [CUTOVER, 1]);
  const retire = interpolate(frame, [FLIP * FPS, (FLIP + 1.4) * FPS], [1, CUTOVER]);

  const stat = (i: number, head: string, body: string, lit: number) => {
    const w = (CONTENT.right - CONTENT.left - 32) / 3;
    const x = CONTENT.left + i * (w + 16);
    return (
      <g key={head} opacity={0.5 + 0.5 * lit}>
        <rect
          x={x}
          y={118}
          width={w}
          height={86}
          rx={10}
          fill={palette.surface}
          stroke={palette.border}
          strokeWidth={1.4}
        />
        <text
          x={x + w / 2}
          y={154}
          textAnchor="middle"
          fontSize={25}
          fontWeight={700}
          fill={i === 0 ? palette.data : palette.warn}
          style={{ fontFamily: MONO_STACK }}
        >
          {head}
        </text>
        <Caption x={x + w / 2} y={182} lines={[body]} size={16} color={palette.textMuted} />
      </g>
    );
  };

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 22} size={FONT.heading} color={palette.textMuted}>
        {'Re-embedding is a migration, not a setting'}
      </Label>

      {stat(0, '16 billion', '40M chunks at ~400 tokens', 1)}
      {stat(1, '5.5 hours', 'at 2,000 chunks a second', time)}
      {stat(2, '2 days', 'at 200 chunks a second', time)}

      {/* Two lanes, both present from the first frame; the cues fill them. */}
      {[0, 1].map((lane) => {
        const y = 288 + lane * 108;
        const isOld = lane === 0;
        const start = isOld ? 0 : 0.3;
        const end = isOld ? retire : Math.max(buildFill, serveOut);
        const tone = isOld ? (flip > 0.5 ? palette.textMuted : palette.ok) : flip > 0.5 ? palette.ok : palette.data;
        return (
          <g key={lane} opacity={isOld ? 1 : 0.5 + 0.5 * build}>
            <Label x={CONTENT.left} y={y} size={19} anchor="start" weight={650} color={tone}>
              {isOld ? 'v1 index' : 'v2 index'}
            </Label>
            <rect
              x={LANE_X}
              y={y - 21}
              width={LANE_W}
              height={42}
              rx={8}
              fill="none"
              stroke={palette.border}
              strokeWidth={1.3}
              strokeDasharray="8 7"
            />
            <rect
              x={atX(start)}
              y={y - 21}
              width={Math.max(0, atX(end) - atX(start))}
              height={42}
              rx={8}
              fill={withAlpha(tone, 0.26)}
              stroke={tone}
              strokeWidth={1.6}
            />
            <Label x={atX(start) + 16} y={y} size={16} anchor="start" color={tone}>
              {isOld ? (flip > 0.5 ? 'kept for rollback' : 'answers every query') : 'embedding, in the background'}
            </Label>
          </g>
        );
      })}

      {/* Stage markers under the lanes. */}
      {MIGRATION_STAGES.map((stage, i) => {
        const lit = [1, build, compare, flip][i] as number;
        return (
          <g key={stage.label} opacity={0.45 + 0.55 * lit}>
            <line
              x1={atX(stage.at)}
              y1={250}
              x2={atX(stage.at)}
              y2={458}
              stroke={i === 3 ? palette.accent : palette.border}
              strokeWidth={i === 3 ? 2 : 1.2}
              strokeDasharray={i === 3 ? undefined : '6 6'}
            />
            <circle cx={atX(stage.at)} cy={472} r={7} fill={i === 3 ? palette.accent : palette.textMuted} />
            <Caption
              x={atX(stage.at)}
              y={500}
              lines={[stage.label]}
              size={16}
              color={i === 3 ? palette.accent : palette.text}
            />
          </g>
        );
      })}

      <Caption
        x={CONTENT.centreX}
        y={556}
        lines={['The old index is what makes the new one safe to try \u2014 and the rollback a flag.']}
        size={18}
        color={palette.textMuted}
        opacity={0.4 + 0.6 * flip}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4 */

function ChunkingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const RESPLIT = 6.5;
  const DERIVED = 12.5;

  const resplit = beat(frame, RESPLIT, 0.4, 18);
  const derived = beat(frame, DERIVED, 0.4, 18);

  const column = (x: number, pieces: number, heading: string, tone: string, lit: number) => {
    const H = 218;
    const top = 166;
    const pieceH = H / pieces;
    return (
      <g opacity={lit}>
        <Label x={x + 108} y={142} size={21} weight={650} color={tone}>
          {heading}
        </Label>
        {Array.from({ length: pieces }, (_, i) => (
          <g key={i}>
            <rect
              x={x}
              y={top + i * pieceH + 3}
              width={216}
              height={pieceH - 6}
              rx={7}
              fill={withAlpha(tone, 0.16)}
              stroke={tone}
              strokeWidth={1.4}
            />
            {Array.from({ length: Math.max(2, Math.round(pieceH / 18) - 1) }, (_, k) => (
              <rect
                key={k}
                x={x + 14}
                y={top + i * pieceH + 16 + k * 16}
                width={188 * (0.5 + 0.48 * rand(`er-ct-${pieces}-${i}-${k}`))}
                height={5}
                rx={2.5}
                fill={tone}
                opacity={0.45}
              />
            ))}
          </g>
        ))}
        {Array.from({ length: pieces }, (_, i) => (
          <VectorStrip
            key={i}
            x={x + 248}
            y={top + i * pieceH + pieceH / 2 - 17}
            cells={7}
            cellWidth={16}
            colour={tone}
            seed={`er-chunk-${pieces}-${i}`}
          />
        ))}
        <Label x={x + 108} y={top + H + 26} size={16} color={palette.textMuted}>
          {`${pieces} chunks, ${pieces} vectors`}
        </Label>
      </g>
    );
  };

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 22} size={FONT.heading} color={palette.textMuted}>
        {'The chunking is in the index too'}
      </Label>

      {column(CONTENT.left + 26, 6, '400 tokens, 50 overlap', palette.route, 1)}
      <line
        x1={CONTENT.centreX}
        y1={134}
        x2={CONTENT.centreX}
        y2={420}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      {column(CONTENT.centreX + 54, 3, '800 tokens, 100 overlap', palette.warn, 0.45 + 0.55 * resplit)}

      <Caption
        x={CONTENT.centreX}
        y={452}
        lines={['Not some of the vectors. All of them.']}
        size={20}
        color={palette.warn}
        opacity={0.3 + 0.7 * resplit}
      />

      {/* The relationship that makes any of this survivable. */}
      <g opacity={0.4 + 0.6 * derived}>
        <rect
          x={CONTENT.left}
          y={482}
          width={CONTENT.right - CONTENT.left}
          height={96}
          rx={10}
          fill={derived > 0.1 ? withAlpha(palette.data, 0.09) : 'none'}
          stroke={palette.data}
          strokeWidth={1.5}
          strokeDasharray={derived > 0.9 ? undefined : '8 7'}
        />
        <Database x={188} y={520} width={74} height={50} label="documents" />
        <Arrow
          from={{ x: 240, y: 520 }}
          to={{ x: 468, y: 520 }}
          color={palette.textMuted}
          width={1.8}
          label="chunk, embed"
        />
        <rect
          x={486}
          y={500}
          width={170}
          height={40}
          rx={8}
          fill={withAlpha(palette.route, 0.2)}
          stroke={palette.route}
          strokeWidth={1.4}
        />
        <Label x={571} y={520} size={16} color={palette.text}>
          {'vector index'}
        </Label>
        <Caption
          x={940}
          y={512}
          lines={[
            'Documents are the system of record.',
            'The index is derived \u2014 losing it costs compute, not information.',
          ]}
          size={17}
          color={palette.text}
          lineHeight={1.5}
        />
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5 */

function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={248} size={FONT.heading} color={palette.accent}>
        {'Before any embedding change'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={312}
        lines={['What has to be recomputed,', 'and how will we know it worked?']}
        size={38}
        color={palette.text}
        lineHeight={1.4}
      />
      <rect
        x={CONTENT.centreX - 38}
        y={438}
        width={76}
        height={3}
        rx={2}
        fill={palette.accent}
        opacity={beat(frame, 0.5, 0.3, 14)}
      />
    </Stage>
  );
}

export default function EmbeddingsAndReindexing() {
  return (
    <LessonVideo title={title} eyebrow="AI Infrastructure" cues={cues}>
      <Scene from={2.4} durationInSeconds={18.6} name="two-models">
        <OneTextTwoModelsScene />
      </Scene>

      <Scene from={21} durationInSeconds={18} name="mixed-index">
        <MixedIndexScene />
      </Scene>

      <Scene from={39} durationInSeconds={30} name="migration">
        <MigrationScene />
      </Scene>

      <Scene from={69} durationInSeconds={18} name="chunking">
        <ChunkingScene />
      </Scene>

      <Scene from={87} durationInSeconds={7.7} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
