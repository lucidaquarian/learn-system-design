import { AbsoluteFill, useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  Label,
  LatencyLadder,
  MONO_STACK,
  Region,
  Server,
  Stage,
  countUp,
  fadeIn,
  heldEmphasis,
  pulse,
  riseIn,
  usePalette,
  withAlpha,
  type LadderScale,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CAPTION_BAND_HEIGHT, CONTENT, FPS, HEIGHT, WIDTH, stackTop } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Latency Numbers Every Engineer Should Know';
export const durationInFrames = narrationDuration(cues);
export { cues };

const at = (seconds: number) => Math.round(seconds * FPS);
const HEADING_Y = CONTENT.top + 30;

const SCENE = {
  proposal: 2.4,
  ladder: 19,
  light: 48,
  tail: 66,
  closing: 85.5,
} as const;

const local = (sceneStart: number, cue: number) => at(cue - sceneStart);

/** Milliseconds per pixel for the two budget bars. */
const BAR_X = 300;
const BAR_SCALE = 820 / 6000;

/**
 * Scene 1 — the proposal, and the ten seconds of arithmetic that kills it.
 *
 * The oversized bar is outlined at full length from the first frame and fills
 * in on its cue, so the comparison occupies its half of the frame throughout
 * rather than arriving into empty space.
 */
function ProposalScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const COUNT = local(SCENE.proposal, 13.0);
  const landed = frame >= COUNT;

  const PAGE_X = 120;
  const PAGE_Y = 142;
  const PAGE_W = 360;
  const PAGE_H = 212;

  const bar = (y: number, ms: number, label: string, colour: string, filled: boolean) => (
    <g>
      <Label x={BAR_X - 24} y={y + 8} size={23} anchor="end" color={palette.textMuted}>
        {label}
      </Label>
      <rect
        x={BAR_X}
        y={y - 17}
        width={ms * BAR_SCALE}
        height={34}
        rx={6}
        fill={filled ? colour : 'none'}
        fillOpacity={0.85}
        stroke={colour}
        strokeWidth={2}
        strokeDasharray={filled ? undefined : '10 8'}
      />
      <text
        x={BAR_X + ms * BAR_SCALE + 14}
        y={y + 10}
        fontSize={27}
        fontWeight={700}
        fill={colour}
        style={{ fontFamily: MONO_STACK }}
      >
        {filled ? `${(ms / 1000).toFixed(ms < 2000 ? 1 : 0)} s` : ''}
      </text>
    </g>
  );

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={HEADING_Y} size={24} color={palette.textMuted}>
        {'A proposal, priced in review'}
      </Label>

      <g>
        <rect
          x={PAGE_X}
          y={PAGE_Y}
          width={PAGE_W}
          height={PAGE_H}
          rx={12}
          fill={palette.surface}
          stroke={palette.client}
          strokeWidth={2}
        />
        <Label x={PAGE_X + PAGE_W / 2} y={PAGE_Y + 34} size={23} color={palette.client}>
          {'list page, 40 rows'}
        </Label>
        {[0, 1, 2, 3, 4].map((row) => (
          <rect
            key={row}
            x={PAGE_X + 28}
            y={PAGE_Y + 58 + row * 28}
            width={PAGE_W - 56}
            height={16}
            rx={4}
            fill={palette.client}
            fillOpacity={0.35}
          />
        ))}
        <Label x={PAGE_X + PAGE_W / 2} y={PAGE_Y + PAGE_H - 18} size={19} color={palette.textMuted}>
          {'one pricing call per row'}
        </Label>
      </g>

      <Region
        x={800}
        y={PAGE_Y}
        width={392}
        height={PAGE_H}
        label="the other region"
        color={palette.edge}
      />
      <Server x={996} y={PAGE_Y + PAGE_H / 2 + 4} width={168} height={96} label="pricing" />

      {[0, 1, 2, 3].map((i) => (
        <Arrow
          key={i}
          from={{ x: PAGE_X + PAGE_W + 12, y: PAGE_Y + 70 + i * 32 }}
          to={{ x: 892, y: PAGE_Y + 70 + i * 32 }}
          color={palette.edge}
          width={2}
          opacity={0.8}
        />
      ))}
      <Label x={640} y={PAGE_Y + PAGE_H + 42} size={26} color={palette.edge}>
        {'150 ms round trip, once per row'}
      </Label>

      {bar(452, 1000, 'page budget', palette.ok, true)}
      {bar(516, 6000, 'this design', palette.danger, landed)}

      <text
        x={BAR_X}
        y={562}
        fontSize={23}
        fill={palette.danger}
        style={{ fontFamily: MONO_STACK }}
        opacity={fadeIn(frame, COUNT + 10, 14)}
      >
        {`40 x 150 ms = ${Math.round(countUp(frame, COUNT, 22, 6000)).toLocaleString('en-GB')} ms`}
      </text>

      <Caption
        x={CONTENT.centreX}
        y={CONTENT.bottom - 2}
        lines={[
          landed
            ? 'Rejected in ten seconds, with no code written.'
            : 'Before prototyping it, multiply.',
        ]}
        size={26}
        color={landed ? palette.danger : palette.textMuted}
        opacity={fadeIn(frame, landed ? COUNT + 16 : 8, 14)}
      />
    </Stage>
  );
}

interface RungBeat {
  /** Seconds from the start of the ladder scene. */
  at: number;
  focus: string;
  scale: LadderScale;
}

/**
 * Beats for the ladder. All five rungs are on screen for the whole scene; only
 * the emphasis and, at the end, the column of figures changes — which is why
 * this is one `<Scene>` rather than five. A scene boundary would unmount the
 * ladder and rebuild it under a viewer who is reading down it.
 */
const RUNG_BEATS: readonly RungBeat[] = [
  { at: 0, focus: 'l1', scale: 'real' },
  { at: 5.5, focus: 'memory', scale: 'real' },
  { at: 11.0, focus: 'ssd', scale: 'real' },
  { at: 16.5, focus: 'dc', scale: 'real' },
  { at: 22.0, focus: 'world', scale: 'human' },
];

function LadderScene() {
  const frame = useCurrentFrame();
  const seconds = frame / FPS;

  let beat = RUNG_BEATS[0] as RungBeat;
  for (const candidate of RUNG_BEATS) if (seconds >= candidate.at) beat = candidate;

  return (
    <AbsoluteFill
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: 36,
        paddingBottom: CAPTION_BAND_HEIGHT,
      }}
    >
      <div style={{ width: 1148, height: 552 }}>
        <LatencyLadder
          presentation
          staticFrame={frame}
          focus={beat.focus}
          scale={beat.scale}
          budgetMs={100}
        />
      </div>
    </AbsoluteFill>
  );
}

/** The arithmetic behind the floor, one row per step. */
const LIGHT_ROWS = [
  { id: 'speed', label: 'light in optical fibre', value: '200,000 km / s', cue: 54.0 },
  { id: 'distance', label: 'New York to London and back', value: '11,200 km', cue: 57.0 },
  { id: 'floor', label: 'the floor, before anything computes', value: '56 ms', cue: 60.0 },
];

/** Scene 3 — distance, not engineering. */
function SpeedOfLightScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const ROW_H = 58;
  const rowsTop = 360;
  const NY = { x: 262, y: 248 };
  const LDN = { x: 1018, y: 248 };

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={HEADING_Y} size={24} color={palette.textMuted}>
        {'The rung nobody can improve'}
      </Label>

      <g>
        <Arrow from={NY} to={LDN} curve={-54} color={palette.edge} width={3} bidirectional />
        <circle cx={NY.x} cy={NY.y} r={11} fill={palette.client} />
        <circle cx={LDN.x} cy={LDN.y} r={11} fill={palette.client} />
        <Label x={NY.x} y={NY.y + 40} size={24} color={palette.text}>
          {'New York'}
        </Label>
        <Label x={LDN.x} y={LDN.y + 40} size={24} color={palette.text}>
          {'London'}
        </Label>
        <Label x={CONTENT.centreX} y={NY.y - 84} size={27} color={palette.edge}>
          {'5,600 km of fibre'}
        </Label>
      </g>

      {LIGHT_ROWS.map((row, i) => {
        const y = rowsTop + i * ROW_H;
        const emphasis = heldEmphasis(frame, local(SCENE.light, row.cue), 0.5);
        const isFloor = row.id === 'floor';
        return (
          <g key={row.id} opacity={emphasis}>
            <Label x={760} y={y} size={25} anchor="end" color={palette.textMuted}>
              {row.label}
            </Label>
            <text
              x={792}
              y={y + 6}
              fontSize={30}
              fontWeight={700}
              fill={isFloor ? palette.danger : palette.text}
              style={{ fontFamily: MONO_STACK }}
            >
              {row.value}
            </text>
          </g>
        );
      })}

      <line
        x1={400}
        y1={rowsTop + 2 * ROW_H - 34}
        x2={1000}
        y2={rowsTop + 2 * ROW_H - 34}
        stroke={palette.border}
        strokeWidth={1.5}
      />

      <Caption
        x={CONTENT.centreX}
        y={CONTENT.bottom - 14}
        lines={['Measured in practice: 70 to 80 ms. The floor underneath it does not move.']}
        size={25}
        color={palette.text}
        opacity={heldEmphasis(frame, local(SCENE.light, 60.0) + 24, 0.35)}
      />
    </Stage>
  );
}

/** The one call in a hundred that lands in its own slow tail. */
const SLOW_CALL = 63;

/** Scene 4 — why p99 is the typical page once a page fans out. */
function TailScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const SLOW = local(SCENE.tail, 72.5);
  const VERDICT = local(SCENE.tail, 79.0);
  const slow = frame >= SLOW;

  const CELL = 30;
  const GAP = 9;
  const gridW = 10 * CELL + 9 * GAP;
  const gridX = 150;
  const gridY = stackTop(1, gridW) + 26;

  const PANEL_X = 640;
  const PANEL_W = CONTENT.right - PANEL_X;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.left} y={HEADING_Y} size={24} color={palette.textMuted} anchor="start">
        {'One page, one hundred backend calls'}
      </Label>

      {Array.from({ length: 100 }, (_, i) => {
        const col = i % 10;
        const row = Math.floor(i / 10);
        const isSlow = slow && i === SLOW_CALL;
        return (
          <rect
            key={i}
            x={gridX + col * (CELL + GAP)}
            y={gridY + row * (CELL + GAP)}
            width={CELL}
            height={CELL}
            rx={5}
            fill={isSlow ? palette.danger : palette.ok}
            fillOpacity={isSlow ? 0.5 + 0.5 * pulse(frame, 28) : 0.75}
            stroke={isSlow ? palette.danger : palette.ok}
            strokeWidth={isSlow ? 3 : 1.5}
          />
        );
      })}
      <Label
        x={gridX + gridW / 2}
        y={gridY + gridW + 44}
        size={23}
        color={slow ? palette.danger : palette.textMuted}
      >
        {slow ? 'one call lands in its slow tail' : 'each square is one backend call'}
      </Label>

      <g>
        <rect
          x={PANEL_X}
          y={gridY - 16}
          width={PANEL_W}
          height={gridW + 32}
          rx={12}
          fill={palette.surface}
          stroke={palette.border}
          strokeWidth={1.5}
        />
        <Caption
          x={PANEL_X + 28}
          y={gridY + 30}
          lines={['Each call has a one percent', 'chance of being its own p99.']}
          size={25}
          anchor="start"
          color={palette.text}
          lineHeight={1.45}
        />
        <text
          x={PANEL_X + 28}
          y={gridY + 136}
          fontSize={28}
          fontWeight={700}
          fill={palette.accent}
          style={{ fontFamily: MONO_STACK }}
          opacity={heldEmphasis(frame, SLOW, 0.45)}
        >
          {'0.99 ^ 100  =  37%'}
        </text>
        <Caption
          x={PANEL_X + 28}
          y={gridY + 180}
          lines={['of pages have no slow call at all.']}
          size={23}
          anchor="start"
          color={palette.textMuted}
          opacity={heldEmphasis(frame, SLOW, 0.45)}
        />
        <rect
          x={PANEL_X + 18}
          y={gridY + 214}
          width={PANEL_W - 36}
          height={120}
          rx={10}
          fill={frame >= VERDICT ? withAlpha(palette.danger, 0.1) : 'none'}
          stroke={frame >= VERDICT ? palette.danger : palette.border}
          strokeWidth={1.5}
          strokeDasharray={frame >= VERDICT ? undefined : '9 7'}
        />
        <Label x={PANEL_X + 28} y={gridY + 240} size={21} anchor="start" color={palette.textMuted}>
          {'and therefore'}
        </Label>
        <text
          x={PANEL_X + 28}
          y={gridY + 286}
          fontSize={34}
          fontWeight={700}
          fill={palette.danger}
          style={{ fontFamily: MONO_STACK }}
          opacity={fadeIn(frame, VERDICT, 16)}
        >
          {'2 in 3 wait for one'}
        </text>
        <Caption
          x={PANEL_X + 28}
          y={gridY + 320}
          lines={['A page finishes when its slowest call does.']}
          size={23}
          anchor="start"
          color={palette.text}
          lineHeight={1.45}
          opacity={fadeIn(frame, VERDICT + 10, 16)}
        />
      </g>
    </Stage>
  );
}

/** Scene 5 — the question the ladder exists to answer. */
function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const { opacity, dy } = riseIn(frame, 2, 20, 18);
  const top = stackTop(1, 200);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <g opacity={opacity} transform={`translate(0 ${dy})`}>
        <Label x={CONTENT.centreX} y={top} size={26} color={palette.accent}>
          {'The question to ask'}
        </Label>
        <Caption
          x={CONTENT.centreX}
          y={top + 90}
          lines={['How many times does this request', 'leave the machine, and how far?']}
          size={46}
          color={palette.text}
          lineHeight={1.4}
        />
        <rect
          x={CONTENT.centreX - 44}
          y={top + 218}
          width={88}
          height={4}
          rx={2}
          fill={palette.accent}
          opacity={fadeIn(frame, 16, 14)}
        />
      </g>
    </Stage>
  );
}

export default function LatencyNumbers() {
  return (
    <LessonVideo title={title} eyebrow="Foundations of Scale" cues={cues}>
      <Scene from={SCENE.proposal} durationInSeconds={16.6} name="proposal">
        <ProposalScene />
      </Scene>
      <Scene from={SCENE.ladder} durationInSeconds={29} name="ladder">
        <LadderScene />
      </Scene>
      <Scene from={SCENE.light} durationInSeconds={18} name="speed-of-light">
        <SpeedOfLightScene />
      </Scene>
      <Scene from={SCENE.tail} durationInSeconds={19.5} name="tail-latency">
        <TailScene />
      </Scene>
      <Scene from={SCENE.closing} durationInSeconds={7.7} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
