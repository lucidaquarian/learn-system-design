import { useCurrentFrame } from 'remotion';
import {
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

export const title = 'Transactions and Isolation Levels';
export const durationInFrames = narrationDuration(cues);
export { cues };

const beat = (frame: number, at: number, rest = 0.42, duration = 16) =>
  heldEmphasis(frame, at * FPS, rest, duration);

function ReadoutBand({
  cost,
  note,
  tone,
  top = 462,
}: {
  cost: string;
  note: readonly string[];
  tone: string;
  top?: number;
}) {
  const palette = usePalette();
  return (
    <g>
      <rect
        x={CONTENT.left}
        y={top}
        width={CONTENT.right - CONTENT.left}
        height={96}
        rx={10}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      {/* 20 characters at this size before the note's column begins. */}
      <text
        x={CONTENT.left + 28}
        y={top + 58}
        fontSize={25}
        fontWeight={700}
        fill={tone}
        style={{ fontFamily: MONO_STACK }}
      >
        {cost}
      </text>
      <Caption
        x={CONTENT.right - 28}
        y={top + 38}
        lines={[...note]}
        size={18}
        anchor="end"
        color={palette.text}
        lineHeight={1.5}
      />
    </g>
  );
}

/* ------------------------------------------------------------------ scene 1 */

const ROTA_STEPS: { lane: 0 | 1; text: string; bad?: boolean }[] = [
  { lane: 0, text: 'on call = 2, ok' },
  { lane: 1, text: 'on call = 2, ok' },
  { lane: 0, text: 'Ada off; commit' },
  { lane: 1, text: 'Grace off; commit', bad: true },
];

/** The rota, as the interleaving that breaks it. */
function RotaScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const WRITE = 5.6;
  const OUTCOME = 11.6;

  const colW = 420;
  const colX = (lane: number) => CONTENT.centreX - colW - 24 + lane * (colW + 48);
  const rowY = (i: number) => 182 + i * 60;

  const onCall = seconds >= OUTCOME + 0.5 ? 0 : 2;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 22} size={FONT.heading} color={palette.textMuted}>
        {'Two requests, one invariant'}
      </Label>
      <rect
        x={CONTENT.centreX - 280}
        y={CONTENT.top + 40}
        width={560}
        height={44}
        rx={8}
        fill={palette.surface}
        stroke={onCall === 0 ? palette.danger : palette.ok}
        strokeWidth={1.8}
      />
      <text
        x={CONTENT.centreX}
        y={CONTENT.top + 69}
        textAnchor="middle"
        fontSize={19}
        fill={onCall === 0 ? palette.danger : palette.text}
        style={{ fontFamily: MONO_STACK }}
      >
        {`invariant: doctors on call >= 1   (now ${onCall})`}
      </text>

      {[0, 1].map((lane) => (
        <g key={lane}>
          <Label x={colX(lane) + colW / 2} y={162} size={19} weight={650} color={palette.text}>
            {lane === 0 ? 'Ada\u2019s request' : 'Grace\u2019s request'}
          </Label>
          <line
            x1={colX(lane) + colW / 2}
            y1={172}
            x2={colX(lane) + colW / 2}
            y2={rowY(3) + 50}
            stroke={palette.border}
            strokeWidth={1.4}
          />
        </g>
      ))}
      <text x={CONTENT.left} y={200} fontSize={15} fill={palette.textMuted}>
        time
      </text>

      {ROTA_STEPS.map((step, i) => {
        const at = i < 2 ? 0.6 + i * 1.4 : WRITE + (i - 2) * 1.6;
        const lit = beat(frame, at, 0.25, 14);
        const colour = step.bad ? palette.danger : palette.accent;
        return (
          <g key={i} opacity={lit}>
            {/* opaque first, so the lane line does not show through the tint */}
            <rect
              x={colX(step.lane) + 54}
              y={rowY(i)}
              width={colW - 108}
              height={44}
              rx={7}
              fill={palette.surface}
            />
            <rect
              x={colX(step.lane) + 54}
              y={rowY(i)}
              width={colW - 108}
              height={44}
              rx={7}
              fill={withAlpha(colour, 0.14)}
              stroke={colour}
              strokeWidth={1.8}
            />
            <text
              x={colX(step.lane) + colW / 2}
              y={rowY(i) + 29}
              textAnchor="middle"
              fontSize={19}
              fill={palette.text}
              style={{ fontFamily: MONO_STACK }}
            >
              {step.text}
            </text>
          </g>
        );
      })}

      <ReadoutBand
        cost={seconds >= OUTCOME ? 'nobody on call' : 'each check passed'}
        note={
          seconds >= OUTCOME
            ? [
                'Both transactions committed, and the invariant',
                'they were both checking is now broken.',
              ]
            : [
                'Each request read the same state and decided',
                'that its own write was the safe one.',
              ]
        }
        tone={seconds >= OUTCOME ? palette.danger : palette.ok}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2 */

const ACID = [
  { letter: 'A', name: 'Atomicity', line: 'All of the writes, or none' },
  { letter: 'C', name: 'Consistency', line: 'Your invariants, not its own' },
  { letter: 'I', name: 'Isolation', line: 'What concurrent work can see' },
  { letter: 'D', name: 'Durability', line: 'Survives a crash — of what?' },
] as const;

function AcidScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const ATOMIC = 6.5;
  const REST = 13.0;

  const cardW = 262;
  const gap = 24;
  const cardX = (i: number) => CONTENT.centreX - (4 * cardW + 3 * gap) / 2 + i * (cardW + gap);

  const litFor = (i: number) => {
    if (seconds >= REST) return i === 1 || i === 3 ? 1 : 0.42;
    if (seconds >= ATOMIC) return i === 0 ? 1 : 0.42;
    return i === 2 ? 0.95 : 0.52;
  };

  const READOUT =
    seconds >= REST
      ? {
          cost: 'crashes, and you',
          note: [
            'Durability is about surviving a crash.',
            'Consistency is the application\u2019s own invariants.',
          ],
          tone: palette.data,
        }
      : seconds >= ATOMIC
        ? {
            cost: 'aborts, not peers',
            note: [
              'Atomicity is about rollback: a transaction leaves',
              'all of its writes, or none of them.',
            ],
            tone: palette.ok,
          }
        : {
            cost: 'one of four',
            note: [
              'Only isolation says anything about what other',
              'transactions running at the same time can see.',
            ],
            tone: palette.accent,
          };

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 22} size={FONT.heading} color={palette.textMuted}>
        {'Four promises, stated precisely'}
      </Label>

      {ACID.map((card, i) => {
        const lit = litFor(i);
        const isIsolation = i === 2;
        return (
          <g key={card.letter} opacity={lit}>
            <rect
              x={cardX(i)}
              y={168}
              width={cardW}
              height={224}
              rx={12}
              fill={palette.surface}
              stroke={isIsolation ? palette.accent : palette.border}
              strokeWidth={isIsolation ? 2.4 : 1.4}
            />
            <text
              x={cardX(i) + cardW / 2}
              y={248}
              textAnchor="middle"
              fontSize={62}
              fontWeight={700}
              fill={isIsolation ? palette.accent : palette.textMuted}
              style={{ fontFamily: MONO_STACK }}
            >
              {card.letter}
            </text>
            <Label x={cardX(i) + cardW / 2} y={292} size={22} weight={650} color={palette.text}>
              {card.name}
            </Label>
            <Caption
              x={cardX(i) + cardW / 2}
              y={330}
              lines={[card.line]}
              size={16}
              color={palette.textMuted}
            />
          </g>
        );
      })}

      <Caption
        x={CONTENT.centreX}
        y={424}
        lines={['Only one of the four is about concurrency']}
        size={19}
        color={palette.accent}
      />

      <ReadoutBand {...READOUT} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3 */

type Verdict = 'no' | 'yes' | 'varies';

const MATRIX: { label: string; verdicts: [Verdict, Verdict, Verdict, Verdict] }[] = [
  { label: 'Dirty read', verdicts: ['yes', 'no', 'no', 'no'] },
  { label: 'Non-repeatable read', verdicts: ['yes', 'yes', 'no', 'no'] },
  { label: 'Phantom read', verdicts: ['yes', 'yes', 'varies', 'no'] },
  { label: 'Lost update', verdicts: ['yes', 'yes', 'varies', 'no'] },
  { label: 'Write skew', verdicts: ['yes', 'yes', 'yes', 'no'] },
];

const LEVEL_HEADS = [
  ['Read', 'uncommitted'],
  ['Read', 'committed'],
  ['Repeatable', 'read'],
  ['Serial-', 'izable'],
] as const;

function AnomaliesScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const LIST = 6.5;
  const FIRST_THREE = 13.0;
  const LAST_TWO = 19.5;
  const DEFAULT_COLUMN = 26.0;

  const phase: 'what' | 'list' | 'three' | 'two' | 'default' =
    seconds >= DEFAULT_COLUMN
      ? 'default'
      : seconds >= LAST_TWO
        ? 'two'
        : seconds >= FIRST_THREE
          ? 'three'
          : seconds >= LIST
            ? 'list'
            : 'what';

  const labelW = 290;
  const colW = 182;
  const gridX = CONTENT.left + 16;
  const colX = (c: number) => gridX + labelW + c * colW;
  const rowY = (r: number) => 226 + r * 48;

  const rowLit = (r: number) => {
    if (phase === 'three') return r < 3 ? 1 : 0.32;
    if (phase === 'two') return r >= 3 ? 1 : 0.32;
    if (phase === 'default') return 0.55;
    if (phase === 'list') return 0.9;
    return 0.5;
  };

  const colour = (v: Verdict) =>
    v === 'no' ? palette.ok : v === 'varies' ? palette.warn : palette.danger;
  const wording = (v: Verdict) =>
    v === 'no' ? 'prevented' : v === 'varies' ? 'engine' : 'possible';

  const READOUT: Record<typeof phase, { cost: string; note: string[]; tone: string }> = {
    what: {
      cost: 'what others see',
      note: [
        'Isolation governs what one transaction can observe',
        'of another that is running at the same time.',
      ],
      tone: palette.accent,
    },
    list: {
      cost: 'a list, not a dial',
      note: [
        'A level is the set of interleavings the database',
        'promises will not happen. Nothing vaguer than that.',
      ],
      tone: palette.accent,
    },
    three: {
      cost: 'reading problems',
      note: [
        'A value that was rolled back, a row that changed',
        'under you, a row set that grew under you.',
      ],
      tone: palette.data,
    },
    two: {
      cost: 'writing problems',
      note: [
        'Two increments in and one out; or two writes to',
        'different rows that break a shared invariant.',
      ],
      tone: palette.data,
    },
    default: {
      cost: 'one of five',
      note: [
        'The default almost everywhere stops dirty reads.',
        'The other four remain available to you.',
      ],
      tone: palette.danger,
    },
  };

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 22} size={FONT.heading} color={palette.textMuted}>
        {'Five anomalies, four levels'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={CONTENT.top + 60}
        lines={['A level is the list of interleavings it forbids, and nothing vaguer']}
        size={19}
        color={palette.text}
      />

      {phase === 'default' ? (
        <rect
          x={colX(1) - 8}
          y={196}
          width={colW - 16}
          height={rowY(4) - 196 + 32}
          rx={10}
          fill={withAlpha(palette.danger, 0.1)}
          stroke={palette.danger}
          strokeWidth={2.4}
          opacity={beat(frame, DEFAULT_COLUMN, 0, 14)}
        />
      ) : null}

      {LEVEL_HEADS.map((head, c) => (
        <g key={c}>
          <text
            x={colX(c) + colW / 2 - 8}
            y={162}
            textAnchor="middle"
            fontSize={16}
            fill={palette.textMuted}
          >
            {head[0]}
          </text>
          <text
            x={colX(c) + colW / 2 - 8}
            y={184}
            textAnchor="middle"
            fontSize={16}
            fill={palette.textMuted}
          >
            {head[1]}
          </text>
        </g>
      ))}

      {MATRIX.map((row, r) => (
        <g key={row.label} opacity={rowLit(r)}>
          <text x={gridX} y={rowY(r) + 6} fontSize={19} fill={palette.text}>
            {row.label}
          </text>
          {row.verdicts.map((v, c) => (
            <g key={c}>
              <rect
                x={colX(c) + 14}
                y={rowY(r) - 15}
                width={colW - 44}
                height={30}
                rx={6}
                fill={withAlpha(colour(v), 0.16)}
                stroke={colour(v)}
                strokeWidth={1.4}
              />
              <text
                x={colX(c) + 14 + (colW - 44) / 2}
                y={rowY(r) + 5}
                textAnchor="middle"
                fontSize={14}
                fontWeight={600}
                fill={colour(v)}
              >
                {wording(v)}
              </text>
            </g>
          ))}
        </g>
      ))}

      <ReadoutBand {...READOUT[phase]} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4 */

const TOOLS = [
  { title: 'Atomic update', line: 'set n = n + 1' },
  { title: 'Optimistic', line: 'where version = ?' },
  { title: 'Pessimistic', line: 'select for update' },
] as const;

function PriceScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const LIVE = 6.5;
  const TOOLING = 13.0;

  const ladderX = CONTENT.left + 40;
  const barW = 118;
  const gap = 26;
  const COSTS = [1, 2, 3, 5];
  const baseline = 332;

  const live = beat(frame, LIVE, 0, 14);
  const tooling = beat(frame, TOOLING, 0, 16);

  const READOUT =
    seconds >= TOOLING
      ? {
          cost: 'yours to handle',
          note: [
            'An atomic update, a version check, or a row lock.',
            'Chosen deliberately, or discovered in an incident.',
          ],
          tone: palette.ok,
        }
      : seconds >= LIVE
        ? {
            cost: 'still possible',
            note: [
              'Lost update and write skew are available in almost',
              'every production database running right now.',
            ],
            tone: palette.danger,
          }
        : {
            cost: 'paid in waiting',
            note: [
              'Isolation is bought by making transactions wait for',
              'each other, or by aborting one of them at commit.',
            ],
            tone: palette.warn,
          };

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 22} size={FONT.heading} color={palette.textMuted}>
        {'What the next level costs'}
      </Label>

      <line
        x1={ladderX - 16}
        y1={baseline}
        x2={ladderX + 4 * (barW + gap) - gap + 16}
        y2={baseline}
        stroke={palette.border}
        strokeWidth={1.6}
      />
      {COSTS.map((cost, i) => (
        <g key={i} opacity={seconds >= LIVE && i !== 1 ? 0.45 : 1}>
          <rect
            x={ladderX + i * (barW + gap)}
            y={baseline - cost * 32}
            width={barW}
            height={cost * 32}
            rx={6}
            fill={withAlpha(i === 1 && seconds >= LIVE ? palette.danger : palette.warn, 0.72)}
            stroke={i === 1 && seconds >= LIVE ? palette.danger : palette.warn}
            strokeWidth={1.4}
          />
          <text
            x={ladderX + i * (barW + gap) + barW / 2}
            y={baseline + 24}
            textAnchor="middle"
            fontSize={15}
            fill={palette.textMuted}
          >
            {LEVEL_HEADS[i]?.[0]}
          </text>
          <text
            x={ladderX + i * (barW + gap) + barW / 2}
            y={baseline + 42}
            textAnchor="middle"
            fontSize={15}
            fill={palette.textMuted}
          >
            {LEVEL_HEADS[i]?.[1]}
          </text>
        </g>
      ))}
      <Label x={ladderX + (4 * (barW + gap) - gap) / 2} y={148} size={19} color={palette.text}>
        {'contention and aborts'}
      </Label>

      {/* the two mechanisms, held from the first frame */}
      <g opacity={0.22 + 0.78 * (1 - live)}>
        <rect
          x={CONTENT.right - 360}
          y={168}
          width={340}
          height={92}
          rx={10}
          fill={palette.surface}
          stroke={palette.border}
          strokeWidth={1.4}
        />
        <Label x={CONTENT.right - 190} y={200} size={19} weight={650} color={palette.warn}>
          {'Make them wait'}
        </Label>
        <Caption
          x={CONTENT.right - 190}
          y={232}
          lines={['Locks. Lock waits, and deadlocks.']}
          size={16}
          color={palette.textMuted}
        />
        <rect
          x={CONTENT.right - 360}
          y={278}
          width={340}
          height={92}
          rx={10}
          fill={palette.surface}
          stroke={palette.border}
          strokeWidth={1.4}
        />
        <Label x={CONTENT.right - 190} y={310} size={19} weight={650} color={palette.danger}>
          {'Abort one of them'}
        </Label>
        <Caption
          x={CONTENT.right - 190}
          y={342}
          lines={['Your code has to retry it.']}
          size={16}
          color={palette.textMuted}
        />
      </g>

      {/* Opaque chips over the dimmed mechanisms, so the two readings of this
          region never overlap. */}
      {seconds >= LIVE && seconds < TOOLING
        ? [
            { y: 172, name: 'Lost update' },
            { y: 282, name: 'Write skew' },
          ].map((chip) => (
            <g key={chip.name} opacity={live}>
              <rect
                x={CONTENT.right - 360}
                y={chip.y}
                width={340}
                height={84}
                rx={10}
                fill={palette.bg}
                stroke={palette.danger}
                strokeWidth={2}
              />
              <Label
                x={CONTENT.right - 190}
                y={chip.y + 36}
                size={22}
                weight={700}
                color={palette.danger}
              >
                {chip.name}
              </Label>
              <Caption
                x={CONTENT.right - 190}
                y={chip.y + 62}
                lines={['still possible at read committed']}
                size={15}
                color={palette.textMuted}
              />
            </g>
          ))
        : null}

      {/* outlined from the start, filled on the last beat */}
      {TOOLS.map((tool, i) => {
        const w = 356;
        const x = CONTENT.centreX - (3 * w + 2 * 20) / 2 + i * (w + 20);
        return (
          <g key={tool.title}>
            <rect
              x={x}
              y={386}
              width={w}
              height={62}
              rx={9}
              fill={tooling > 0.05 ? palette.surface : 'none'}
              stroke={tooling > 0.5 ? palette.ok : palette.border}
              strokeWidth={1.6}
              strokeDasharray={tooling > 0.9 ? undefined : '8 7'}
            />
            <g opacity={tooling}>
              <text x={x + 18} y={412} fontSize={18} fontWeight={650} fill={palette.text}>
                {tool.title}
              </text>
              <text
                x={x + 18}
                y={436}
                fontSize={16}
                fill={palette.ok}
                style={{ fontFamily: MONO_STACK }}
              >
                {tool.line}
              </text>
            </g>
          </g>
        );
      })}

      <ReadoutBand {...READOUT} top={462} />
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
        {'The question'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={314}
        lines={[
          'Which invariant am I relying on, and which',
          'anomaly could break it where I actually run?',
        ]}
        size={34}
        color={palette.text}
        lineHeight={1.45}
      />
      <rect
        x={CONTENT.centreX - 38}
        y={436}
        width={76}
        height={3}
        rx={2}
        fill={palette.accent}
        opacity={beat(frame, 0.5, 0.3, 14)}
      />
    </Stage>
  );
}

export default function TransactionsAndIsolation() {
  return (
    <LessonVideo title={title} eyebrow="Storage Fundamentals" cues={cues}>
      <Scene from={2.4} durationInSeconds={18.1} name="the-rota">
        <RotaScene />
      </Scene>

      <Scene from={20.5} durationInSeconds={19.5} name="acid">
        <AcidScene />
      </Scene>

      <Scene from={40} durationInSeconds={32.5} name="anomalies">
        <AnomaliesScene />
      </Scene>

      <Scene from={72.5} durationInSeconds={19.5} name="price">
        <PriceScene />
      </Scene>

      <Scene from={92} durationInSeconds={7.2} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
