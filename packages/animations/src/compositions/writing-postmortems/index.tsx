import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  Client,
  FONT,
  Label,
  MONO_STACK,
  Stage,
  easeInOut,
  heldEmphasis,
  progress,
  usePalette,
  withAlpha,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CONTENT, FPS, HEIGHT, WIDTH } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Writing Blameless Postmortems';
export const durationInFrames = narrationDuration(cues);
export { cues };

const pmBeat = (frame: number, at: number, rest = 0.45, duration = 16) =>
  heldEmphasis(frame, at * FPS, rest, duration);

const pmActive = (seconds: number, beats: readonly number[]): number =>
  beats.reduce<number>((best, at, i) => (seconds >= at ? i : best), 0);

interface PmBandCopy {
  readout: string;
  note: readonly string[];
}

function PmBand({
  readout,
  note,
  tone,
  top = 492,
  height = 86,
}: {
  readout: string;
  note: readonly string[];
  tone: string;
  top?: number;
  height?: number;
}) {
  const palette = usePalette();
  return (
    <g>
      <rect
        x={CONTENT.left}
        y={top}
        width={CONTENT.right - CONTENT.left}
        height={height}
        rx={10}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      {/* 22 characters at this size is the ceiling before the note's column. */}
      <text
        x={CONTENT.left + 24}
        y={top + height / 2 + 8}
        fontSize={23}
        fontWeight={700}
        fill={tone}
        style={{ fontFamily: MONO_STACK }}
      >
        {readout}
      </text>
      <Caption
        x={CONTENT.right - 24}
        y={top + 32}
        lines={[...note]}
        size={17}
        anchor="end"
        color={palette.text}
        lineHeight={1.5}
      />
    </g>
  );
}

function PmMark({ x, y, ok, color }: { x: number; y: number; ok: boolean; color: string }) {
  return ok ? (
    <polyline
      points={`${x - 6},${y} ${x - 1},${y + 6} ${x + 7},${y - 7}`}
      fill="none"
      stroke={color}
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ) : (
    <g stroke={color} strokeWidth={2.4} strokeLinecap="round">
      <line x1={x - 6} y1={y - 6} x2={x + 6} y2={y + 6} />
      <line x1={x + 6} y1={y - 6} x2={x - 6} y2={y + 6} />
    </g>
  );
}

/* ------------------------------------------------------------------ scene 1
 * Three accounts of the same incident, all three on screen from frame 0, with
 * a focus ring that walks as the narration reaches each.
 */
const ACCOUNT_BEATS = [0, 6, 12] as const;

function AccountsScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const ringed = pmActive(seconds, ACCOUNT_BEATS);

  const accounts = [
    {
      key: 'blaming',
      name: 'Names a person',
      tone: palette.danger,
      quote: [
        '\u201CThe engineer raised the',
        'limit without checking the',
        'size of the fleet.\u201D',
      ],
      produces: [
        'Accurate once. The people closest',
        'to the facts now have an interest',
        'in a tidier account.',
      ],
      chip: 'the last honest one',
    },
    {
      key: 'vague',
      name: 'Names nothing',
      tone: palette.warn,
      quote: ['\u201CErrors occurred in the', 'payment path during the', 'affected window.\u201D'],
      produces: [
        'Accuses nobody, so it feels safe.',
        'Costs three hours and contains',
        'nothing anyone can act on.',
      ],
      chip: 'three hours, no change',
    },
    {
      key: 'systemic',
      name: 'Names the system',
      tone: palette.ok,
      quote: [
        '\u201CA free-text field with no',
        'stated maximum, applied to',
        '600 hosts in 30 seconds.\u201D',
      ],
      produces: [
        'Exact about facts, blameless',
        'about people. Every correction',
        'lands on something changeable.',
      ],
      chip: 'somebody can fix this',
    },
  ] as const;

  const copy: PmBandCopy =
    ringed === 2
      ? {
          readout: 'both at once',
          note: [
            'Exact about facts - values, times, decisions - and',
            'blameless about people, which are not in tension.',
          ],
        }
      : {
          readout: 'two failures',
          note: [
            'One ends the supply of accurate accounts. The other',
            'produces a document that costs three hours and teaches nothing.',
          ],
        };

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'Three accounts of one incident'}
      </Label>

      {accounts.map((account, i) => {
        const x = 64 + i * 387;
        return (
          <g key={account.key}>
            <rect
              x={x}
              y={136}
              width={361}
              height={330}
              rx={12}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            <rect
              x={x - 5}
              y={131}
              width={371}
              height={340}
              rx={15}
              fill="none"
              stroke={palette.accent}
              strokeWidth={2.2}
              opacity={ringed === i ? 0.9 : 0}
            />
            {/* 20 characters at 22px is the ceiling inside this card. */}
            <Label x={x + 180} y={176} size={22} weight={650} color={account.tone}>
              {account.name}
            </Label>
            <rect
              x={x + 22}
              y={196}
              width={317}
              height={102}
              rx={8}
              fill={withAlpha(palette.bg, 0.7)}
              stroke={withAlpha(account.tone, 0.45)}
              strokeWidth={1.3}
            />
            {/* 27 characters at 16px is the ceiling inside the quote box. */}
            <Caption
              x={x + 180}
              y={222}
              lines={[...account.quote]}
              size={16}
              color={palette.text}
              lineHeight={1.6}
            />
            <Caption
              x={x + 180}
              y={330}
              lines={[...account.produces]}
              size={15}
              color={palette.textMuted}
              lineHeight={1.55}
            />
            <rect
              x={x + 60}
              y={404}
              width={241}
              height={42}
              rx={8}
              fill={withAlpha(account.tone, 0.14)}
              stroke={withAlpha(account.tone, 0.6)}
              strokeWidth={1.3}
            />
            <Label x={x + 180} y={426} size={15} weight={650} color={account.tone}>
              {account.chip}
            </Label>
          </g>
        );
      })}

      <PmBand readout={copy.readout} note={copy.note} tone={palette.accent} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2
 * The five sections, all five drawn at frame 0, with the ring walking the
 * first four as the narration names them.
 */
const SECTIONS = [
  {
    key: 'impact',
    name: 'Impact',
    rule: 'In the units the reader already has',
    example: '2,400 payments failed, 11 minutes',
  },
  {
    key: 'timeline',
    name: 'Timeline',
    rule: 'Starts where the graphs start, not the page',
    example: 'began 10:04, paged 10:11',
  },
  {
    key: 'cause',
    name: 'Root cause',
    rule: 'A chain, not a component and not a person',
    example: 'limit -> memory -> supervisor',
  },
  {
    key: 'factors',
    name: 'Contributing factors',
    rule: 'Standing conditions, where most of the work is',
    example: 'no schema, console on the fleet',
  },
  {
    key: 'actions',
    name: 'Actions',
    rule: 'Owner, date, definition of done, a backlog',
    example: 'five, ranked, each one closable',
  },
] as const;

const SECTION_BEATS = [0, 5, 10, 15] as const;

const SECTION_COPY: readonly PmBandCopy[] = [
  {
    readout: 'who reads on',
    note: [
      'Impact decides who reads the rest, and it is the only',
      'section most people will read at all.',
    ],
  },
  {
    readout: 'time to detect',
    note: [
      'The gap between where the graphs start and where the page',
      'fired is often the largest improvable number here.',
    ],
  },
  {
    readout: 'follow the chain',
    note: [
      'Somebody who was not there should be able to read the cause',
      'end to end without stopping to ask a question.',
    ],
  },
  {
    readout: 'most of the work',
    note: [
      'The trigger is usually a one-off. The conditions that let it',
      'travel are standing, and they are what you can change.',
    ],
  },
];

function SectionsScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const ringed = pmActive(seconds, SECTION_BEATS);
  const copy = SECTION_COPY[ringed] as PmBandCopy;

  const rowH = 62;
  const gap = 8;
  const top = 128;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'Five sections, and what each one owes the reader'}
      </Label>

      {SECTIONS.map((row, i) => {
        const y = top + i * (rowH + gap);
        return (
          <g key={row.key}>
            <rect
              x={64}
              y={y}
              width={CONTENT.right - CONTENT.left}
              height={rowH}
              rx={8}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.3}
            />
            <rect
              x={60}
              y={y - 4}
              width={CONTENT.right - CONTENT.left + 8}
              height={rowH + 8}
              rx={11}
              fill="none"
              stroke={palette.accent}
              strokeWidth={2.2}
              opacity={ringed === i ? 0.9 : 0}
            />
            <text
              x={90}
              y={y + 39}
              fontSize={19}
              fontWeight={700}
              fill={palette.accent}
              style={{ fontFamily: MONO_STACK }}
            >
              {i + 1}
            </text>
            {/* 21 characters at 20px is the ceiling before the rule column. */}
            <text x={116} y={y + 38} fontSize={20} fontWeight={600} fill={palette.text}>
              {row.name}
            </text>
            {/* 46 characters at 17px is the ceiling before the example. */}
            <text x={370} y={y + 38} fontSize={17} fill={palette.textMuted}>
              {row.rule}
            </text>
            <text
              x={1192}
              y={y + 38}
              textAnchor="end"
              fontSize={15}
              fill={palette.textMuted}
              style={{ fontFamily: MONO_STACK }}
            >
              {row.example}
            </text>
          </g>
        );
      })}

      <PmBand readout={copy.readout} note={copy.note} tone={palette.accent} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3
 * One sentence, converted. All three panels are drawn at frame 0 so the shape
 * of the conversion is visible before the narration reaches it.
 */
const CONVERT_BEATS = [0, 7, 14] as const;

const CONVERT_COPY: readonly PmBandCopy[] = [
  {
    readout: 'did not happen',
    note: [
      'A counterfactual describes an alternative history, and so',
      'describes nothing that anybody can go and look at.',
    ],
  },
  {
    readout: 'no evidence',
    note: [
      '\u201CWould have been caught\u201D is a guess in the clothes of a',
      'finding. The alternative never ran, so nothing tested it.',
    ],
  },
  {
    readout: 'this week',
    note: [
      'The converted form is both a more accurate account and a',
      'change somebody can make before the next incident.',
    ],
  },
];

function ConversionScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const copy = CONVERT_COPY[pmActive(seconds, CONVERT_BEATS)] as PmBandCopy;
  const noEvidence = progress(frame, 7 * FPS, 14, easeInOut);
  const converted = pmBeat(frame, 14, 0.42);

  const panels = [
    {
      key: 'counterfactual',
      tag: 'Counterfactual',
      tone: palette.danger,
      text: 'The on-call engineer should have noticed the alert.',
      chip: '',
      top: 128,
    },
    {
      key: 'happened',
      tag: 'What happened',
      tone: palette.warn,
      text: 'Fired into a channel taking 200 a day, at the severity of nine routine ones.',
      chip: 'the history that did run',
      top: 250,
    },
    {
      key: 'action',
      tag: 'Action',
      tone: palette.ok,
      text: 'Route it to the pager, and raise its severity to match its impact.',
      chip: 'a change, this week',
      top: 372,
    },
  ] as const;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'One sentence, converted into a change'}
      </Label>

      {panels.map((panel, i) => (
        <g key={panel.key} opacity={i === 0 ? 1 : converted}>
          <rect
            x={64}
            y={panel.top}
            width={1152}
            height={98}
            rx={10}
            fill={palette.surface}
            stroke={withAlpha(panel.tone, 0.55)}
            strokeWidth={1.5}
          />
          <text
            x={88}
            y={panel.top + 32}
            fontSize={15}
            fontWeight={650}
            fill={panel.tone}
            style={{ fontFamily: MONO_STACK }}
          >
            {panel.tag}
          </text>
          {/* 96 characters at 19px is the ceiling across this panel. */}
          <text x={88} y={panel.top + 70} fontSize={19} fill={palette.text}>
            {panel.text}
          </text>
          {panel.chip ? (
            <g>
              <rect
                x={898}
                y={panel.top + 20}
                width={296}
                height={38}
                rx={8}
                fill={withAlpha(panel.tone, 0.12)}
                stroke={withAlpha(panel.tone, 0.55)}
                strokeWidth={1.3}
              />
              <PmMark x={922} y={panel.top + 39} ok color={panel.tone} />
              {/* 26 characters at 15px is the ceiling inside this chip. */}
              <text x={940} y={panel.top + 45} fontSize={15} fontWeight={600} fill={panel.tone}>
                {panel.chip}
              </text>
            </g>
          ) : null}
        </g>
      ))}

      <g opacity={noEvidence}>
        <rect
          x={898}
          y={148}
          width={296}
          height={38}
          rx={8}
          fill={withAlpha(palette.danger, 0.14)}
          stroke={palette.danger}
          strokeWidth={1.3}
        />
        <PmMark x={922} y={167} ok={false} color={palette.danger} />
        <text x={940} y={173} fontSize={15} fontWeight={600} fill={palette.danger}>
          {'no evidence, so no action'}
        </text>
      </g>

      <Arrow
        from={{ x: 640, y: 228 }}
        to={{ x: 640, y: 248 }}
        progress={1}
        color={palette.textMuted}
        width={2.2}
        opacity={converted}
      />
      <Arrow
        from={{ x: 640, y: 350 }}
        to={{ x: 640, y: 370 }}
        progress={1}
        color={palette.textMuted}
        width={2.2}
        opacity={converted}
      />

      <PmBand readout={copy.readout} note={copy.note} tone={palette.accent} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4
 * The closing statistic is full from frame 0, because it is the reason the
 * four properties below it exist.
 */
const CLOSE_BEATS = [0, 6, 12] as const;

const CLOSE_COPY: readonly PmBandCopy[] = [
  {
    readout: 'decorative',
    note: [
      'A review that produces actions nobody closes costs the same',
      'as one that produces none, and teaches that it is a ritual.',
    ],
  },
  {
    readout: 'four properties',
    note: [
      'A team is not an owner, because a team does not feel a date,',
      'and \u201Cimprove monitoring\u201D can never be marked done.',
    ],
  },
  {
    readout: 'fewer, reviewed',
    note: [
      'Rank by how much of the next incident each prevents, cut the',
      'tail, and delete honestly rather than carry for a year.',
    ],
  },
];

const ACTION_PROPERTIES = [
  {
    key: 'owner',
    name: 'A named owner',
    note: ['A person, not a team.', 'Teams do not feel a date.'],
  },
  { key: 'date', name: 'A real date', note: ['\u201CNext quarter\u201D is not', 'a date.'] },
  {
    key: 'done',
    name: 'A definition of done',
    note: ['Something a third party', 'can check without asking.'],
  },
  {
    key: 'home',
    name: 'A home in the backlog',
    note: ['Tracked where the other', 'work is tracked.'],
  },
] as const;

function ActionsScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const copy = CLOSE_COPY[pmActive(seconds, CLOSE_BEATS)] as PmBandCopy;
  const properties = pmBeat(frame, 6, 0.5);
  const discipline = pmBeat(frame, 12, 0.42);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'Actions that actually close'}
      </Label>

      {/* The statistic the rest of the scene answers. */}
      <g>
        <text x={64} y={130} fontSize={17} fill={palette.textMuted}>
          {'A typical review'}
        </text>
        {Array.from({ length: 20 }, (_, i) => (
          <rect
            key={i}
            x={232 + i * 26}
            y={112}
            width={20}
            height={22}
            rx={3}
            fill={i < 4 ? withAlpha(palette.ok, 0.8) : 'none'}
            stroke={i < 4 ? palette.ok : palette.textMuted}
            strokeWidth={1.3}
          />
        ))}
        <text x={772} y={130} fontSize={17} fill={palette.text}>
          {'20 actions written, 4 ever closed'}
        </text>
      </g>

      {ACTION_PROPERTIES.map((card, i) => {
        const x = 64 + i * 294;
        return (
          <g key={card.key} opacity={properties}>
            <rect
              x={x}
              y={168}
              width={266}
              height={168}
              rx={12}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            <text
              x={x + 133}
              y={212}
              textAnchor="middle"
              fontSize={21}
              fontWeight={700}
              fill={palette.accent}
              style={{ fontFamily: MONO_STACK }}
            >
              {i + 1}
            </text>
            {/* 22 characters at 19px is the ceiling inside this card. */}
            <Label x={x + 133} y={252} size={19} weight={650} color={palette.text}>
              {card.name}
            </Label>
            <Caption
              x={x + 133}
              y={286}
              lines={[...card.note]}
              size={15}
              color={palette.textMuted}
              lineHeight={1.55}
            />
          </g>
        );
      })}

      <g opacity={discipline}>
        {[
          {
            key: 'fewer',
            text: 'Fewer: five real actions beat twenty aspirational ones, so rank and cut the tail.',
          },
          {
            key: 'review',
            text: 'Reviewed monthly: each open action is closed, re-owned, or deleted with a reason.',
          },
        ].map((row, i) => (
          <g key={row.key}>
            <rect
              x={64}
              y={360 + i * 58}
              width={CONTENT.right - CONTENT.left}
              height={50}
              rx={8}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.3}
            />
            <PmMark x={92} y={385 + i * 58} ok color={palette.ok} />
            {/* 82 characters at 18px is the ceiling across this row. */}
            <text x={114} y={391 + i * 58} fontSize={18} fill={palette.text}>
              {row.text}
            </text>
          </g>
        ))}
      </g>

      <PmBand readout={copy.readout} note={copy.note} tone={palette.accent} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5 */
const READER_BEATS = [0, 7] as const;

const READER_COPY: readonly PmBandCopy[] = [
  {
    readout: 'not in the room',
    note: [
      'Not the people in the incident channel, who already know.',
      'Somebody with your document and none of your context.',
    ],
  },
  {
    readout: 'give them context',
    note: [
      'A number alone tells a stranger nothing, and the gap between',
      'what you believed and what was true is where the learning is.',
    ],
  },
];

const READER_RULES = [
  'Expand every acronym and internal name',
  'Draw the piece of the system it touched',
  'Put the normal value beside the incident value',
  'Say what you believed, not only what was true',
] as const;

function ReaderScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const copy = READER_COPY[pmActive(seconds, READER_BEATS)] as PmBandCopy;
  const rules = pmBeat(frame, 7, 0.45);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'Who the document is actually for'}
      </Label>

      <rect
        x={64}
        y={128}
        width={520}
        height={342}
        rx={12}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      <Client x={324} y={210} width={132} height={70} label="One reader" />
      <Caption
        x={324}
        y={298}
        lines={[
          'An engineer on another team,',
          'eighteen months from now,',
          'who has hit something that',
          'smells similar, and found',
          'your document.',
        ]}
        size={17}
        color={palette.text}
        lineHeight={1.6}
      />
      <rect
        x={100}
        y={418}
        width={448}
        height={38}
        rx={8}
        fill={withAlpha(palette.client, 0.12)}
        stroke={withAlpha(palette.client, 0.5)}
        strokeWidth={1.3}
      />
      {/* 40 characters at 16px is the ceiling inside this chip. */}
      <Label x={324} y={438} size={16} weight={600} color={palette.client}>
        {'They have none of your context'}
      </Label>

      {READER_RULES.map((rule, i) => (
        <g key={rule} opacity={rules}>
          <rect
            x={616}
            y={136 + i * 84}
            width={600}
            height={72}
            rx={10}
            fill={palette.surface}
            stroke={palette.border}
            strokeWidth={1.3}
          />
          <PmMark x={648} y={172 + i * 84} ok color={palette.ok} />
          {/* 46 characters at 19px is the ceiling in this column. */}
          <text x={672} y={178 + i * 84} fontSize={19} fill={palette.text}>
            {rule}
          </text>
        </g>
      ))}

      <PmBand readout={copy.readout} note={copy.note} tone={palette.accent} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 6 */
function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={224} size={FONT.heading} color={palette.textMuted}>
        {'The test, before you publish'}
      </Label>
      <Label x={CONTENT.centreX} y={292} size={36} weight={650} color={palette.text}>
        {'Hand it to somebody who was not there'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={352}
        lines={[
          'If they cannot say what they would change about their own',
          'service, the document is not finished yet.',
        ]}
        size={24}
        color={palette.textMuted}
        lineHeight={1.45}
      />
      <rect
        x={CONTENT.centreX - 38}
        y={424}
        width={76}
        height={3}
        rx={2}
        fill={palette.accent}
        opacity={progress(frame, 12, 16, easeInOut)}
      />
    </Stage>
  );
}

export default function WritingPostmortems() {
  return (
    <LessonVideo title={title} eyebrow="Failure Analysis" cues={cues}>
      <Scene from={2.4} durationInSeconds={18} name="accounts">
        <AccountsScene />
      </Scene>

      <Scene from={20.4} durationInSeconds={20} name="sections">
        <SectionsScene />
      </Scene>

      <Scene from={40.4} durationInSeconds={20} name="conversion">
        <ConversionScene />
      </Scene>

      <Scene from={60.4} durationInSeconds={18} name="actions">
        <ActionsScene />
      </Scene>

      <Scene from={78.4} durationInSeconds={14} name="reader">
        <ReaderScene />
      </Scene>

      <Scene from={92.4} durationInSeconds={7.2} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
