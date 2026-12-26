import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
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

export const title = 'Design Video Streaming';
export const durationInFrames = narrationDuration(cues);
export { cues };

const videoBeat = (frame: number, atSeconds: number, rest = 0.45, duration = 16) =>
  heldEmphasis(frame, atSeconds * FPS, rest, duration);

/** Greedy wrap, because SVG text does not wrap or clip. */
function videoWrap(text: string, maxChars: number): string[] {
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

/* ------------------------------------------------------------------ scene 1 */

const SUBSYSTEMS: readonly (readonly [string, string, string])[] = [
  ['Upload', 'A long transfer that will fail', 'Chunked and resumable. The original is written once and never modified.'],
  ['Transcode', 'A perfectly parallel batch pipeline', 'One job per segment per rendition. Idempotent, so a retry is free.'],
  ['Deliver', 'Mostly somebody else\u2019s network', 'Immutable segments at the edge. The origin serves only misses.'],
];

/** Scene 1 — the three systems hiding behind one name. */
function ThreeSystemsScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  // Scene starts at 2.4s absolute.
  const shapes = videoBeat(frame, 6.1, 0.5);

  const colW = 368;
  const gap = 24;
  const x0 = (WIDTH - (3 * colW + 2 * gap)) / 2;
  const tones = [palette.client, palette.compute, palette.edge];

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top - 10} size={FONT.heading} color={palette.textMuted}>
        {'Three systems wearing one name'}
      </Label>

      {SUBSYSTEMS.map(([name, shape, note], i) => {
        const x = x0 + i * (colW + gap);
        const tone = tones[i];
        return (
          <g key={name}>
            <rect
              x={x}
              y={120}
              width={colW}
              height={310}
              rx={12}
              fill={palette.surface}
              stroke={tone}
              strokeWidth={1.6}
            />
            <Label x={x + colW / 2} y={168} size={30} weight={700} color={tone}>
              {name}
            </Label>
            <g opacity={shapes}>
              <Caption
                x={x + colW / 2}
                y={234}
                lines={videoWrap(shape, 26)}
                size={21}
                color={palette.text}
                lineHeight={1.4}
              />
              <Caption
                x={x + colW / 2}
                y={318}
                lines={videoWrap(note, 32)}
                size={17}
                color={palette.textMuted}
                lineHeight={1.5}
              />
            </g>
          </g>
        );
      })}

      <rect
        x={x0}
        y={462}
        width={3 * colW + 2 * gap}
        height={84}
        rx={12}
        fill={palette.surfaceAlt}
        stroke={palette.border}
        strokeWidth={1.5}
      />
      <Label x={CONTENT.centreX} y={498} size={23} weight={650} color={palette.text}>
        {'They share a storage layer, and almost nothing else'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={528}
        lines={['Illustrative: 500,000 hours uploaded a day, a billion viewing hours a day.']}
        size={17}
        color={palette.textMuted}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2 */

const LADDER: readonly (readonly [string, number])[] = [
  ['240p', 0.3],
  ['360p', 0.7],
  ['480p', 1.2],
  ['720p', 2.5],
  ['1080p', 5],
  ['2160p', 16],
];

/** Scene 2 — the ladder, and the two numbers that follow from it. */
function BudgetScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  // Scene starts at 15s absolute.
  const stored = videoBeat(frame, 6.5, 0.4);
  const egress = videoBeat(frame, 13, 0.4);
  const verdict = videoBeat(frame, 20, 0.35);

  const rowH = 46;
  const topY = 118;
  const barX = CONTENT.left + 120;
  const barMax = 300;

  const figure = (x: number, y: number, value: string, caption: string, tone: string, o: number) => (
    <g opacity={o}>
      <rect
        x={x}
        y={y}
        width={492}
        height={118}
        rx={12}
        fill={palette.surface}
        stroke={tone}
        strokeWidth={1.6}
      />
      <text
        x={x + 246}
        y={y + 60}
        textAnchor="middle"
        fontSize={44}
        fontWeight={700}
        fill={tone}
        style={{ fontFamily: MONO_STACK }}
      >
        {value}
      </text>
      <Caption
        x={x + 246}
        y={y + 90}
        lines={videoWrap(caption, 46)}
        size={17}
        color={palette.textMuted}
        lineHeight={1.4}
      />
    </g>
  );

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top - 14} size={FONT.heading} color={palette.textMuted}>
        {'The ladder decides the bill'}
      </Label>

      {LADDER.map(([name, mbps], i) => {
        const y = topY + i * rowH;
        return (
          <g key={name}>
            <Label x={CONTENT.left} y={y + 20} size={19} anchor="start" color={palette.text}>
              {name}
            </Label>
            <rect
              x={barX}
              y={y + 6}
              width={Math.max(8, (mbps / 16) * barMax)}
              height={26}
              rx={5}
              fill={withAlpha(palette.data, 0.75)}
            />
            <text
              x={barX + barMax + 16}
              y={y + 26}
              fontSize={18}
              fill={palette.textMuted}
              style={{ fontFamily: MONO_STACK }}
            >
              {`${mbps} Mbps`}
            </text>
          </g>
        );
      })}

      <Label x={CONTENT.left} y={topY + 6 * rowH + 28} size={19} anchor="start" color={palette.data}>
        {'25.7 Mbps of output for every source hour'}
      </Label>

      {figure(
        CONTENT.right - 492,
        118,
        '5.8 PB/day',
        'stored, before anyone watches anything',
        palette.data,
        stored,
      )}
      {figure(
        CONTENT.right - 492,
        256,
        '1.35 EB/day',
        'egress, at a billion viewing hours a day',
        palette.edge,
        egress,
      )}

      <g opacity={verdict}>
        <rect
          x={CONTENT.left}
          y={448}
          width={CONTENT.right - CONTENT.left}
          height={108}
          rx={12}
          fill={palette.surfaceAlt}
          stroke={palette.accent}
          strokeWidth={1.6}
        />
        <Label x={CONTENT.centreX} y={486} size={27} weight={700} color={palette.accent}>
          {'Bandwidth is the architecture'}
        </Label>
        <Caption
          x={CONTENT.centreX}
          y={522}
          lines={['125,000 cores of transcoding is the smaller problem, and the easier one to shrink.']}
          size={18}
          color={palette.textMuted}
        />
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3 */

const SEGMENTS = 12;
const JOB_ROWS = 6;

/** Scene 3 — chunking, and the job grid it produces. */
function ChunkingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  // Scene starts at 41.5s absolute.
  const jobs = videoBeat(frame, 6.5, 0.4);

  const gridW = CONTENT.right - CONTENT.left;
  const cellW = gridW / SEGMENTS;
  const cellH = 40;
  const gridY = 232;

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top - 14} size={FONT.heading} color={palette.textMuted}>
        {'Chunking pays twice'}
      </Label>

      {/* The source, split at keyframe boundaries. */}
      {Array.from({ length: SEGMENTS }, (_, i) => (
        <rect
          key={i}
          x={CONTENT.left + i * cellW + 2}
          y={120}
          width={cellW - 4}
          height={48}
          rx={5}
          fill={withAlpha(palette.client, 0.5)}
          stroke={palette.client}
          strokeWidth={1.3}
        />
      ))}
      <Label x={CONTENT.left} y={108} size={18} anchor="start" color={palette.client}>
        {'one source, split at keyframes'}
      </Label>

      <Arrow
        from={{ x: CONTENT.centreX, y: 176 }}
        to={{ x: CONTENT.centreX, y: 216 }}
        color={palette.compute}
        width={1.8}
      />

      {/* One job per segment per rendition, all present from the first frame. */}
      {Array.from({ length: JOB_ROWS }, (_, row) =>
        Array.from({ length: SEGMENTS }, (_, col) => (
          <rect
            key={`${row}-${col}`}
            x={CONTENT.left + col * cellW + 2}
            y={gridY + row * cellH + 2}
            width={cellW - 4}
            height={cellH - 4}
            rx={4}
            fill={withAlpha(palette.compute, 0.14 + 0.05 * (JOB_ROWS - row))}
            stroke={palette.compute}
            strokeWidth={1.2}
          />
        )),
      )}
      <Label x={CONTENT.left} y={220} size={18} anchor="start" color={palette.compute}>
        {'six renditions \u00d7 every segment'}
      </Label>

      <g opacity={jobs}>
        <rect
          x={CONTENT.left}
          y={492}
          width={CONTENT.right - CONTENT.left}
          height={72}
          rx={12}
          fill={palette.surfaceAlt}
          stroke={palette.accent}
          strokeWidth={1.5}
        />
        <Label x={CONTENT.centreX} y={528} size={24} weight={700} color={palette.accent}>
          {'An hour of video is 2,160 jobs that run at once - so hours become minutes'}
        </Label>
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4 */

/** Scene 4 — the adaptive bitrate control loop, which lives in the player. */
function AdaptiveScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  // Scene starts at 55s absolute.
  const loop = videoBeat(frame, 7, 0.4);
  const asymmetry = videoBeat(frame, 14, 0.4);

  const playerX = CONTENT.left + 190;
  const serverX = CONTENT.right - 190;

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top - 14} size={FONT.heading} color={palette.textMuted}>
        {'The control loop is in the player'}
      </Label>

      <Server x={playerX} y={190} width={300} height={86} label="Player" color={palette.client} />
      <Server
        x={serverX}
        y={190}
        width={300}
        height={86}
        label="Segment server"
        sublabel="stateless"
        color={palette.edge}
      />

      <Arrow
        from={{ x: playerX + 156, y: 174 }}
        to={{ x: serverX - 156, y: 174 }}
        color={palette.accent}
        width={1.7}
      />
      <Label x={CONTENT.centreX} y={152} size={18} color={palette.accent}>
        {'manifest, then one segment at a time'}
      </Label>
      <Arrow
        from={{ x: serverX - 156, y: 214 }}
        to={{ x: playerX + 156, y: 214 }}
        color={palette.edge}
        width={1.7}
      />
      <Label x={CONTENT.centreX} y={248} size={18} color={palette.textMuted}>
        {'no session, no idea how any player is doing'}
      </Label>

      <g opacity={loop}>
        <rect
          x={CONTENT.left}
          y={288}
          width={CONTENT.right - CONTENT.left}
          height={110}
          rx={12}
          fill={palette.surface}
          stroke={palette.client}
          strokeWidth={1.5}
        />
        <Label x={CONTENT.centreX} y={324} size={23} weight={700} color={palette.client}>
          {'Measure throughput and buffer, then choose the next segment\u2019s rendition'}
        </Label>
        <Caption
          x={CONTENT.centreX}
          y={360}
          lines={['Only the client can see the network it is actually on, so only the client can adapt.']}
          size={18}
          color={palette.textMuted}
        />
      </g>

      <g opacity={asymmetry}>
        <rect
          x={CONTENT.left}
          y={420}
          width={(CONTENT.right - CONTENT.left) / 2 - 14}
          height={132}
          rx={12}
          fill={palette.surface}
          stroke={palette.ok}
          strokeWidth={1.5}
        />
        <Label
          x={CONTENT.left + (CONTENT.right - CONTENT.left) / 4}
          y={462}
          size={24}
          weight={700}
          color={palette.ok}
        >
          {'Step up slowly'}
        </Label>
        <Caption
          x={CONTENT.left + (CONTENT.right - CONTENT.left) / 4}
          y={500}
          lines={['Once the buffer has filled and', 'the throughput is confirmed.']}
          size={18}
          color={palette.textMuted}
          lineHeight={1.5}
        />

        <rect
          x={CONTENT.centreX + 14}
          y={420}
          width={(CONTENT.right - CONTENT.left) / 2 - 14}
          height={132}
          rx={12}
          fill={palette.surface}
          stroke={palette.danger}
          strokeWidth={1.5}
        />
        <Label
          x={CONTENT.right - (CONTENT.right - CONTENT.left) / 4}
          y={462}
          size={24}
          weight={700}
          color={palette.danger}
        >
          {'Step down fast'}
        </Label>
        <Caption
          x={CONTENT.right - (CONTENT.right - CONTENT.left) / 4}
          y={500}
          lines={['A stall costs seconds. A lower', 'resolution costs almost nothing.']}
          size={18}
          color={palette.textMuted}
          lineHeight={1.5}
        />
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5 */

/** Scene 5 — tiered caching, and what the hit ratio is worth. */
function CacheEconomicsScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  // Scene starts at 76s absolute.
  const tail = videoBeat(frame, 7, 0.4);
  const ratio = videoBeat(frame, 14, 0.4);

  const edgeY = 150;
  const edgeXs = [200, 440, 680, 920, 1140];

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top - 14} size={FONT.heading} color={palette.textMuted}>
        {'Immutable segments, so the edge keeps them forever'}
      </Label>

      {edgeXs.map((x, i) => (
        <g key={x}>
          <Server x={x} y={edgeY} width={190} height={66} label={`edge ${i + 1}`} color={palette.edge} />
          <Arrow
            from={{ x, y: edgeY + 58 }}
            to={{ x: CONTENT.centreX, y: 254 }}
            color={palette.border}
            width={1.3}
            opacity={0.8}
          />
        </g>
      ))}

      <Server
        x={CONTENT.centreX}
        y={286}
        width={300}
        height={72}
        label="Regional cache"
        color={palette.cache}
      />
      <Arrow
        from={{ x: CONTENT.centreX, y: 326 }}
        to={{ x: CONTENT.centreX, y: 376 }}
        color={palette.border}
        width={1.4}
      />
      <Server x={CONTENT.centreX} y={412} width={300} height={72} label="Origin" color={palette.data} />

      <g opacity={tail}>
        <Label x={CONTENT.left + 10} y={316} size={21} weight={650} anchor="start" color={palette.ok}>
          {'Head of the catalogue'}
        </Label>
        <Caption
          x={CONTENT.left + 190}
          y={348}
          lines={['always already at the edge']}
          size={17}
          color={palette.textMuted}
        />
        <Label x={CONTENT.right - 10} y={316} size={21} weight={650} anchor="end" color={palette.warn}>
          {'Long tail'}
        </Label>
        <Caption
          x={CONTENT.right - 190}
          y={348}
          lines={['a dozen edge misses become', 'one origin fetch']}
          size={17}
          color={palette.textMuted}
          lineHeight={1.45}
        />
      </g>

      <g opacity={ratio}>
        <rect
          x={CONTENT.left}
          y={488}
          width={CONTENT.right - CONTENT.left}
          height={76}
          rx={12}
          fill={palette.surfaceAlt}
          stroke={palette.accent}
          strokeWidth={1.6}
        />
        <Label x={CONTENT.centreX} y={526} size={25} weight={700} color={palette.accent}>
          {'95% to 98% hit ratio is a 60% cut in origin bandwidth, not a 3% one'}
        </Label>
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 6 */

function VideoClosingScene() {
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
        lines={['What does one unit of this cost to serve,', 'and which part of the system', 'is that cost actually in?']}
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
        opacity={videoBeat(frame, 0.5, 0.3, 14)}
      />
    </Stage>
  );
}

export default function DesignVideoStreaming() {
  return (
    <LessonVideo title={title} eyebrow="Capstone Designs" cues={cues}>
      <Scene from={2.4} durationInSeconds={12.6} name="three-systems">
        <ThreeSystemsScene />
      </Scene>

      <Scene from={15} durationInSeconds={26.5} name="budget">
        <BudgetScene />
      </Scene>

      <Scene from={41.5} durationInSeconds={13.5} name="chunking">
        <ChunkingScene />
      </Scene>

      <Scene from={55} durationInSeconds={21} name="adaptive">
        <AdaptiveScene />
      </Scene>

      <Scene from={76} durationInSeconds={21} name="cache-economics">
        <CacheEconomicsScene />
      </Scene>

      <Scene from={97} durationInSeconds={7.7} name="closing">
        <VideoClosingScene />
      </Scene>
    </LessonVideo>
  );
}
