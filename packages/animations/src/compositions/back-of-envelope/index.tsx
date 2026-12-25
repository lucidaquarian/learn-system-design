import { AbsoluteFill, useCurrentFrame } from 'remotion';
import {
  Caption,
  EstimationCalculator,
  Label,
  MONO_STACK,
  Stage,
  fadeIn,
  heldEmphasis,
  riseIn,
  usePalette,
  withAlpha,
  type EstimationInputs,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CAPTION_BAND_HEIGHT, CONTENT, FPS, HEIGHT, WIDTH, stackTop } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Back-of-Envelope Estimation';
export const durationInFrames = narrationDuration(cues);
export { cues };

const at = (seconds: number) => Math.round(seconds * FPS);
const HEADING_Y = CONTENT.top + 30;

const SCENE = {
  method: 2.4,
  ledger: 17.5,
  sensitivity: 46,
  magnitude: 71,
  closing: 84,
} as const;

const local = (sceneStart: number, cue: number) => at(cue - sceneStart);

/** Four steps, four cards. Notes run to about 24 characters at size 21. */
const STEPS = [
  {
    id: 'assume',
    title: 'State the assumptions',
    note: ['write the guesses down', 'before any arithmetic'],
    cue: 7.0,
  },
  { id: 'round', title: 'Round hard', note: ['a day is a hundred', 'thousand seconds'], cue: 8.4 },
  { id: 'compute', title: 'Compute', note: ['per day, per second,', 'then peak'], cue: 9.8 },
  {
    id: 'check',
    title: 'Check the magnitude',
    note: ['against a system you', 'already know'],
    cue: 11.2,
  },
];

/** Scene 1 — the method, as a complete set with a moving focus. */
function MethodScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const CARD_W = 270;
  const GAP = 24;
  const CARD_H = 300;
  const cardY = stackTop(1, CARD_H) + 18;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={HEADING_Y} size={24} color={palette.textMuted}>
        {'Four minutes, four steps'}
      </Label>

      {STEPS.map((step, i) => {
        const x = CONTENT.left + i * (CARD_W + GAP);
        const next = STEPS[i + 1];
        const spoken = local(SCENE.method, step.cue);
        const speaking = frame >= spoken && (next ? frame < local(SCENE.method, next.cue) : true);
        return (
          <g key={step.id} opacity={heldEmphasis(frame, spoken, 0.78)}>
            <rect
              x={x}
              y={cardY}
              width={CARD_W}
              height={CARD_H}
              rx={14}
              fill={speaking ? withAlpha(palette.accent, 0.1) : palette.surface}
              stroke={speaking ? palette.accent : palette.border}
              strokeWidth={speaking ? 3 : 1.5}
            />
            <text
              x={x + CARD_W / 2}
              y={cardY + 90}
              textAnchor="middle"
              fontSize={64}
              fontWeight={700}
              fill={speaking ? palette.accent : palette.textMuted}
              style={{ fontFamily: MONO_STACK }}
            >
              {String(i + 1)}
            </text>
            <Caption
              x={x + CARD_W / 2}
              y={cardY + 158}
              lines={[step.title]}
              size={25}
              color={speaking ? palette.text : palette.textMuted}
            />
            <Caption
              x={x + CARD_W / 2}
              y={cardY + 220}
              lines={step.note}
              size={21}
              color={palette.textMuted}
              lineHeight={1.5}
            />
          </g>
        );
      })}

      <Caption
        x={CONTENT.centreX}
        y={CONTENT.bottom - 14}
        lines={['The same four steps every time, whatever the system is.']}
        size={25}
        color={palette.text}
        opacity={heldEmphasis(frame, local(SCENE.method, 12.0), 0.55)}
      />
    </Stage>
  );
}

interface LedgerRow {
  label: string;
  value: string;
  /** Absolute second at which the value lands. Labels are there from frame 0. */
  cue: number;
  accent?: boolean;
}

const WRITE_ROWS: LedgerRow[] = [
  { label: 'per user, per day', value: '2', cue: 17.5 },
  { label: 'per day', value: '20,000,000', cue: 23.0 },
  { label: 'per second', value: '200', cue: 28.5 },
  { label: 'at peak, 3x', value: '600', cue: 40.0, accent: true },
];

const READ_ROWS: LedgerRow[] = [
  { label: 'per user, per day', value: '20', cue: 17.5 },
  { label: 'per day', value: '200,000,000', cue: 23.0 },
  { label: 'per second', value: '2,000', cue: 28.5 },
  { label: 'at peak, 3x', value: '6,000', cue: 40.0, accent: true },
];

/**
 * Scene 2 — one ledger, filled in across five beats.
 *
 * The labels and both column frames are drawn from the first frame; only the
 * figures wait for their cue. Here the order genuinely is the content — the
 * lesson is the sequence of the arithmetic — so the reveal stays sequential and
 * the frame is kept composed by the labels rather than by showing the answers
 * early.
 */
function LedgerScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const COL_W = 540;
  const COL_TOP = 178;
  const COL_H = 296;
  const leftX = CONTENT.left + 16;
  const rightX = CONTENT.right - COL_W - 16;

  const column = (x: number, heading: string, rows: LedgerRow[], colour: string) => (
    <g>
      <rect
        x={x}
        y={COL_TOP}
        width={COL_W}
        height={COL_H}
        rx={14}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.5}
      />
      <Label x={x + 24} y={COL_TOP + 38} size={27} anchor="start" color={colour}>
        {heading}
      </Label>
      {rows.map((row, i) => {
        const y = COL_TOP + 90 + i * 58;
        const landed = frame >= local(SCENE.ledger, row.cue);
        return (
          <g key={row.label}>
            <Label x={x + 24} y={y} size={24} anchor="start" color={palette.textMuted}>
              {row.label}
            </Label>
            <text
              x={x + COL_W - 24}
              y={y + 7}
              textAnchor="end"
              fontSize={row.accent ? 32 : 28}
              fontWeight={700}
              fill={row.accent ? palette.warn : palette.text}
              style={{ fontFamily: MONO_STACK }}
              opacity={fadeIn(frame, local(SCENE.ledger, row.cue), 12)}
            >
              {row.value}
            </text>
            {landed ? null : (
              <line
                x1={x + COL_W - 150}
                y1={y + 8}
                x2={x + COL_W - 24}
                y2={y + 8}
                stroke={palette.border}
                strokeWidth={2}
                strokeDasharray="8 7"
              />
            )}
          </g>
        );
      })}
    </g>
  );

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={HEADING_Y} size={24} color={palette.textMuted}>
        {'One ledger, filled in'}
      </Label>

      <text
        x={CONTENT.centreX}
        y={142}
        textAnchor="middle"
        fontSize={34}
        fontWeight={700}
        fill={palette.accent}
        style={{ fontFamily: MONO_STACK }}
      >
        {'10,000,000 daily active users'}
      </text>

      {column(leftX, 'uploads', WRITE_ROWS, palette.compute)}
      {column(rightX, 'views', READ_ROWS, palette.client)}

      <Label
        x={CONTENT.centreX}
        y={COL_TOP + COL_H + 44}
        size={25}
        color={palette.textMuted}
        opacity={heldEmphasis(frame, local(SCENE.ledger, 23.0), 0.4)}
      >
        {'A day is 86,400 seconds \u2014 call it 100,000 and move on'}
      </Label>

      <Caption
        x={CONTENT.centreX}
        y={CONTENT.bottom - 10}
        lines={['Capacity is bought against the peak. The bill is paid against the average.']}
        size={25}
        color={palette.text}
        opacity={heldEmphasis(frame, local(SCENE.ledger, 34.0), 0.35)}
      />
    </Stage>
  );
}

interface SensitivityBeat {
  /** Seconds from the start of the sensitivity scene. */
  at: number;
  inputs: Partial<EstimationInputs>;
}

/**
 * One assumption moves per beat, and the widget stays mounted across all of
 * them: the whole point is watching which headline changes and which does not,
 * which a scene cut would destroy.
 */
const SENSITIVITY_BEATS: readonly SensitivityBeat[] = [
  { at: 0, inputs: { dau: 10_000_000, bytesPerWrite: 1_000, peak: 5 } },
  { at: 6, inputs: { dau: 10_000_000, bytesPerWrite: 1_000_000, peak: 5 } },
  { at: 12.5, inputs: { dau: 10_000_000, bytesPerWrite: 1_000, peak: 10 } },
  { at: 19, inputs: { dau: 100_000_000, bytesPerWrite: 1_000, peak: 10 } },
];

function SensitivityScene() {
  const frame = useCurrentFrame();
  const seconds = frame / FPS;

  let beat = SENSITIVITY_BEATS[0] as SensitivityBeat;
  for (const candidate of SENSITIVITY_BEATS) if (seconds >= candidate.at) beat = candidate;

  return (
    <AbsoluteFill
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: 30,
        paddingBottom: CAPTION_BAND_HEIGHT,
      }}
    >
      <div style={{ width: 1160, height: 556 }}>
        <EstimationCalculator presentation staticFrame={frame} inputs={beat.inputs} />
      </div>
    </AbsoluteFill>
  );
}

/** Three readings of the same arithmetic, two of which are the same answer. */
const MAGNITUDES = [
  {
    id: 'six-hundred',
    rate: '600 / s',
    verdict: ['one machine,', 'comfortably'],
    colour: 'ok' as const,
  },
  {
    id: 'six-thousand',
    rate: '6,000 / s',
    verdict: ['a small handful', 'of machines'],
    colour: 'ok' as const,
  },
  {
    id: 'two-million',
    rate: '2,000,000 / s',
    verdict: ['stop: a factor of a', 'thousand went missing'],
    colour: 'danger' as const,
  },
];

/** Scene 4 — the sanity check, and why a tenfold error survives it. */
function MagnitudeScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const CARD_W = 352;
  const GAP = 48;
  const CARD_H = 240;
  const firstX = CONTENT.centreX - (3 * CARD_W + 2 * GAP) / 2;
  const cardY = stackTop(1, CARD_H) - 4;

  const BRACKET_Y = cardY + CARD_H + 36;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={HEADING_Y} size={24} color={palette.textMuted}>
        {'Compare the answer to something you already know'}
      </Label>

      {MAGNITUDES.map((m, i) => {
        const x = firstX + i * (CARD_W + GAP);
        const colour = palette[m.colour];
        return (
          <g key={m.id} opacity={heldEmphasis(frame, local(SCENE.magnitude, 77.5), 0.66)}>
            <rect
              x={x}
              y={cardY}
              width={CARD_W}
              height={CARD_H}
              rx={14}
              fill={withAlpha(colour, 0.09)}
              stroke={colour}
              strokeWidth={2}
            />
            <text
              x={x + CARD_W / 2}
              y={cardY + 86}
              textAnchor="middle"
              fontSize={36}
              fontWeight={700}
              fill={colour}
              style={{ fontFamily: MONO_STACK }}
            >
              {m.rate}
            </text>
            <Caption
              x={x + CARD_W / 2}
              y={cardY + 148}
              lines={m.verdict}
              size={24}
              color={palette.text}
              lineHeight={1.45}
            />
          </g>
        );
      })}

      {/* The bracket says the thing the three cards only imply: the first two
          are an order of magnitude apart and the same decision. */}
      <g opacity={heldEmphasis(frame, local(SCENE.magnitude, 77.5) + 12, 0.42)}>
        <path
          d={`M ${firstX + 40} ${BRACKET_Y} L ${firstX + 40} ${BRACKET_Y + 16} L ${
            firstX + 2 * CARD_W + GAP - 40
          } ${BRACKET_Y + 16} L ${firstX + 2 * CARD_W + GAP - 40} ${BRACKET_Y}`}
          fill="none"
          stroke={palette.ok}
          strokeWidth={2.5}
        />
        <Label x={firstX + CARD_W + GAP / 2} y={BRACKET_Y + 54} size={26} color={palette.ok}>
          {'ten times apart, and the same answer'}
        </Label>
      </g>

      <Caption
        x={CONTENT.centreX}
        y={CONTENT.bottom - 10}
        lines={['An estimate picks the shape. Refining it past that cannot pay for itself.']}
        size={25}
        color={palette.text}
        opacity={heldEmphasis(frame, local(SCENE.magnitude, 81.0), 0.35)}
      />
    </Stage>
  );
}

/** Scene 5 — the question to ask of your own estimate. */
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
          lines={['What would have to be true', 'for this to be wrong by a hundred?']}
          size={44}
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

export default function BackOfEnvelope() {
  return (
    <LessonVideo title={title} eyebrow="Foundations of Scale" cues={cues}>
      <Scene from={SCENE.method} durationInSeconds={15.1} name="method">
        <MethodScene />
      </Scene>
      <Scene from={SCENE.ledger} durationInSeconds={28.5} name="ledger">
        <LedgerScene />
      </Scene>
      <Scene from={SCENE.sensitivity} durationInSeconds={25} name="sensitivity">
        <SensitivityScene />
      </Scene>
      <Scene from={SCENE.magnitude} durationInSeconds={13} name="magnitude-check">
        <MagnitudeScene />
      </Scene>
      <Scene from={SCENE.closing} durationInSeconds={7.7} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
