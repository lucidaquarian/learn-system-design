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

export const title = 'Design a Distributed File Store';
export const durationInFrames = narrationDuration(cues);
export { cues };

const storeBeat = (frame: number, atSeconds: number, rest = 0.45, duration = 16) =>
  heldEmphasis(frame, atSeconds * FPS, rest, duration);

/** Greedy wrap, because SVG text does not wrap or clip. */
function storeWrap(text: string, maxChars: number): string[] {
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

/** Scene 1 — one name, two systems, drawn side by side from the first frame. */
function TwoSystemsScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  // Scene starts at 2.4s absolute.
  const meta = storeBeat(frame, 6.1, 0.5);
  const data = storeBeat(frame, 12.6, 0.5);
  const verdict = storeBeat(frame, 19.1, 0.35);

  const panelW = 526;
  const gap = 44;
  const x0 = (WIDTH - (2 * panelW + gap)) / 2;

  const panel = (
    i: number,
    heading: string,
    figure: string,
    sub: string,
    notes: readonly string[],
    tone: string,
    emphasis: number,
  ) => {
    const x = x0 + i * (panelW + gap);
    return (
      <g opacity={emphasis}>
        <rect
          x={x}
          y={100}
          width={panelW}
          height={300}
          rx={12}
          fill={palette.surface}
          stroke={tone}
          strokeWidth={1.6}
        />
        <Label x={x + panelW / 2} y={142} size={24} weight={700} color={tone}>
          {heading}
        </Label>
        <text
          x={x + panelW / 2}
          y={214}
          textAnchor="middle"
          fontSize={48}
          fontWeight={700}
          fill={tone}
          style={{ fontFamily: MONO_STACK }}
        >
          {figure}
        </text>
        <Label x={x + panelW / 2} y={250} size={19} color={palette.text}>
          {sub}
        </Label>
        {notes.map((note, n) => (
          <Label
            key={note}
            x={x + 30}
            y={296 + n * 32}
            size={18}
            anchor="start"
            color={palette.textMuted}
          >
            {`\u00b7 ${note}`}
          </Label>
        ))}
      </g>
    );
  };

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top - 16} size={FONT.heading} color={palette.textMuted}>
        {'One name, two systems'}
      </Label>

      {panel(
        0,
        'Metadata service',
        '50 billion',
        'small records, about 50 TB',
        ['Relationships, ordering, transactions', 'Folder listing is a range query', 'Scales with operations'],
        palette.route,
        meta,
      )}
      {panel(
        1,
        'Data plane',
        '400 TB/day',
        'large immutable blobs',
        ['Independent, addressed by key', 'Query pattern is trivial', 'Scales with bytes'],
        palette.data,
        data,
      )}

      <g opacity={verdict}>
        <rect
          x={x0}
          y={434}
          width={2 * panelW + gap}
          height={120}
          rx={12}
          fill={palette.surfaceAlt}
          stroke={palette.accent}
          strokeWidth={1.6}
        />
        <Label x={CONTENT.centreX} y={474} size={26} weight={700} color={palette.accent}>
          {'Share a store and each inherits the other\u2019s worst constraint'}
        </Label>
        <Caption
          x={CONTENT.centreX}
          y={512}
          lines={['Illustrative: 500 million users, 200 million uploads a day, a 200 KB median against a 2 MB mean.']}
          size={18}
          color={palette.textMuted}
        />
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2 */

const CHUNK_HASHES: readonly string[] = ['a1f3', '9c02', '7b4e', 'a1f3', 'd518', '0e6a'];

const CHUNK_WINS: readonly (readonly [string, string])[] = [
  ['Resume', 'From the chunk boundary, not the beginning'],
  ['Parallel', 'Limited by the client\u2019s connection, not one stream'],
  ['Cheap edits', 'Rewrite the affected chunks, not the file'],
  ['Deduplicate', 'Identical contents are already the same object'],
];

/** Scene 2 — chunking and content addressing, with the whole file present throughout. */
function ChunkScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  // Scene starts at 28s absolute.
  const wins = storeBeat(frame, 6.5, 0.45);
  const hashes = storeBeat(frame, 13, 0.4);
  const corpus = storeBeat(frame, 20, 0.35);

  const fileW = CONTENT.right - CONTENT.left;
  const chunkW = fileW / CHUNK_HASHES.length;

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top - 16} size={FONT.heading} color={palette.textMuted}>
        {'One file, several chunks, each named by its contents'}
      </Label>

      {CHUNK_HASHES.map((h, i) => {
        const repeat = i === 3;
        return (
          <g key={`${h}-${i}`}>
            <rect
              x={CONTENT.left + i * chunkW + 4}
              y={112}
              width={chunkW - 8}
              height={88}
              rx={8}
              fill={withAlpha(repeat ? palette.ok : palette.data, 0.45)}
              stroke={repeat ? palette.ok : palette.data}
              strokeWidth={1.6}
            />
            <g opacity={hashes}>
              <text
                x={CONTENT.left + i * chunkW + chunkW / 2}
                y={164}
                textAnchor="middle"
                fontSize={24}
                fontWeight={650}
                fill={palette.text}
                style={{ fontFamily: MONO_STACK }}
              >
                {`${h}\u2026`}
              </text>
            </g>
          </g>
        );
      })}

      <g opacity={hashes}>
        <Label x={CONTENT.left + 3.5 * chunkW} y={228} size={19} color={palette.ok}>
          {'already stored - send nothing'}
        </Label>
      </g>

      {CHUNK_WINS.map(([name, why], i) => {
        const w = 272;
        const g2 = 22;
        const wx0 = (WIDTH - (4 * w + 3 * g2)) / 2;
        const x = wx0 + i * (w + g2);
        return (
          <g key={name} opacity={wins}>
            <rect
              x={x}
              y={262}
              width={w}
              height={162}
              rx={11}
              fill={palette.surface}
              stroke={i === 3 ? palette.ok : palette.border}
              strokeWidth={1.5}
            />
            <Label x={x + w / 2} y={302} size={22} weight={700} color={i === 3 ? palette.ok : palette.text}>
              {name}
            </Label>
            <Caption
              x={x + w / 2}
              y={344}
              lines={storeWrap(why, 26)}
              size={17}
              color={palette.textMuted}
              lineHeight={1.5}
            />
          </g>
        );
      })}

      <g opacity={corpus}>
        <rect
          x={CONTENT.left}
          y={452}
          width={CONTENT.right - CONTENT.left}
          height={106}
          rx={12}
          fill={palette.surfaceAlt}
          stroke={palette.warn}
          strokeWidth={1.6}
        />
        <Label x={CONTENT.centreX} y={490} size={24} weight={700} color={palette.warn}>
          {'How much deduplication saves depends entirely on the corpus'}
        </Label>
        <Caption
          x={CONTENT.centreX}
          y={526}
          lines={['A large win on shared attachments, nearly nothing on unique photos. Deduplicate within a team, not globally.']}
          size={18}
          color={palette.textMuted}
        />
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3 */

/** Scene 3 — three copies against ten plus four, both on screen throughout. */
function DurabilityScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  // Scene starts at 55s absolute.
  const coding = storeBeat(frame, 7, 0.45);
  const rule = storeBeat(frame, 14, 0.4);

  const colW = 556;
  const gap = 40;
  const x0 = (WIDTH - (2 * colW + gap)) / 2;

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top - 16} size={FONT.heading} color={palette.textMuted}>
        {'Keeping the bytes, at two different prices'}
      </Label>

      {/* Replication. */}
      <rect
        x={x0}
        y={104}
        width={colW}
        height={304}
        rx={12}
        fill={palette.surface}
        stroke={palette.route}
        strokeWidth={1.6}
      />
      <Label x={x0 + colW / 2} y={144} size={23} weight={700} color={palette.route}>
        {'Three copies'}
      </Label>
      {[0, 1, 2].map((i) => (
        <rect
          key={i}
          x={x0 + 94 + i * 128}
          y={178}
          width={110}
          height={70}
          rx={8}
          fill={withAlpha(palette.route, 0.45)}
          stroke={palette.route}
          strokeWidth={1.5}
        />
      ))}
      <text
        x={x0 + colW / 2}
        y={310}
        textAnchor="middle"
        fontSize={44}
        fontWeight={700}
        fill={palette.route}
        style={{ fontFamily: MONO_STACK }}
      >
        {'3.0\u00d7'}
      </text>
      <Caption
        x={x0 + colW / 2}
        y={348}
        lines={['Simple, read from any copy,', 'and repair is a copy.']}
        size={18}
        color={palette.textMuted}
        lineHeight={1.5}
      />

      {/* Erasure coding. */}
      <g opacity={coding}>
        <rect
          x={x0 + colW + gap}
          y={104}
          width={colW}
          height={304}
          rx={12}
          fill={palette.surface}
          stroke={palette.ok}
          strokeWidth={1.6}
        />
        <Label x={x0 + colW + gap + colW / 2} y={144} size={23} weight={700} color={palette.ok}>
          {'Ten data fragments, four parity'}
        </Label>
        {Array.from({ length: 14 }, (_, i) => (
          <rect
            key={i}
            x={x0 + colW + gap + 36 + i * 34}
            y={178}
            width={28}
            height={70}
            rx={5}
            fill={withAlpha(i < 10 ? palette.ok : palette.cache, 0.5)}
            stroke={i < 10 ? palette.ok : palette.cache}
            strokeWidth={1.4}
          />
        ))}
        <text
          x={x0 + colW + gap + colW / 2}
          y={310}
          textAnchor="middle"
          fontSize={44}
          fontWeight={700}
          fill={palette.ok}
          style={{ fontFamily: MONO_STACK }}
        >
          {'1.4\u00d7'}
        </text>
        <Caption
          x={x0 + colW + gap + colW / 2}
          y={348}
          lines={['Any four can be lost. The cost is', 'CPU, a multi-node read, and repair.']}
          size={18}
          color={palette.textMuted}
          lineHeight={1.5}
        />
      </g>

      <g opacity={rule}>
        <rect
          x={x0}
          y={440}
          width={2 * colW + gap}
          height={118}
          rx={12}
          fill={palette.surfaceAlt}
          stroke={palette.accent}
          strokeWidth={1.6}
        />
        <Label x={CONTENT.centreX} y={478} size={26} weight={700} color={palette.accent}>
          {'Replicate small and hot, erasure-code large and cold'}
        </Label>
        <Caption
          x={CONTENT.centreX}
          y={516}
          lines={['Spread across independent failure domains either way, and scrub continuously - corruption is how high durability still loses a file.']}
          size={17}
          color={palette.textMuted}
        />
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4 */

/** Scene 4 — the client side, where the design is actually hard. */
function SyncScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  // Scene starts at 76s absolute.
  const conflict = storeBeat(frame, 7, 0.45);
  const commit = storeBeat(frame, 14, 0.4);

  const rowY = 176;

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top - 16} size={FONT.heading} color={palette.textMuted}>
        {'The difficulty is on the client'}
      </Label>

      <Server x={214} y={rowY} width={300} height={84} label="Client" color={palette.client} />
      <Arrow from={{ x: 368, y: rowY }} to={{ x: 452, y: rowY }} color={palette.accent} width={1.7} />
      <Database
        x={620}
        y={rowY}
        width={320}
        height={92}
        label="Change log"
        sublabel="one cursor per user"
        color={palette.route}
      />
      <Label x={410} y={rowY - 62} size={18} color={palette.accent}>
        {'cursor 4,812 - what changed since?'}
      </Label>
      <Caption
        x={1000}
        y={rowY - 12}
        lines={['incremental, and resumable', 'after any failure']}
        size={18}
        color={palette.textMuted}
        lineHeight={1.5}
      />

      <g opacity={conflict}>
        <rect
          x={CONTENT.left}
          y={274}
          width={(CONTENT.right - CONTENT.left) / 2 - 14}
          height={146}
          rx={12}
          fill={palette.surface}
          stroke={palette.danger}
          strokeWidth={1.6}
        />
        <Label
          x={CONTENT.left + (CONTENT.right - CONTENT.left) / 4}
          y={316}
          size={24}
          weight={700}
          color={palette.danger}
        >
          {'Never silently discard a version'}
        </Label>
        <Caption
          x={CONTENT.left + (CONTENT.right - CONTENT.left) / 4}
          y={356}
          lines={[
            'There is no correct automatic merge for',
            'arbitrary content, so keep both and let the',
            'person decide. The losing write is someone\u2019s work.',
          ]}
          size={17}
          color={palette.textMuted}
          lineHeight={1.5}
        />
      </g>

      <g opacity={commit}>
        <rect
          x={CONTENT.centreX + 14}
          y={274}
          width={(CONTENT.right - CONTENT.left) / 2 - 14}
          height={146}
          rx={12}
          fill={palette.surface}
          stroke={palette.ok}
          strokeWidth={1.6}
        />
        <Label
          x={CONTENT.right - (CONTENT.right - CONTENT.left) / 4}
          y={316}
          size={24}
          weight={700}
          color={palette.ok}
        >
          {'The commit is the only visible transition'}
        </Label>
        <Caption
          x={CONTENT.right - (CONTENT.right - CONTENT.left) / 4}
          y={356}
          lines={[
            'Upload every chunk, then commit the metadata',
            'that references them. Download to a temporary',
            'place, then move it over the good copy.',
          ]}
          size={17}
          color={palette.textMuted}
          lineHeight={1.5}
        />
      </g>

      <rect
        x={CONTENT.left}
        y={444}
        width={CONTENT.right - CONTENT.left}
        height={112}
        rx={12}
        fill={palette.surfaceAlt}
        stroke={palette.border}
        strokeWidth={1.5}
      />
      <Label x={CONTENT.centreX} y={482} size={23} weight={650} color={palette.text}>
        {'Chunks from a commit that never happened are orphans, not garbage'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={518}
        lines={['Give them a grace period measured in days: the alternative is sweeping an upload that is still in progress.']}
        size={18}
        color={palette.textMuted}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5 */

function FileStoreClosingScene() {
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
        lines={['Which part scales with bytes,', 'which part scales with operations -', 'and what would sharing them cost?']}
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
        opacity={storeBeat(frame, 0.5, 0.3, 14)}
      />
    </Stage>
  );
}

export default function DesignFileStore() {
  return (
    <LessonVideo title={title} eyebrow="Capstone Designs" cues={cues}>
      <Scene from={2.4} durationInSeconds={25.6} name="two-systems">
        <TwoSystemsScene />
      </Scene>

      <Scene from={28} durationInSeconds={27} name="chunking">
        <ChunkScene />
      </Scene>

      <Scene from={55} durationInSeconds={21} name="durability">
        <DurabilityScene />
      </Scene>

      <Scene from={76} durationInSeconds={21.5} name="sync">
        <SyncScene />
      </Scene>

      <Scene from={97.5} durationInSeconds={7.7} name="closing">
        <FileStoreClosingScene />
      </Scene>
    </LessonVideo>
  );
}
