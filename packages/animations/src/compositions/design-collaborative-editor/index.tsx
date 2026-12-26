import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  FONT,
  Label,
  MONO_STACK,
  Stage,
  heldEmphasis,
  usePalette,
  withAlpha,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CONTENT, FPS, HEIGHT, WIDTH } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Design a Collaborative Editor';
export const durationInFrames = narrationDuration(cues);
export { cues };

/** Scene-local emphasis: `atSeconds` is measured from the scene's own start. */
const docBeat = (frame: number, atSeconds: number, rest = 0.45, duration = 16) =>
  heldEmphasis(frame, atSeconds * FPS, rest, duration);

const CELL = 52;

/** A row of character cells, centred on cx. `mark` tints one cell. */
function CharRow({
  chars,
  cx,
  y,
  colour,
  mark,
  ids,
  struck,
}: {
  chars: readonly string[];
  cx: number;
  y: number;
  colour: string;
  mark?: number;
  ids?: readonly string[];
  struck?: number;
}) {
  const width = chars.length * CELL;
  const x0 = cx - width / 2;
  return (
    <g>
      {chars.map((ch, i) => (
        <g key={`${ch}-${i}`}>
          <rect
            x={x0 + i * CELL}
            y={y}
            width={CELL - 4}
            height={CELL}
            rx={6}
            fill={i === mark ? withAlpha(colour, 0.34) : withAlpha(colour, 0.12)}
            stroke={colour}
            strokeWidth={i === mark ? 2.2 : 1.4}
            opacity={i === struck ? 0.35 : 1}
          />
          <text
            x={x0 + i * CELL + (CELL - 4) / 2}
            y={y + CELL / 2 + 7}
            textAnchor="middle"
            fontSize={21}
            fontWeight={700}
            fill={colour}
            opacity={i === struck ? 0.4 : 1}
            style={{ fontFamily: MONO_STACK }}
          >
            {ch}
          </text>
          {i === struck ? (
            <line
              x1={x0 + i * CELL + 8}
              y1={y + CELL / 2}
              x2={x0 + i * CELL + CELL - 12}
              y2={y + CELL / 2}
              stroke={colour}
              strokeWidth={2}
            />
          ) : null}
          {ids ? (
            <text
              x={x0 + i * CELL + (CELL - 4) / 2}
              y={y + CELL + 20}
              textAnchor="middle"
              fontSize={13}
              fill={colour}
              opacity={0.85}
              style={{ fontFamily: MONO_STACK }}
            >
              {ids[i] ?? ''}
            </text>
          ) : null}
        </g>
      ))}
    </g>
  );
}

/* ------------------------------------------------------------------ scene 1 */

/** The two concurrent edits, and the two documents they can produce. */
function DivergeScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const ops = docBeat(frame, 5.6, 0.4, 16);
  const results = docBeat(frame, 11.1, 0.35, 16);

  const sides = [
    {
      name: 'Ana',
      tone: palette.client,
      op: 'insert("X", 1)',
      intent: ['A', 'X', 'B', 'C'],
      mark: 1,
      after: ['A', 'B', 'C'],
    },
    {
      name: 'Ben',
      tone: palette.compute,
      op: 'delete(1)',
      intent: ['A', 'C'],
      mark: undefined,
      after: ['A', 'X', 'C'],
    },
  ] as const;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={82} size={FONT.heading} color={palette.textMuted}>
        {'Two people, one paragraph, the same instant'}
      </Label>

      <CharRow chars={['A', 'B', 'C']} cx={CONTENT.centreX} y={110} colour={palette.data} mark={1} />
      <Label x={CONTENT.centreX} y={196} size={16} color={palette.textMuted}>
        {'the document both of them can see'}
      </Label>

      {sides.map((side, i) => {
        const cx = i === 0 ? 400 : 880;
        return (
          <g key={side.name}>
            <Label x={cx} y={250} size={22} weight={700} color={side.tone} opacity={ops}>
              {side.name}
            </Label>
            <text
              x={cx}
              y={288}
              textAnchor="middle"
              fontSize={20}
              fill={side.tone}
              opacity={ops}
              style={{ fontFamily: MONO_STACK }}
            >
              {side.op}
            </text>
            <g opacity={ops}>
              <Label x={cx} y={326} size={15} color={palette.textMuted}>
                {'intending'}
              </Label>
              <CharRow chars={side.intent} cx={cx} y={340} colour={side.tone} mark={side.mark} />
            </g>

            <g opacity={results}>
              <Label x={cx} y={436} size={15} color={palette.textMuted}>
                {"after applying the other person's edit as sent"}
              </Label>
              <CharRow chars={side.after} cx={cx} y={450} colour={palette.warn} />
            </g>
          </g>
        );
      })}

      <Label x={CONTENT.centreX} y={398} size={28} weight={700} color={palette.warn} opacity={results}>
        {'\u2260'}
      </Label>
      <Label x={CONTENT.centreX} y={548} size={22} weight={650} color={palette.accent} opacity={results}>
        {'Same two edits, two documents - and nothing in the system knows'}
      </Label>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2 */

/** Why picking a winner is a resolution for a value and a loss for a document. */
function WinnerScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const requirement = docBeat(frame, 6, 0.4, 16);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={84} size={FONT.heading} color={palette.textMuted}>
        {'Last-write-wins resolves a value. A document is not a value.'}
      </Label>

      <g>
        <rect
          x={CONTENT.left}
          y={132}
          width={560}
          height={240}
          rx={12}
          fill={palette.surface}
          stroke={palette.data}
          strokeWidth={1.6}
        />
        <Label x={344} y={168} size={21} weight={700} color={palette.data}>
          {'One key, two values'}
        </Label>
        <Label x={344} y={212} size={18} color={palette.textMuted} mono>
          {'cart = {apple, pear}'}
        </Label>
        <Label x={344} y={246} size={18} color={palette.textMuted} mono>
          {'cart = {apple, plum}'}
        </Label>
        <Caption
          x={344}
          y={296}
          lines={['Either value is a complete, valid answer.', 'Picking one is lossy and coherent.']}
          size={17}
          color={palette.textMuted}
          lineHeight={1.5}
        />
      </g>

      <g>
        <rect
          x={656}
          y={132}
          width={560}
          height={240}
          rx={12}
          fill={palette.surface}
          stroke={palette.warn}
          strokeWidth={1.6}
        />
        <Label x={936} y={168} size={21} weight={700} color={palette.warn}>
          {'One sequence, two operations'}
        </Label>
        <Label x={936} y={212} size={18} color={palette.textMuted} mono>
          {'insert("X", 1) @ v7'}
        </Label>
        <Label x={936} y={246} size={18} color={palette.textMuted} mono>
          {'delete(1)      @ v7'}
        </Label>
        <Caption
          x={936}
          y={296}
          lines={['"Position 1" is a fact about a version', 'the other person is changing.']}
          size={17}
          color={palette.textMuted}
          lineHeight={1.5}
        />
      </g>

      <g opacity={requirement}>
        <line x1={CONTENT.left} y1={416} x2={CONTENT.right} y2={416} stroke={palette.border} strokeWidth={1.4} />
        <Label x={CONTENT.centreX} y={462} size={25} weight={700} color={palette.accent}>
          {'Intention preservation'}
        </Label>
        <Caption
          x={CONTENT.centreX}
          y={504}
          lines={[
            'Every edit survives, and the result is one a human would recognise',
            'as both edits having happened. Discarding one is watching somebody',
            'type and then deleting it in front of them.',
          ]}
          size={18}
          color={palette.textMuted}
          lineHeight={1.5}
        />
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3 */

/** Operational transformation: the operation is rewritten on arrival. */
function TransformScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const transform = docBeat(frame, 6, 0.35, 16);
  const trade = docBeat(frame, 12, 0.4, 16);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={84} size={FONT.heading} color={palette.textMuted}>
        {'Operational transformation: keep the edit, fix its coordinates'}
      </Label>

      <rect
        x={CONTENT.centreX - 160}
        y={162}
        width={320}
        height={92}
        rx={11}
        fill={withAlpha(palette.route, 0.16)}
        stroke={palette.route}
        strokeWidth={1.9}
      />
      <Label x={CONTENT.centreX} y={196} size={19} weight={700} color={palette.route}>
        {'sequencer'}
      </Label>
      <Label x={CONTENT.centreX} y={224} size={14} color={palette.textMuted}>
        {'one order per document'}
      </Label>

      <Label x={180} y={184} size={20} weight={700} color={palette.client}>
        {'Ana'}
      </Label>
      <Label x={180} y={212} size={16} color={palette.client} mono>
        {'insert("X", 1)'}
      </Label>
      <Label x={180} y={238} size={14} color={palette.textMuted}>
        {'against version 7'}
      </Label>
      <Arrow from={{ x: 288, y: 208 }} to={{ x: CONTENT.centreX - 176, y: 208 }} color={palette.client} width={2} />

      <Label x={1100} y={184} size={20} weight={700} color={palette.compute}>
        {'Ben'}
      </Label>
      <Label x={1100} y={212} size={16} color={palette.compute} mono>
        {'delete(1)'}
      </Label>
      <Label x={1100} y={238} size={14} color={palette.textMuted}>
        {'against version 7'}
      </Label>
      <Arrow from={{ x: 1012, y: 208 }} to={{ x: CONTENT.centreX + 176, y: 208 }} color={palette.compute} width={2} />

      <g opacity={transform}>
        <rect
          x={360}
          y={298}
          width={560}
          height={110}
          rx={12}
          fill={withAlpha(palette.accent, 0.1)}
          stroke={palette.accent}
          strokeWidth={1.8}
        />
        <Label x={640} y={330} size={17} color={palette.textMuted}>
          {"Ben's operation, rewritten against Ana's"}
        </Label>
        <text
          x={640}
          y={374}
          textAnchor="middle"
          fontSize={24}
          fontWeight={700}
          fill={palette.accent}
          style={{ fontFamily: MONO_STACK }}
        >
          {'delete(1)  \u2192  delete(2)'}
        </text>
      </g>

      <Label x={CONTENT.centreX} y={444} size={18} color={palette.textMuted} opacity={trade}>
        {'and the transformed form is what everyone receives'}
      </Label>

      {[
        {
          title: 'What it buys',
          tone: palette.ok,
          lines: ['A few dozen bytes per keystroke.', 'The document is the only large', 'thing in the system.'],
        },
        {
          title: 'What it costs',
          tone: palette.warn,
          lines: ['Correctness lives in the transform', 'functions, which are hard - so every', 'op is routed through one server.'],
        },
      ].map((card, i) => (
        <g key={card.title} opacity={trade}>
          <rect
            x={CONTENT.left + i * 592}
            y={478}
            width={560}
            height={112}
            rx={12}
            fill={palette.surface}
            stroke={card.tone}
            strokeWidth={1.5}
          />
          <Label x={CONTENT.left + i * 592 + 280} y={508} size={19} weight={700} color={card.tone}>
            {card.title}
          </Label>
          <Caption
            x={CONTENT.left + i * 592 + 280}
            y={534}
            lines={card.lines}
            size={16}
            color={palette.textMuted}
            lineHeight={1.45}
          />
        </g>
      ))}
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4 */

/** CRDTs: identity per character, so operations commute. */
function IdentityScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const insert = docBeat(frame, 6, 0.35, 16);
  const cost = docBeat(frame, 11, 0.4, 16);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={84} size={FONT.heading} color={palette.textMuted}>
        {'Give every character an identity that never moves'}
      </Label>

      <CharRow
        chars={['A', 'B', 'C']}
        cx={CONTENT.centreX}
        y={142}
        colour={palette.data}
        ids={['4a1', '4a5', '4a9']}
        struck={2}
      />
      <Label x={CONTENT.centreX} y={248} size={16} color={palette.textMuted}>
        {'ids are immutable; a delete marks one, it cannot reclaim it'}
      </Label>

      <g opacity={insert}>
        <rect
          x={400}
          y={290}
          width={480}
          height={104}
          rx={12}
          fill={withAlpha(palette.accent, 0.1)}
          stroke={palette.accent}
          strokeWidth={1.8}
        />
        <text
          x={640}
          y={330}
          textAnchor="middle"
          fontSize={21}
          fontWeight={700}
          fill={palette.accent}
          style={{ fontFamily: MONO_STACK }}
        >
          {'insert("X", between 4a1 and 4a5)'}
        </text>
        <Label x={640} y={366} size={16} color={palette.textMuted}>
          {'true whatever else happened, so the operations commute'}
        </Label>
      </g>

      {[
        {
          title: 'Convergence by construction',
          tone: palette.ok,
          lines: ['Any order, applied twice, same', 'document. No transform to get', 'wrong, and no central server.'],
        },
        {
          title: 'Paid for in metadata',
          tone: palette.warn,
          lines: ['An id per character, tombstones', 'that cannot be reclaimed, and', 'merges that interleave two words.'],
        },
      ].map((card, i) => (
        <g key={card.title} opacity={cost}>
          <rect
            x={CONTENT.left + i * 592}
            y={430}
            width={560}
            height={130}
            rx={12}
            fill={palette.surface}
            stroke={card.tone}
            strokeWidth={1.5}
          />
          <Label x={CONTENT.left + i * 592 + 280} y={462} size={19} weight={700} color={card.tone}>
            {card.title}
          </Label>
          <Caption
            x={CONTENT.left + i * 592 + 280}
            y={494}
            lines={card.lines}
            size={16}
            color={palette.textMuted}
            lineHeight={1.5}
          />
        </g>
      ))}
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5 */

const DOC_ROWS: readonly { property: string; document: string; presence: string }[] = [
  { property: 'Durability', document: 'every edit, forever', presence: 'none; valid for seconds' },
  { property: 'Delivery', document: 'exactly the whole sequence', presence: 'latest wins, drop the rest' },
  { property: 'Rate', document: '6-10 ops/s per editor', presence: '30-60 updates/s per cursor' },
  { property: 'On reconnect', document: 'reconcile every missed edit', presence: 'discard and resubscribe' },
  { property: 'Conflict', document: 'intention preservation', presence: 'last-write-wins per user' },
];

/** Presence inverts every requirement the document has. */
function PresenceScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const warning = docBeat(frame, 6, 0.4, 16);
  const fix = docBeat(frame, 11, 0.4, 16);

  const tableX = 120;
  const colA = 280;
  const colB = 400;
  const rowH = 46;
  const headY = 148;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={84} size={FONT.heading} color={palette.textMuted}>
        {'Cursors look like the document and need the opposite of it'}
      </Label>

      <Label x={tableX + 8} y={headY} size={17} anchor="start" weight={700} color={palette.textMuted}>
        {'Property'}
      </Label>
      <Label x={tableX + colA + 8} y={headY} size={17} anchor="start" weight={700} color={palette.data}>
        {'Document'}
      </Label>
      <Label x={tableX + colA + colB + 8} y={headY} size={17} anchor="start" weight={700} color={palette.edge}>
        {'Presence'}
      </Label>

      {DOC_ROWS.map((row, i) => {
        const y = headY + 24 + i * rowH;
        return (
          <g key={row.property}>
            <rect
              x={tableX}
              y={y}
              width={1040}
              height={rowH - 6}
              rx={6}
              fill={i % 2 === 0 ? withAlpha(palette.border, 0.5) : 'none'}
            />
            <Label x={tableX + 8} y={y + 20} size={16} anchor="start" color={palette.text}>
              {row.property}
            </Label>
            <Label x={tableX + colA + 8} y={y + 20} size={16} anchor="start" color={palette.data}>
              {row.document}
            </Label>
            <Label x={tableX + colA + colB + 8} y={y + 20} size={16} anchor="start" color={palette.edge}>
              {row.presence}
            </Label>
          </g>
        );
      })}

      <g opacity={warning}>
        <rect
          x={CONTENT.left}
          y={420}
          width={560}
          height={128}
          rx={12}
          fill={palette.surface}
          stroke={palette.warn}
          strokeWidth={1.5}
        />
        <Label x={344} y={452} size={19} weight={700} color={palette.warn}>
          {'On one channel'}
        </Label>
        <Caption
          x={344}
          y={484}
          lines={['A high-rate lossy signal queued', 'behind a low-rate lossless one, so', 'mouse movement delays typing.']}
          size={16}
          color={palette.textMuted}
          lineHeight={1.5}
        />
      </g>

      <g opacity={fix}>
        <rect
          x={656}
          y={420}
          width={560}
          height={128}
          rx={12}
          fill={palette.surface}
          stroke={palette.ok}
          strokeWidth={1.5}
        />
        <Label x={936} y={452} size={19} weight={700} color={palette.ok}>
          {'On two'}
        </Label>
        <Caption
          x={936}
          y={484}
          lines={['Send the cursor with the version it', 'was measured against, and re-anchor', 'it on arrival. Drop whatever is late.']}
          size={16}
          color={palette.textMuted}
          lineHeight={1.5}
        />
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 6 */

const DOC_STEPS: readonly string[] = [
  '1. The client sends the version it last saw - its vector, not a timestamp.',
  '2. The server computes what each side missed.',
  '3. Missing operations are applied; queued ones are transformed or merged.',
  '4. Both sides converge, and the result is shown.',
];

/** Reconnecting after a week is a merge of two diverged replicas. */
function OfflineScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const steps = docBeat(frame, 3, 0.4, 16);
  const limits = docBeat(frame, 7, 0.4, 16);

  const splitX = 300;
  const joinX = 760;
  const midY = 212;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={84} size={FONT.heading} color={palette.textMuted}>
        {'An offline editor is a replica that has diverged'}
      </Label>

      <line x1={CONTENT.left} y1={midY} x2={splitX} y2={midY} stroke={palette.textMuted} strokeWidth={2.4} />
      <path
        d={`M ${splitX} ${midY} C ${splitX + 70} ${midY} ${splitX + 70} ${midY - 60} ${splitX + 140} ${midY - 60} L ${joinX - 140} ${midY - 60} C ${joinX - 70} ${midY - 60} ${joinX - 70} ${midY} ${joinX} ${midY}`}
        fill="none"
        stroke={palette.client}
        strokeWidth={2.4}
      />
      <path
        d={`M ${splitX} ${midY} C ${splitX + 70} ${midY} ${splitX + 70} ${midY + 60} ${splitX + 140} ${midY + 60} L ${joinX - 140} ${midY + 60} C ${joinX - 70} ${midY + 60} ${joinX - 70} ${midY} ${joinX} ${midY}`}
        fill="none"
        stroke={palette.compute}
        strokeWidth={2.4}
      />
      <line x1={joinX} y1={midY} x2={1060} y2={midY} stroke={palette.accent} strokeWidth={2.4} />

      {Array.from({ length: 11 }, (_, i) => {
        const x = splitX + 150 + i * 42;
        return (
          <g key={i}>
            <circle cx={x} cy={midY - 60} r={4.5} fill={palette.client} opacity={0.9} />
            <circle cx={x} cy={midY + 60} r={4.5} fill={palette.compute} opacity={0.9} />
          </g>
        );
      })}

      <circle cx={splitX} cy={midY} r={7} fill={palette.textMuted} />
      <Label x={splitX} y={midY + 104} size={15} color={palette.textMuted}>
        {'goes offline'}
      </Label>
      <circle cx={joinX} cy={midY} r={7} fill={palette.accent} />
      <Label x={joinX} y={midY + 104} size={15} color={palette.accent}>
        {'reconnects'}
      </Label>
      <Label x={(splitX + joinX) / 2} y={midY - 72} size={16} color={palette.client}>
        {'the laptop: 180,000 queued operations'}
      </Label>
      <Label x={(splitX + joinX) / 2} y={midY + 92} size={16} color={palette.compute}>
        {'everyone else: a week of edits'}
      </Label>
      <Label x={1090} y={midY} size={16} anchor="start" color={palette.accent}>
        {'merged'}
      </Label>

      <g opacity={steps}>
        <line x1={CONTENT.left} y1={340} x2={CONTENT.right} y2={340} stroke={palette.border} strokeWidth={1.4} />
        {DOC_STEPS.map((step, i) => (
          <Label key={step} x={CONTENT.left} y={376 + i * 30} size={17} anchor="start" color={palette.textMuted}>
            {step}
          </Label>
        ))}
      </g>

      <g opacity={limits}>
        <rect
          x={CONTENT.left}
          y={498}
          width={CONTENT.right - CONTENT.left}
          height={86}
          rx={12}
          fill={palette.surface}
          stroke={palette.warn}
          strokeWidth={1.5}
        />
        <Caption
          x={CONTENT.centreX}
          y={530}
          lines={[
            'Intent cannot be merged: two people who rewrote the same paragraph both get their version,',
            'correctly, and the result is nonsense. Surface it rather than converging quietly.',
          ]}
          size={17}
          color={palette.textMuted}
          lineHeight={1.5}
        />
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 7 */

function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const cards = [
    {
      title: 'Which edits are concurrent?',
      lines: ['If the answer involves a timestamp,', 'the design has not started yet.'],
      tone: palette.warn,
    },
    {
      title: 'What happens after a month offline?',
      lines: ['That path tests bounded queues, live', 'tombstones and intact structure at once.'],
      tone: palette.ok,
    },
  ] as const;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={136} size={FONT.heading} color={palette.accent}>
        {'The two questions to ask'}
      </Label>

      {cards.map((card, i) => {
        const w = 560;
        const x = CONTENT.left + i * (w + 32);
        return (
          <g key={card.title} opacity={docBeat(frame, 0.8 + i * 0.4, 0.3, 14)}>
            <rect
              x={x}
              y={198}
              width={w}
              height={214}
              rx={14}
              fill={palette.surface}
              stroke={card.tone}
              strokeWidth={1.6}
            />
            <Caption x={x + w / 2} y={252} lines={[card.title]} size={25} color={palette.text} lineHeight={1.35} />
            <line x1={x + 48} y1={300} x2={x + w - 48} y2={300} stroke={palette.border} strokeWidth={1.2} />
            <Caption
              x={x + w / 2}
              y={336}
              lines={[...card.lines]}
              size={18}
              color={palette.textMuted}
              lineHeight={1.55}
            />
          </g>
        );
      })}

      <Label x={CONTENT.centreX} y={498} size={19} color={palette.textMuted}>
        {'Transform the operation, or give the character an identity - both, honestly'}
      </Label>
    </Stage>
  );
}

export default function DesignCollaborativeEditor() {
  return (
    <LessonVideo title={title} eyebrow="More Capstone Designs" cues={cues}>
      <Scene from={2.4} durationInSeconds={17.6} name="diverge">
        <DivergeScene />
      </Scene>

      <Scene from={20} durationInSeconds={14} name="winner">
        <WinnerScene />
      </Scene>

      <Scene from={34} durationInSeconds={18} name="transform">
        <TransformScene />
      </Scene>

      <Scene from={52} durationInSeconds={16} name="identity">
        <IdentityScene />
      </Scene>

      <Scene from={68} durationInSeconds={16} name="presence">
        <PresenceScene />
      </Scene>

      <Scene from={84} durationInSeconds={12} name="offline">
        <OfflineScene />
      </Scene>

      <Scene from={96} durationInSeconds={8.2} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
