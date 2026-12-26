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
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CONTENT, FPS, WIDTH } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Design a Payment System';
export const durationInFrames = narrationDuration(cues);
export { cues };

const payBeat = (frame: number, atSeconds: number, rest = 0.45, duration = 16) =>
  heldEmphasis(frame, atSeconds * FPS, rest, duration);

/** Greedy wrap, because SVG text does not wrap or clip. */
function payWrap(text: string, maxChars: number): string[] {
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

/** Scene 1 — the small number, and what it licenses. */
function StakesScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  // Scene starts at 2.4s absolute.
  const budget = payBeat(frame, 12.6, 0.4);
  const priority = payBeat(frame, 19.1, 0.35);

  const panelW = 526;
  const gap = 44;
  const x0 = (WIDTH - (2 * panelW + gap)) / 2;

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top - 16} size={FONT.heading} color={palette.textMuted}>
        {'The request rate is small. Nothing else is.'}
      </Label>

      <rect
        x={x0}
        y={102}
        width={panelW}
        height={190}
        rx={12}
        fill={palette.surface}
        stroke={palette.ok}
        strokeWidth={1.6}
      />
      <text
        x={x0 + panelW / 2}
        y={192}
        textAnchor="middle"
        fontSize={62}
        fontWeight={700}
        fill={palette.ok}
        style={{ fontFamily: MONO_STACK }}
      >
        {'600/s'}
      </text>
      <Label x={x0 + panelW / 2} y={232} size={20} color={palette.text}>
        {'payments a second, 3,000 at peak'}
      </Label>
      <Caption
        x={x0 + panelW / 2}
        y={266}
        lines={['Illustrative: 50 million a day. About fifty terabytes a year.']}
        size={17}
        color={palette.textMuted}
      />

      <g opacity={budget}>
        <rect
          x={x0 + panelW + gap}
          y={102}
          width={panelW}
          height={190}
          rx={12}
          fill={palette.surface}
          stroke={palette.danger}
          strokeWidth={1.6}
        />
        <text
          x={x0 + panelW + gap + panelW / 2}
          y={192}
          textAnchor="middle"
          fontSize={62}
          fontWeight={700}
          fill={palette.danger}
          style={{ fontFamily: MONO_STACK }}
        >
          {'0.01%'}
        </text>
        <Label x={x0 + panelW + gap + panelW / 2} y={232} size={20} color={palette.text}>
          {'is 5,000 people charged twice a day'}
        </Label>
        <Caption
          x={x0 + panelW + gap + panelW / 2}
          y={266}
          lines={['The budget that matters is incorrect payments per million.']}
          size={17}
          color={palette.textMuted}
        />
      </g>

      <g opacity={priority}>
        <rect
          x={x0}
          y={332}
          width={2 * panelW + gap}
          height={218}
          rx={12}
          fill={palette.surfaceAlt}
          stroke={palette.accent}
          strokeWidth={1.6}
        />
        <Label x={CONTENT.centreX} y={374} size={28} weight={700} color={palette.accent}>
          {'Correctness over availability, stated rather than assumed'}
        </Label>
        <rect
          x={x0 + 40}
          y={404}
          width={panelW - 40}
          height={120}
          rx={10}
          fill={palette.surface}
          stroke={palette.ok}
          strokeWidth={1.4}
        />
        <Label x={x0 + 40 + (panelW - 40) / 2} y={444} size={23} weight={650} color={palette.ok}>
          {'Declining costs one order'}
        </Label>
        <Caption
          x={x0 + 40 + (panelW - 40) / 2}
          y={480}
          lines={['Recoverable, and the customer tries again.']}
          size={18}
          color={palette.textMuted}
        />
        <rect
          x={x0 + panelW + gap}
          y={404}
          width={panelW - 40}
          height={120}
          rx={10}
          fill={palette.surface}
          stroke={palette.danger}
          strokeWidth={1.4}
        />
        <Label
          x={x0 + panelW + gap + (panelW - 40) / 2}
          y={444}
          size={23}
          weight={650}
          color={palette.danger}
        >
          {'Double-charging costs trust'}
        </Label>
        <Caption
          x={x0 + panelW + gap + (panelW - 40) / 2}
          y={480}
          lines={['A chargeback and a support case that outlive both.']}
          size={18}
          color={palette.textMuted}
        />
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2 */

interface LedgerRow {
  event: string;
  account: string;
  debit: string;
  credit: string;
  refund: boolean;
}

const LEDGER_ROWS: readonly LedgerRow[] = [
  { event: 'payment', account: 'cash', debit: '40.00', credit: '\u2014', refund: false },
  { event: 'payment', account: 'revenue', debit: '\u2014', credit: '40.00', refund: false },
  { event: 'refund', account: 'revenue', debit: '15.00', credit: '\u2014', refund: true },
  { event: 'refund', account: 'cash', debit: '\u2014', credit: '15.00', refund: true },
];

/** Scene 2 — the ledger, with the refund entries present from the first frame. */
function LedgerScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  // Scene starts at 28s absolute.
  const refunds = payBeat(frame, 6.5, 0.45);
  const derived = payBeat(frame, 13, 0.4);

  const tableX = CONTENT.left;
  const tableW = 700;
  const rowH = 52;
  const headY = 124;
  const cols = [tableX + 24, tableX + 220, tableX + 440, tableX + 600];

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top - 16} size={FONT.heading} color={palette.textMuted}>
        {'Entries that sum to zero, never a balance column'}
      </Label>

      <rect
        x={tableX}
        y={headY}
        width={tableW}
        height={rowH * (LEDGER_ROWS.length + 2)}
        rx={10}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      {(['event', 'account', 'debit', 'credit'] as const).map((head, c) => (
        <text
          key={head}
          x={cols[c]}
          y={headY + 34}
          fontSize={18}
          fontWeight={650}
          fill={palette.textMuted}
          style={{ fontFamily: MONO_STACK }}
        >
          {head}
        </text>
      ))}

      {LEDGER_ROWS.map((row, i) => {
        const y = headY + (i + 1) * rowH;
        const tone = row.refund ? palette.warn : palette.text;
        return (
          <g key={`${row.event}-${row.account}`} opacity={row.refund ? refunds : 1}>
            <line
              x1={tableX + 12}
              y1={y}
              x2={tableX + tableW - 12}
              y2={y}
              stroke={palette.border}
              strokeWidth={1}
            />
            {[row.event, row.account, row.debit, row.credit].map((cell, c) => (
              <text
                key={c}
                x={cols[c]}
                y={y + 34}
                fontSize={19}
                fill={c === 0 ? tone : palette.text}
                style={{ fontFamily: MONO_STACK }}
              >
                {cell}
              </text>
            ))}
          </g>
        );
      })}

      <g opacity={refunds}>
        <line
          x1={tableX + 12}
          y1={headY + 5 * rowH}
          x2={tableX + tableW - 12}
          y2={headY + 5 * rowH}
          stroke={palette.ok}
          strokeWidth={1.6}
        />
        <text
          x={cols[0]}
          y={headY + 5 * rowH + 34}
          fontSize={19}
          fontWeight={650}
          fill={palette.ok}
          style={{ fontFamily: MONO_STACK }}
        >
          {'sum'}
        </text>
        <text
          x={cols[2]}
          y={headY + 5 * rowH + 34}
          fontSize={19}
          fontWeight={650}
          fill={palette.ok}
          style={{ fontFamily: MONO_STACK }}
        >
          {'55.00'}
        </text>
        <text
          x={cols[3]}
          y={headY + 5 * rowH + 34}
          fontSize={19}
          fontWeight={650}
          fill={palette.ok}
          style={{ fontFamily: MONO_STACK }}
        >
          {'55.00'}
        </text>
      </g>

      <g opacity={derived}>
        <rect
          x={CONTENT.right - 420}
          y={headY}
          width={420}
          height={156}
          rx={12}
          fill={palette.surface}
          stroke={palette.ok}
          strokeWidth={1.6}
        />
        <Label x={CONTENT.right - 210} y={162} size={22} weight={700} color={palette.ok}>
          {'Balance is derived'}
        </Label>
        <Caption
          x={CONTENT.right - 210}
          y={200}
          lines={['The sum of an account\u2019s entries.', 'A checkpoint is allowed, and it is a cache.']}
          size={18}
          color={palette.textMuted}
          lineHeight={1.5}
        />

        <rect
          x={CONTENT.right - 420}
          y={304}
          width={420}
          height={156}
          rx={12}
          fill={palette.surface}
          stroke={palette.danger}
          strokeWidth={1.6}
        />
        <Label x={CONTENT.right - 210} y={346} size={22} weight={700} color={palette.danger}>
          {'A stored balance is a bug'}
        </Label>
        <Caption
          x={CONTENT.right - 210}
          y={384}
          lines={['It can disagree with its own history,', 'and it is a contended write besides.']}
          size={18}
          color={palette.textMuted}
          lineHeight={1.5}
        />
      </g>

      <Label x={CONTENT.left} y={508} size={22} weight={650} anchor="start" color={palette.text}>
        {'A mistake is corrected by a reversing entry, so both stay visible'}
      </Label>
      <Caption
        x={CONTENT.left + 350}
        y={540}
        lines={['A job that asserts every entry sums to zero turns a class of bug into an alert.']}
        size={18}
        color={palette.textMuted}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3 */

/** Scene 3 — one key across both unreliable hops. */
function IdempotencyScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  // Scene starts at 48s absolute.
  const store = payBeat(frame, 7, 0.45);
  const timeout = payBeat(frame, 14, 0.4);

  const y = 184;
  const clientX = CONTENT.left + 150;
  const serviceX = CONTENT.centreX;
  const providerX = CONTENT.right - 150;

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top - 16} size={FONT.heading} color={palette.textMuted}>
        {'Two unreliable hops, one key'}
      </Label>

      <Server x={clientX} y={y} width={260} height={84} label="Client" color={palette.client} />
      <Server x={serviceX} y={y} width={280} height={84} label="Payment service" color={palette.compute} />
      <Server x={providerX} y={y} width={260} height={84} label="Provider" color={palette.edge} />

      <Arrow
        from={{ x: clientX + 132, y }}
        to={{ x: serviceX - 142, y }}
        color={palette.accent}
        width={1.8}
      />
      <Arrow
        from={{ x: serviceX + 142, y }}
        to={{ x: providerX - 132, y }}
        color={palette.accent}
        width={1.8}
      />
      <Label x={(clientX + serviceX) / 2} y={y - 64} size={18} color={palette.accent}>
        {'key k, made once when pay is pressed'}
      </Label>
      <Label x={(serviceX + providerX) / 2} y={y - 64} size={18} color={palette.accent}>
        {'a key derived from k, never a fresh one'}
      </Label>

      <g opacity={store}>
        <Database
          x={serviceX}
          y={330}
          width={300}
          height={92}
          label="Key store"
          sublabel="written before anything moves"
          color={palette.data}
        />
        {/* Offset left of centre. A connector at serviceX drops straight through
            the "Payment service" node label, whose baseline is at y + 66 and which
            spans about x 579-701. The cylinder is 300 wide, so 96 to the left still
            meets its top rim (y 287), and the left side keeps the reading order:
            the store is written before the hop to the provider on the right. */}
        <Arrow
          from={{ x: serviceX - 96, y: y + 48 }}
          to={{ x: serviceX - 96, y: 290 }}
          color={palette.data}
          width={1.6}
        />
        <Label x={CONTENT.left + 160} y={318} size={21} weight={650} color={palette.text}>
          {'Key already there?'}
        </Label>
        <Caption
          x={CONTENT.left + 160}
          y={348}
          lines={['Return the stored result.', 'Do not start again.']}
          size={18}
          color={palette.textMuted}
          lineHeight={1.5}
        />
      </g>

      <g opacity={timeout}>
        <rect
          x={CONTENT.left}
          y={424}
          width={CONTENT.right - CONTENT.left}
          height={134}
          rx={12}
          fill={palette.surfaceAlt}
          stroke={palette.danger}
          strokeWidth={1.6}
        />
        <Label x={CONTENT.centreX} y={462} size={27} weight={700} color={palette.danger}>
          {'A timeout is not a failure'}
        </Label>
        <Caption
          x={CONTENT.centreX}
          y={500}
          lines={[
            'The charge may have succeeded, and waiting will not tell you. Record the attempt as indeterminate,',
            'retry with the same key, and let reconciliation resolve what is left.',
          ]}
          size={18}
          color={palette.textMuted}
          lineHeight={1.5}
        />
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4 */

const SAGA_STEPS_PAY: readonly (readonly [string, string])[] = [
  ['Authorise', 'void'],
  ['Capture', 'refund'],
  ['Fulfil', 'return'],
];

/** Scene 4 — the saga, and the ordering rule it implies. */
function SagaScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  // Scene starts at 69s absolute.
  const ordering = payBeat(frame, 7, 0.4);

  const boxW = 300;
  const gap = 54;
  const x0 = (WIDTH - (3 * boxW + 2 * gap)) / 2;
  const rowY = 190;

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top - 16} size={FONT.heading} color={palette.textMuted}>
        {'No third party joins your transaction'}
      </Label>

      {SAGA_STEPS_PAY.map(([step, undo], i) => {
        const x = x0 + i * (boxW + gap);
        return (
          <g key={step}>
            <Server
              x={x + boxW / 2}
              y={rowY}
              width={boxW}
              height={92}
              label={step}
              color={i === 2 ? palette.danger : palette.compute}
            />
            <rect
              x={x + 40}
              y={rowY + 92}
              width={boxW - 80}
              height={54}
              rx={9}
              fill={palette.surface}
              stroke={i === 2 ? palette.border : palette.warn}
              strokeWidth={1.4}
            />
            <Label
              x={x + boxW / 2}
              y={rowY + 126}
              size={20}
              color={i === 2 ? palette.textMuted : palette.warn}
            >
              {i === 2 ? 'hard to undo' : undo}
            </Label>
            {i < SAGA_STEPS_PAY.length - 1 ? (
              <Arrow
                from={{ x: x + boxW + 4, y: rowY }}
                to={{ x: x + boxW + gap - 4, y: rowY }}
                color={palette.compute}
                width={1.8}
              />
            ) : null}
          </g>
        );
      })}

      <Label x={CONTENT.centreX} y={rowY + 186} size={20} color={palette.textMuted}>
        {'Each step is local, and each has a compensation that is a new fact, not an undo'}
      </Label>

      <g opacity={ordering}>
        <rect
          x={CONTENT.left}
          y={432}
          width={CONTENT.right - CONTENT.left}
          height={126}
          rx={12}
          fill={palette.surfaceAlt}
          stroke={palette.accent}
          strokeWidth={1.6}
        />
        <Label x={CONTENT.centreX} y={472} size={27} weight={700} color={palette.accent}>
          {'Take the irreversible step last'}
        </Label>
        <Caption
          x={CONTENT.centreX}
          y={510}
          lines={['Every step you can still compensate is a step you have not yet bet the outcome on.']}
          size={18}
          color={palette.textMuted}
        />
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5 */

const MISMATCHES: readonly (readonly [string, string, string])[] = [
  ['In theirs, not yours', 'Money moved that you have no record of', 'Usually a timeout that in fact succeeded'],
  ['In yours, not theirs', 'You believe a charge happened and it did not', 'Usually a response recorded optimistically'],
  ['Amounts differ', 'Fees, conversion, or a one-sided partial refund', 'Usually benign, and always worth explaining'],
];

/** Scene 5 — reconciliation as the control that makes the rest trustworthy. */
function ReconciliationScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  // Scene starts at 83s absolute.
  const rule = payBeat(frame, 7, 0.4);

  const colW = 368;
  const gap = 24;
  const x0 = (WIDTH - (3 * colW + 2 * gap)) / 2;

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top - 16} size={FONT.heading} color={palette.textMuted}>
        {'Their settlement file against your ledger, every day'}
      </Label>

      {MISMATCHES.map(([kind, meaning, cause], i) => {
        const x = x0 + i * (colW + gap);
        const tone = i === 0 ? palette.warn : i === 1 ? palette.danger : palette.textMuted;
        return (
          <g key={kind}>
            <rect
              x={x}
              y={112}
              width={colW}
              height={276}
              rx={12}
              fill={palette.surface}
              stroke={tone}
              strokeWidth={1.6}
            />
            <Label x={x + colW / 2} y={158} size={23} weight={700} color={tone}>
              {kind}
            </Label>
            <Caption
              x={x + colW / 2}
              y={212}
              lines={payWrap(meaning, 30)}
              size={19}
              color={palette.text}
              lineHeight={1.45}
            />
            <Caption
              x={x + colW / 2}
              y={312}
              lines={payWrap(cause, 34)}
              size={17}
              color={palette.textMuted}
              lineHeight={1.45}
            />
          </g>
        );
      })}

      <g opacity={rule}>
        <rect
          x={x0}
          y={420}
          width={3 * colW + 2 * gap}
          height={134}
          rx={12}
          fill={palette.surfaceAlt}
          stroke={palette.accent}
          strokeWidth={1.6}
        />
        <Label x={CONTENT.centreX} y={458} size={26} weight={700} color={palette.accent}>
          {'A mismatch is never fixed by editing a record'}
        </Label>
        <Caption
          x={CONTENT.centreX}
          y={496}
          lines={[
            'It is fixed by a new, explained ledger entry, so the discrepancy and its resolution both stay visible.',
            'A reconciliation nobody reads is an unmonitored invariant.',
          ]}
          size={18}
          color={palette.textMuted}
          lineHeight={1.5}
        />
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 6 */

function PaymentsClosingScene() {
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
        lines={['When an outcome is unknown, what does', 'the system do - and how does it', 'find out the truth later?']}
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
        opacity={payBeat(frame, 0.5, 0.3, 14)}
      />
    </Stage>
  );
}

export default function DesignPayments() {
  return (
    <LessonVideo title={title} eyebrow="Capstone Designs" cues={cues}>
      <Scene from={2.4} durationInSeconds={25.6} name="stakes">
        <StakesScene />
      </Scene>

      <Scene from={28} durationInSeconds={20} name="ledger">
        <LedgerScene />
      </Scene>

      <Scene from={48} durationInSeconds={21} name="idempotency">
        <IdempotencyScene />
      </Scene>

      <Scene from={69} durationInSeconds={14} name="saga">
        <SagaScene />
      </Scene>

      <Scene from={83} durationInSeconds={14.5} name="reconciliation">
        <ReconciliationScene />
      </Scene>

      <Scene from={97.5} durationInSeconds={7.7} name="closing">
        <PaymentsClosingScene />
      </Scene>
    </LessonVideo>
  );
}
