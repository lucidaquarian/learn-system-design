import { AbsoluteFill, useCurrentFrame } from 'remotion';
import {
  COST_MODEL_BASE_PRICES,
  COST_MODEL_COMMITMENTS,
  COST_MODEL_DEFAULTS,
  Caption,
  CostModeler,
  FONT,
  Label,
  MONO_STACK,
  Stage,
  costModel,
  heldEmphasis,
  usePalette,
  withAlpha,
  type CostModelInputs,
  type CostModelLine,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CAPTION_BAND_HEIGHT, CONTENT, FPS, HEIGHT, WIDTH, stackTop } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Modelling Infrastructure Cost';
export const durationInFrames = narrationDuration(cues);
export { cues };

/** Emphasis for an element on screen from frame 0 that takes the foreground at
 *  `at` seconds into its own scene. Never an entrance fade (D-029). */
const costBeat = (frame: number, at: number, rest = 0.45, duration = 16) =>
  heldEmphasis(frame, at * FPS, rest, duration);

/* ------------------------------------------------------------------ scene 1 */

/*
 * Scene 1 shows three lines of the same bill the widget computes, so the video
 * and the lesson page cannot drift: the figures below are read out of
 * `costModel`, not typed in beside it.
 */
const BASE_BILL = costModel(COST_MODEL_DEFAULTS);
const billLine = (id: CostModelLine['id']): CostModelLine =>
  BASE_BILL.lines.find((line) => line.id === id) as CostModelLine;

const dollars = (value: number): string => `$${Math.round(value).toLocaleString('en-GB')}`;

const UNIT_ROWS: readonly {
  name: string;
  rate: string;
  price: string;
  result: string;
  tone: 'compute' | 'edge' | 'data';
}[] = [
  {
    name: 'Compute, provisioned',
    rate: `${BASE_BILL.provisionedVcpu.toFixed(0)} vCPU x 730 h`,
    price: 'x $0.040 per vCPU-hour',
    result: dollars(billLine('compute-used').dollars + billLine('compute-idle').dollars),
    tone: 'compute',
  },
  {
    name: 'Egress to the internet',
    rate: `${Math.round(BASE_BILL.egressGb).toLocaleString('en-GB')} GB`,
    price: 'x $0.090 per GB',
    result: dollars(billLine('egress').dollars),
    tone: 'edge',
  },
  {
    name: 'Storage, after replication',
    rate: `${(COST_MODEL_DEFAULTS.storedGb * COST_MODEL_DEFAULTS.replication).toLocaleString('en-GB')} GB`,
    price: 'x $0.080 per GB-month',
    result: dollars(billLine('storage').dollars),
    tone: 'data',
  },
];

const UNIT_ROW_HEIGHT = 96;
const UNIT_ROW_GAP = 20;
const UNIT_STRIP_HEIGHT = 60;

/**
 * Scene 1 — the anatomy of one line, three times over.
 *
 * Every row, both column headers and the cost-per-request strip are drawn at
 * frame 0; the cues move the emphasis across them rather than adding them one
 * at a time. Beat one is about the columns, beat two the rows, beat three the
 * division at the bottom.
 */
function UnitEconomicsScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const rowsHeight = UNIT_ROWS.length * UNIT_ROW_HEIGHT + (UNIT_ROWS.length - 1) * UNIT_ROW_GAP;
  const stack = CONTENT.centreY - (rowsHeight + 28 + UNIT_STRIP_HEIGHT) / 2;
  const rowY = (i: number) => stack + i * (UNIT_ROW_HEIGHT + UNIT_ROW_GAP);
  const stripY = stack + rowsHeight + 28;
  const width = CONTENT.right - CONTENT.left;

  const columnsEmphasis = costBeat(frame, 0.3, 0.55);
  const rowsEmphasis = costBeat(frame, 4.8, 0.5);
  const divideEmphasis = costBeat(frame, 10.0, 0.4);

  const rateX = CONTENT.left + 620;
  const priceX = CONTENT.left + 648;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'One line of a bill is a rate, a unit price, and a multiplication'}
      </Label>

      <g opacity={columnsEmphasis}>
        <Label
          x={CONTENT.left + 26}
          y={stack - 20}
          size={FONT.sublabel}
          color={palette.accent}
          anchor="start"
        >
          {'what you are buying'}
        </Label>
        <Label x={rateX} y={stack - 20} size={FONT.sublabel} color={palette.accent} anchor="end">
          {'rate'}
        </Label>
        <Label x={priceX} y={stack - 20} size={FONT.sublabel} color={palette.accent} anchor="start">
          {'unit price'}
        </Label>
        <Label
          x={CONTENT.right - 26}
          y={stack - 20}
          size={FONT.sublabel}
          color={palette.accent}
          anchor="end"
        >
          {'per month'}
        </Label>
      </g>

      {UNIT_ROWS.map((row, i) => {
        const y = rowY(i);
        const colour = palette[row.tone];
        return (
          <g key={row.name} opacity={rowsEmphasis}>
            <rect
              x={CONTENT.left}
              y={y}
              width={width}
              height={UNIT_ROW_HEIGHT}
              rx={10}
              fill={withAlpha(colour, 0.08)}
              stroke={withAlpha(colour, 0.45)}
              strokeWidth={1.5}
            />
            {/* 26 characters at 23px is the ceiling before the rate column. */}
            <Label
              x={CONTENT.left + 26}
              y={y + UNIT_ROW_HEIGHT / 2}
              size={23}
              color={palette.text}
              anchor="start"
            >
              {row.name}
            </Label>
            <text
              x={rateX}
              y={y + UNIT_ROW_HEIGHT / 2 + 8}
              textAnchor="end"
              fontSize={24}
              fill={palette.text}
              style={{ fontFamily: MONO_STACK }}
            >
              {row.rate}
            </text>
            <text
              x={priceX}
              y={y + UNIT_ROW_HEIGHT / 2 + 8}
              fontSize={24}
              fill={palette.textMuted}
              style={{ fontFamily: MONO_STACK }}
            >
              {row.price}
            </text>
            <text
              x={CONTENT.right - 26}
              y={y + UNIT_ROW_HEIGHT / 2 + 10}
              textAnchor="end"
              fontSize={30}
              fontWeight={700}
              fill={colour}
              style={{ fontFamily: MONO_STACK }}
            >
              {row.result}
            </text>
          </g>
        );
      })}

      <g opacity={divideEmphasis}>
        <rect
          x={CONTENT.left}
          y={stripY}
          width={width}
          height={UNIT_STRIP_HEIGHT}
          rx={10}
          fill={palette.surface}
          stroke={palette.accent}
          strokeWidth={1.6}
        />
        <Label
          x={CONTENT.left + 26}
          y={stripY + UNIT_STRIP_HEIGHT / 2}
          size={20}
          color={palette.textMuted}
          anchor="start"
        >
          {'Every line added up, divided by the requests it served'}
        </Label>
        <text
          x={CONTENT.right - 26}
          y={stripY + UNIT_STRIP_HEIGHT / 2 + 10}
          textAnchor="end"
          fontSize={30}
          fontWeight={700}
          fill={palette.accent}
          style={{ fontFamily: MONO_STACK }}
        >
          {`$${BASE_BILL.perThousand.toFixed(3)} per 1,000 requests`}
        </text>
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2 */

/**
 * Scene 2 — the bill itself, in one `<Scene>` across six narration beats.
 *
 * The widget is the diagram here, as the hash ring is in `consistent-hashing`.
 * Splitting these beats across scenes would unmount and rebuild the chart under
 * a viewer who is watching one row overtake another. A beat re-prices the same
 * lines, so the bars re-sort rather than reappear, and the row at the top
 * changes identity three times — which is the whole argument of the lesson.
 *
 * The third beat moves three inputs together, because no single input makes
 * idle compute the biggest line while storage dominates the default bill.
 */
interface BillBeat {
  /** Seconds from the start of this scene. */
  at: number;
  inputs: Partial<CostModelInputs>;
}

const BILL_BEATS: readonly BillBeat[] = [
  { at: 0, inputs: {} },
  { at: 12.6, inputs: { responseBytes: 800_000 } },
  { at: 25.6, inputs: { responseBytes: 4_000, storedGb: 2_000, utilisation: 0.15 } },
];

const BILL_WIDTH = 1018;
const BILL_HEIGHT = 544;

function BillScene() {
  const frame = useCurrentFrame();
  const seconds = frame / FPS;

  let beat = BILL_BEATS[0] as BillBeat;
  for (const candidate of BILL_BEATS) {
    if (seconds >= candidate.at) beat = candidate;
  }

  return (
    <AbsoluteFill
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        paddingBottom: CAPTION_BAND_HEIGHT,
      }}
    >
      <div style={{ width: BILL_WIDTH, height: BILL_HEIGHT }}>
        <CostModeler presentation staticFrame={frame} inputs={beat.inputs} />
      </div>
    </AbsoluteFill>
  );
}

/* ------------------------------------------------------------------ scene 3 */

/** Two short lines per card; SVG does not wrap, so they are split by hand. */
const COMMITMENT_NOTE: readonly string[][] = [
  ['Nothing committed.', 'Every hour can be given back.'],
  ['Paid for a year', 'whether it is used or not.'],
  ['Reclaimed at 30 seconds', 'to two minutes of notice.'],
];

const CARD_HEIGHT = 330;
const CARD_RULE_HEIGHT = 90;

/**
 * Scene 3 — the three ways of buying the same vCPU-hour, side by side.
 *
 * All three cards are at full from frame 0: they are the content, not a reveal.
 * The only thing the second cue moves is the rule underneath, which is held at
 * reduced emphasis rather than withheld, so the strip is never an empty band.
 */
function DiscountScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const cardGap = 28;
  const cardWidth = (CONTENT.right - CONTENT.left - cardGap * 2) / 3;
  const stack = CONTENT.centreY - (CARD_HEIGHT + 24 + CARD_RULE_HEIGHT) / 2;
  const ruleY = stack + CARD_HEIGHT + 24;

  const ruleEmphasis = costBeat(frame, 6.1, 0.42);

  /*
   * All three cards are compute, so hue here cannot mean "which component" the
   * way it does in a diagram. The price is read from the bar's length instead,
   * and the only colour on a card is on the note saying what was given up.
   */
  const barWidth = cardWidth - 72;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'The same vCPU-hour, bought three ways'}
      </Label>

      {COST_MODEL_COMMITMENTS.map((terms, i) => {
        const x = CONTENT.left + i * (cardWidth + cardGap);
        const centre = x + cardWidth / 2;
        const noteColour = i === 0 ? palette.textMuted : palette.warn;
        return (
          <g key={terms.id}>
            <rect
              x={x}
              y={stack}
              width={cardWidth}
              height={CARD_HEIGHT}
              rx={12}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.6}
            />
            {/* 17 characters at 25px is the ceiling for a card title. */}
            <Label x={centre} y={stack + 44} size={25} color={palette.text}>
              {terms.label}
            </Label>
            <text
              x={centre}
              y={stack + 126}
              textAnchor="middle"
              fontSize={48}
              fontWeight={700}
              fill={palette.text}
              style={{ fontFamily: MONO_STACK }}
            >
              {`$${(COST_MODEL_BASE_PRICES.vcpuHour * terms.computeFactor).toFixed(3)}`}
            </text>
            <Label x={centre} y={stack + 158} size={FONT.sublabel} color={palette.textMuted}>
              {'per vCPU-hour'}
            </Label>
            {/* The price, again, as a length — so three cards differ at a glance
                without hue having to say anything it does not mean here. */}
            <rect
              x={centre - barWidth / 2}
              y={stack + 182}
              width={barWidth}
              height={14}
              rx={3}
              fill="none"
              stroke={palette.border}
              strokeWidth={1}
            />
            <rect
              x={centre - barWidth / 2}
              y={stack + 182}
              width={barWidth * terms.computeFactor}
              height={14}
              rx={3}
              fill={withAlpha(palette.accent, 0.8)}
            />
            <Label x={centre} y={stack + 230} size={22} color={palette.accent}>
              {i === 0 ? 'list price' : `${Math.round((1 - terms.computeFactor) * 100)}% off`}
            </Label>
            <Caption
              x={centre}
              y={stack + 272}
              lines={[...(COMMITMENT_NOTE[i] ?? [])]}
              size={18}
              color={noteColour}
              lineHeight={1.5}
            />
          </g>
        );
      })}

      <g opacity={ruleEmphasis}>
        <rect
          x={CONTENT.left}
          y={ruleY}
          width={CONTENT.right - CONTENT.left}
          height={CARD_RULE_HEIGHT}
          rx={10}
          fill={palette.surface}
          stroke={palette.danger}
          strokeWidth={1.6}
        />
        <Label x={CONTENT.centreX} y={ruleY + 34} size={24} color={palette.danger}>
          {'Never commit to capacity that is already idle'}
        </Label>
        <Label x={CONTENT.centreX} y={ruleY + 64} size={19} color={palette.textMuted}>
          {'A discount on waste is waste at a lower price, locked in for a year'}
        </Label>
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4 */

/** The two halves of the ledger as a worked comparison rather than a slogan.
 *  Illustrative figures: a $4,000 monthly saving against two engineer-months at
 *  about $20,000 each, fully loaded. */
const LEDGER_ROWS: readonly { label: string; infra: string; people: string }[] = [
  { label: 'Up front', infra: '$0', people: '2 engineer-months, about $40k' },
  { label: 'Every month after', infra: '$4,000 saved', people: 'operating it, and being on call' },
  { label: 'Over three years', infra: '$144,000 saved', people: 'still being maintained' },
  { label: 'On neither row', infra: '', people: 'the feature those months did not build' },
];

const LEDGER_ROW_HEIGHT = 86;
const LEDGER_ROW_GAP = 16;

function LedgerScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const top = stackTop(LEDGER_ROWS.length, LEDGER_ROW_HEIGHT, LEDGER_ROW_GAP);
  const width = CONTENT.right - CONTENT.left;
  const infraX = CONTENT.left + 300;
  const peopleX = CONTENT.left + 620;

  const recurEmphasis = costBeat(frame, 6.1, 0.5);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'Both halves of the ledger, written down'}
      </Label>

      <Label x={infraX} y={top - 20} size={FONT.sublabel} color={palette.textMuted} anchor="start">
        {'infrastructure'}
      </Label>
      <Label x={peopleX} y={top - 20} size={FONT.sublabel} color={palette.textMuted} anchor="start">
        {'engineering time'}
      </Label>

      {LEDGER_ROWS.map((row, i) => {
        const y = top + i * (LEDGER_ROW_HEIGHT + LEDGER_ROW_GAP);
        // Rows two and three carry the recurring argument the second cue makes.
        const emphasis = i === 1 || i === 2 ? recurEmphasis : 1;
        return (
          <g key={row.label}>
            <rect
              x={CONTENT.left}
              y={y}
              width={width}
              height={LEDGER_ROW_HEIGHT}
              rx={10}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            <Label
              x={CONTENT.left + 24}
              y={y + LEDGER_ROW_HEIGHT / 2}
              size={21}
              color={palette.textMuted}
              anchor="start"
            >
              {row.label}
            </Label>
            <g opacity={emphasis}>
              <text
                x={infraX}
                y={y + LEDGER_ROW_HEIGHT / 2 + 9}
                fontSize={26}
                fontWeight={700}
                fill={palette.ok}
                style={{ fontFamily: MONO_STACK }}
              >
                {row.infra}
              </text>
              {/* 39 characters at 22px is the ceiling before the right margin. */}
              <Label
                x={peopleX}
                y={y + LEDGER_ROW_HEIGHT / 2}
                size={22}
                color={palette.text}
                anchor="start"
              >
                {row.people}
              </Label>
            </g>
          </g>
        );
      })}
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5 */

function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const underline = costBeat(frame, 1.4, 0.2, 14);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={248} size={FONT.heading} color={palette.accent}>
        {'A cost model is finished when'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={312}
        lines={['somebody who does not write code', 'can point at a row and disagree with it.']}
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
        opacity={underline}
      />
    </Stage>
  );
}

/* --------------------------------------------------------------- assembled */

export default function CostModelling() {
  return (
    <LessonVideo title={title} eyebrow="Trade-off Reasoning" cues={cues}>
      <Scene from={2.4} durationInSeconds={17} name="unit-economics">
        <UnitEconomicsScene />
      </Scene>

      <Scene from={19.4} durationInSeconds={38} name="the-bill">
        <BillScene />
      </Scene>

      <Scene from={57.4} durationInSeconds={15} name="discounts">
        <DiscountScene />
      </Scene>

      <Scene from={72.4} durationInSeconds={13} name="ledger">
        <LedgerScene />
      </Scene>

      <Scene from={85.4} durationInSeconds={7.8} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
