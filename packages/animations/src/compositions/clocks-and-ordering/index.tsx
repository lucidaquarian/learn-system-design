import { AbsoluteFill, useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  Database,
  FONT,
  Label,
  MONO_STACK,
  Stage,
  VectorClocks,
  heldEmphasis,
  usePalette,
  type ClockMode,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CAPTION_BAND_HEIGHT, CONTENT, FPS, HEIGHT, WIDTH } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Logical Clocks and Vector Clocks';
export const durationInFrames = narrationDuration(cues);
export { cues };

const beat = (frame: number, atSeconds: number, rest = 0.42, duration = 16) =>
  heldEmphasis(frame, atSeconds * FPS, rest, duration);

/* ------------------------------------------------------------------ scene 1 */

/** The dropped write, and the clock that caused it. */
function DroppedWriteScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  // Scene starts at 2.4s absolute.
  const KEPT = 5.6;
  const SKEW = 11.1;

  const kept = beat(frame, KEPT, 0.3, 14);
  const skew = beat(frame, SKEW, 0.4, 16);
  const skewOn = seconds >= SKEW;

  const cardW = 460;
  const leftX = 100;
  const rightX = WIDTH - 100 - cardW;

  const writeCard = (x: number, app: string, value: string, stamp: string, tone: string) => (
    <g>
      <rect
        x={x}
        y={122}
        width={cardW}
        height={126}
        rx={12}
        fill={palette.surface}
        stroke={tone}
        strokeWidth={1.7}
      />
      <Label x={x + 24} y={150} size={16} weight={650} anchor="start" color={palette.textMuted}>
        {app}
      </Label>
      <text
        x={x + 24}
        y={192}
        fontSize={26}
        fontWeight={700}
        fill={tone}
        style={{ fontFamily: MONO_STACK }}
      >
        {value}
      </text>
      <text
        x={x + cardW - 24}
        y={192}
        textAnchor="end"
        fontSize={24}
        fontWeight={600}
        fill={palette.text}
        style={{ fontFamily: MONO_STACK }}
      >
        {stamp}
      </text>
      <Label
        x={x + cardW - 24}
        y={222}
        size={15}
        anchor="end"
        color={skewOn ? palette.danger : palette.textMuted}
        opacity={app === 'app-2' ? 0.4 + 0.6 * skew : 1}
      >
        {app === 'app-2' ? (skewOn ? 'clock 1.4 s fast' : 'what its clock said') : 'clock correct'}
      </Label>
    </g>
  );

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'Two writes, one key'}
      </Label>

      {writeCard(leftX, 'app-1', 'colour = blue', '10:00:02.400', palette.client)}
      {writeCard(rightX, 'app-2', 'colour = red', '10:00:03.000', palette.danger)}

      <Arrow
        from={{ x: leftX + cardW / 2, y: 254 }}
        to={{ x: CONTENT.centreX - 40, y: 296 }}
        color={palette.client}
        width={1.8}
        opacity={0.8}
      />
      <Arrow
        from={{ x: rightX + cardW / 2, y: 254 }}
        to={{ x: CONTENT.centreX + 40, y: 296 }}
        color={palette.danger}
        width={1.8}
        opacity={0.8}
      />
      <Database x={CONTENT.centreX} y={338} width={122} height={94} label="the store" />

      <Label
        x={CONTENT.centreX}
        y={426}
        size={23}
        weight={700}
        color={palette.danger}
        opacity={0.4 + 0.6 * kept}
      >
        {'Larger stamp wins: red kept, blue dropped'}
      </Label>

      {/* The real-time axis is drawn from the first frame and lit on its cue,
          so the lower half of the frame is never blank. */}
      <g opacity={0.42 + 0.58 * skew}>
        <line x1={200} y1={508} x2={1080} y2={508} stroke={palette.border} strokeWidth={1.8} />
        <Label x={1092} y={508} size={16} anchor="start" color={palette.textMuted}>
          {'real time'}
        </Label>
        {[
          { x: 420, who: 'app-2 wrote red', tone: palette.danger },
          { x: 800, who: 'app-1 wrote blue', tone: palette.client },
        ].map((mark) => (
          <g key={mark.who}>
            <line x1={mark.x} y1={492} x2={mark.x} y2={524} stroke={mark.tone} strokeWidth={2.6} />
            <Label x={mark.x} y={474} size={18} weight={650} color={mark.tone}>
              {mark.who}
            </Label>
          </g>
        ))}
        <Caption
          x={CONTENT.centreX}
          y={562}
          lines={['In real time the red write came first. The timestamps said otherwise.']}
          size={19}
          color={palette.text}
        />
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2 */

const RULES: readonly { title: string; lines: readonly string[] }[] = [
  { title: 'Same process', lines: ['a came before b', 'on one process line.'] },
  { title: 'Send, then receive', lines: ['a is a message sent,', 'b is that message arriving.'] },
  { title: 'And transitively', lines: ['a before c, c before b,', 'so a before b.'] },
];

/** Happens-before, and that it is deliberately partial. */
function HappensBeforeScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  // Scene starts at 20s; the three rules land at 26s.
  const rules = beat(frame, 6, 0.42, 16);

  const lineY = [164, 238];
  const cardW = 352;
  const gap = 28;
  const x0 = (WIDTH - (3 * cardW + 2 * gap)) / 2;

  const dot = (x: number, y: number, name: string) => (
    <g>
      <circle cx={x} cy={y} r={8} fill={palette.text} />
      <Label x={x} y={y - 24} size={16} weight={650} color={palette.text} mono>
        {name}
      </Label>
    </g>
  );

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'Happens-before, in three rules'}
      </Label>

      {lineY.map((y, i) => (
        <g key={y}>
          <line x1={286} y1={y} x2={1140} y2={y} stroke={palette.border} strokeWidth={1.6} />
          <Label x={272} y={y} size={17} weight={650} anchor="end" color={palette.route}>
            {i === 0 ? 'Process A' : 'Process B'}
          </Label>
        </g>
      ))}
      {dot(380, lineY[0] as number, 'a')}
      {dot(600, lineY[0] as number, 'b')}
      {dot(830, lineY[1] as number, 'c')}
      {dot(1070, lineY[1] as number, 'd')}
      <Arrow
        from={{ x: 600, y: lineY[0] as number }}
        to={{ x: 830, y: lineY[1] as number }}
        color={palette.data}
        width={1.9}
      />

      {RULES.map((rule, i) => {
        const x = x0 + i * (cardW + gap);
        return (
          <g key={rule.title} opacity={0.42 + 0.58 * rules}>
            <rect
              x={x}
              y={312}
              width={cardW}
              height={164}
              rx={12}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.5}
            />
            <Label x={x + cardW / 2} y={350} size={22} weight={650} color={palette.text}>
              {rule.title}
            </Label>
            <Caption
              x={x + cardW / 2}
              y={392}
              lines={[...rule.lines]}
              size={17}
              color={palette.textMuted}
              lineHeight={1.5}
            />
          </g>
        );
      })}

      <Caption
        x={CONTENT.centreX}
        y={524}
        lines={[
          'Everything else is concurrent: no chain of messages runs between them either way,',
          'so neither could have influenced the other, and there is no fact about which was first.',
        ]}
        size={20}
        color={palette.text}
        lineHeight={1.5}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3 */

interface ClockBeat {
  at: number;
  mode: ClockMode;
}

/**
 * One execution across three stampings, so it is one `<Scene>`.
 *
 * The diagram does not change between the beats — only what is written under
 * each event does, which is the lesson. Remounting it per mode would redraw an
 * identical space-time diagram three times.
 */
const CLOCK_BEATS: readonly ClockBeat[] = [
  { at: 0, mode: 'wall' },
  { at: 12, mode: 'lamport' },
  { at: 30, mode: 'vector' },
];

function StampingScene() {
  const frame = useCurrentFrame();
  const seconds = frame / FPS;

  let index = 0;
  for (let i = 0; i < CLOCK_BEATS.length; i += 1) {
    if (seconds >= (CLOCK_BEATS[i] as ClockBeat).at) index = i;
  }
  const current = CLOCK_BEATS[index] as ClockBeat;

  return (
    <AbsoluteFill
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: 8,
        paddingBottom: CAPTION_BAND_HEIGHT - 26,
      }}
    >
      <div style={{ width: 1192, height: 648 }}>
        <VectorClocks
          presentation
          staticFrame={frame - Math.round(current.at * FPS)}
          mode={current.mode}
        />
      </div>
    </AbsoluteFill>
  );
}

/* ------------------------------------------------------------------ scene 4 */

/** The two things a store can do when it finds two concurrent versions. */
function ResolutionScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  // Scene starts at 80s; last-write-wins lands at 86s.
  const lww = beat(frame, 6, 0.42, 16);

  const colW = 520;
  const gap = 48;
  const x0 = (WIDTH - (2 * colW + gap)) / 2;

  const column = (
    i: number,
    heading: string,
    sub: string,
    items: readonly string[],
    tone: string,
    opacity: number,
  ) => {
    const x = x0 + i * (colW + gap);
    return (
      <g opacity={opacity}>
        <rect
          x={x}
          y={150}
          width={colW}
          height={352}
          rx={12}
          fill={palette.surface}
          stroke={tone}
          strokeWidth={1.7}
        />
        <Label x={x + colW / 2} y={190} size={24} weight={700} color={tone}>
          {heading}
        </Label>
        <Label x={x + colW / 2} y={222} size={17} color={palette.textMuted}>
          {sub}
        </Label>
        {items.map((item, r) => (
          <g key={item}>
            <rect
              x={x + 34}
              y={262 + r * 54}
              width={10}
              height={10}
              rx={2}
              fill={tone}
              opacity={0.85}
            />
            <Label
              x={x + 60}
              y={268 + r * 54}
              size={19}
              anchor="start"
              color={palette.text}
              weight={500}
            >
              {item}
            </Label>
          </g>
        ))}
      </g>
    );
  };

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'When two concurrent writes meet'}
      </Label>

      {column(
        0,
        'Return both',
        'Riak, Dynamo-lineage stores',
        ['the store detects the conflict', 'the application merges', 'a cart unions its items'],
        palette.ok,
        1,
      )}
      {column(
        1,
        'Last-write-wins',
        'Cassandra, by default',
        ['compare timestamps', 'keep the larger one', 'drop the other, silently'],
        palette.danger,
        0.42 + 0.58 * lww,
      )}

      <Caption
        x={CONTENT.centreX}
        y={548}
        lines={['Both are defensible. Only one of them is a decision you can make on purpose.']}
        size={20}
        color={palette.text}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5 */

function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={244} size={FONT.heading} color={palette.accent}>
        {'The question to ask'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={308}
        lines={[
          'When two concurrent writes meet,',
          'does this store know they were concurrent —',
          'and if so, who decides what happens next?',
        ]}
        size={32}
        color={palette.text}
        lineHeight={1.45}
      />
      <rect
        x={CONTENT.centreX - 38}
        y={458}
        width={76}
        height={3}
        rx={2}
        fill={palette.accent}
        opacity={beat(frame, 0.5, 0.3, 14)}
      />
    </Stage>
  );
}

export default function ClocksAndOrdering() {
  return (
    <LessonVideo title={title} eyebrow="Distributed Theory" cues={cues}>
      <Scene from={2.4} durationInSeconds={17.6} name="dropped-write">
        <DroppedWriteScene />
      </Scene>

      <Scene from={20} durationInSeconds={12} name="happens-before">
        <HappensBeforeScene />
      </Scene>

      <Scene from={32} durationInSeconds={48} name="stamping">
        <StampingScene />
      </Scene>

      <Scene from={80} durationInSeconds={12} name="resolution">
        <ResolutionScene />
      </Scene>

      <Scene from={92} durationInSeconds={7.2} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
