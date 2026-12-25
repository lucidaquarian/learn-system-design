import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  Client,
  Database,
  FONT,
  Label,
  MONO_STACK,
  Region,
  Server,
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

export const title = 'Data Locality and Cross-Region Consistency';
export const durationInFrames = narrationDuration(cues);
export { cues };

const beat = (frame: number, at: number, rest = 0.45, duration = 15) =>
  heldEmphasis(frame, at * FPS, rest, duration);

interface BandProps {
  cost: string;
  note: readonly string[];
  tone: string;
  top?: number;
}

/** The standing readout along the bottom of each scene. The cost string is
 *  monospaced and must stay under about 24 characters at this size. */
function ReadoutBand({ cost, note, tone, top = 486 }: BandProps) {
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
      <text
        x={CONTENT.left + 28}
        y={top + 58}
        fontSize={24}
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

const REGIONS = ['eu-west', 'us-east', 'ap-south'];

/* ----------------------------------------------------------------- scene 1 */

/** The two things data cannot be at once. */
function TensionScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const CHOOSE = 6.2;
  const choosing = seconds >= CHOOSE;
  const lit = beat(frame, CHOOSE, 0, 16);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 22} size={FONT.heading} color={palette.textMuted}>
        {'Data wants to be in two places at once'}
      </Label>

      <g opacity={choosing ? 0.6 : 1}>
        <rect
          x={CONTENT.left}
          y={112}
          width={542}
          height={252}
          rx={12}
          fill={withAlpha(palette.client, 0.06)}
          stroke={palette.client}
          strokeWidth={1.7}
        />
        <Label x={CONTENT.left + 271} y={148} size={21} weight={650} color={palette.client}>
          {'Beside the user who reads it'}
        </Label>
        <Client x={180} y={232} width={126} height={62} label="Sydney" />
        <Database x={414} y={232} width={140} height={62} />
        <Arrow
          from={{ x: 246, y: 232 }}
          to={{ x: 342, y: 232 }}
          color={palette.client}
          width={2.4}
          bidirectional
        />
        <text
          x={CONTENT.left + 271}
          y={326}
          textAnchor="middle"
          fontSize={24}
          fontWeight={700}
          fill={palette.ok}
          style={{ fontFamily: MONO_STACK }}
        >
          {'8 ms'}
        </text>
      </g>

      <g opacity={choosing ? 0.6 : 1}>
        <rect
          x={674}
          y={112}
          width={542}
          height={252}
          rx={12}
          fill={withAlpha(palette.data, 0.06)}
          stroke={palette.data}
          strokeWidth={1.7}
        />
        <Label x={945} y={148} size={21} weight={650} color={palette.data}>
          {'In one place, where any question fits'}
        </Label>
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <Client x={752} y={198 + i * 56} width={104} height={44} />
            <Arrow
              from={{ x: 806, y: 198 + i * 56 }}
              to={{ x: 1046, y: 254 }}
              color={palette.data}
              width={1.8}
              opacity={0.75}
            />
          </g>
        ))}
        <Database x={1112} y={254} width={140} height={66} />
        <Label x={945} y={340} size={17} weight={650} color={palette.text}>
          {'one query answers all of it'}
        </Label>
      </g>

      <g opacity={choosing ? lit : 0}>
        <rect
          x={CONTENT.left}
          y={386}
          width={CONTENT.right - CONTENT.left}
          height={76}
          rx={10}
          fill={withAlpha(palette.warn, 0.1)}
          stroke={palette.warn}
          strokeWidth={1.7}
        />
        <Label x={CONTENT.centreX} y={418} size={21} weight={650} color={palette.warn}>
          {'You can have either, per query'}
        </Label>
        <Label x={CONTENT.centreX} y={446} size={17} color={palette.text}>
          {'The common failure is building the first and quietly asking the second, several times a page'}
        </Label>
      </g>

      <ReadoutBand
        cost={choosing ? 'decide per query' : 'both, at once'}
        note={
          choosing
            ? [
                'The interesting part of the design is which queries get which \u2014',
                'and the failure is not choosing at all.',
              ]
            : [
                'Beside the reader, so the read is fast.',
                'In one place, so any question can be asked of all of it.',
              ]
        }
        tone={choosing ? palette.warn : palette.textMuted}
        top={478}
      />
    </Stage>
  );
}

/* ----------------------------------------------------------------- scene 2 */

/** Home regions, and the question that has to visit all of them. */
function PartitionScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const GLOBAL = 6;
  const global = seconds >= GLOBAL;
  const lit = beat(frame, GLOBAL, 0, 15);
  const regionX = (i: number) => 268 + i * 372;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 22} size={FONT.heading} color={palette.textMuted}>
        {'Partition by region: each row has a home'}
      </Label>

      {REGIONS.map((region, i) => (
        <g key={region}>
          <Region x={regionX(i) - 150} y={140} width={300} height={196} color={palette.compute} />
          <Label x={regionX(i)} y={168} size={17} weight={650} color={palette.compute}>
            {region}
          </Label>
          <Client x={regionX(i) - 72} y={222} width={104} height={50} />
          <Database x={regionX(i) + 68} y={222} width={116} height={56} />
          <Arrow
            from={{ x: regionX(i) - 20, y: 222 }}
            to={{ x: regionX(i) + 10, y: 222 }}
            color={palette.ok}
            width={2.2}
            bidirectional
          />
          <Label x={regionX(i)} y={310} size={15} color={palette.ok}>
            {'local, and conflict-free'}
          </Label>
        </g>
      ))}

      {/* The global question, drawn as the fan-out it becomes. */}
      <g opacity={global ? lit : 0.22}>
        <Server x={CONTENT.centreX} y={420} width={240} height={56} label="how many sold today?" />
        {REGIONS.map((region, i) => (
          <Arrow
            key={region}
            from={{ x: CONTENT.centreX + (i - 1) * 96, y: 392 }}
            to={{ x: regionX(i), y: 344 }}
            color={palette.warn}
            width={1.8}
            bidirectional
          />
        ))}
      </g>

      <ReadoutBand
        cost={global ? 'fan-out, then merge' : 'fast, and simple'}
        note={
          global
            ? [
                'Partial failure, clock skew, and a tail equal to the slowest region \u2014',
                'for what used to be one query.',
              ]
            : [
                'European rows in Europe, Australian rows in Sydney.',
                'No conflicts, because two regions never own the same row.',
              ]
        }
        tone={global ? palette.warn : palette.ok}
        top={502}
      />
    </Stage>
  );
}

/* ----------------------------------------------------------------- scene 3 */

const MIX_ROWS = [
  { data: 'Catalogue, pricing, flags, tenant config', shape: 'replicate everywhere', tone: 'data' as const },
  { data: 'Orders, messages, holds, documents', shape: 'home region', tone: 'compute' as const },
];

function ReplicateScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const COST = 6;
  const MIX = 12;

  const phase: 'reads' | 'cost' | 'mix' = seconds >= MIX ? 'mix' : seconds >= COST ? 'cost' : 'reads';
  const regionX = (i: number) => 268 + i * 372;

  const READOUT: Record<typeof phase, BandProps> = {
    reads: {
      cost: 'local and complete',
      note: [
        'Every region holds a full copy, so a read is local wherever you are',
        'and any question can be asked anywhere.',
      ],
      tone: palette.ok,
    },
    cost: {
      cost: 'x3 writes, x3 storage',
      note: [
        'Write throughput is bounded by the slowest replica keeping up,',
        'and residency forbids the copy outright.',
      ],
      tone: palette.danger,
    },
    mix: {
      cost: 'one rule per table',
      note: [
        'Small and slow-changing replicates. Large and user-owned goes home.',
        'Writing down which rule each table follows is most of the work.',
      ],
      tone: palette.accent,
    },
  };

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 22} size={FONT.heading} color={palette.textMuted}>
        {'Replicate everywhere: a full copy in each'}
      </Label>

      <g opacity={phase === 'mix' ? 0.4 : 1}>
        <Client x={CONTENT.centreX} y={112} width={180} height={50} />
        <Label x={520} y={118} size={16} color={palette.textMuted} anchor="end">
          {'one write'}
        </Label>
        {REGIONS.map((region, i) => (
          <g key={region}>
            <Arrow
              from={{ x: CONTENT.centreX + (i - 1) * 76, y: 138 }}
              to={{ x: regionX(i), y: 172 }}
              color={phase === 'reads' ? palette.textMuted : palette.danger}
              width={phase === 'reads' ? 1.6 : 2.4}
            />
            <Region x={regionX(i) - 150} y={176} width={300} height={136} color={palette.data} />
            <Database x={regionX(i)} y={228} width={180} height={62} label="a full copy" />
            <Label x={regionX(i)} y={334} size={17} weight={650} color={palette.data}>
              {region}
            </Label>
          </g>
        ))}
        <Label
          x={CONTENT.centreX}
          y={362}
          size={17}
          weight={650}
          color={phase === 'reads' ? palette.ok : palette.danger}
        >
          {phase === 'reads'
            ? 'any question, answered locally'
            : 'every write lands in every region, and German rows are now in three countries'}
        </Label>
      </g>

      <g opacity={phase === 'mix' ? 1 : 0.3}>
        {MIX_ROWS.map((row, i) => (
          <g key={row.data}>
            <rect
              x={CONTENT.left}
              y={382 + i * 58}
              width={CONTENT.right - CONTENT.left}
              height={54}
              rx={9}
              fill={withAlpha(palette[row.tone], 0.08)}
              stroke={palette[row.tone]}
              strokeWidth={1.5}
            />
            <Label x={CONTENT.left + 24} y={414 + i * 58} size={17} color={palette.text} anchor="start">
              {row.data}
            </Label>
            <Label
              x={CONTENT.right - 24}
              y={414 + i * 58}
              size={17}
              weight={650}
              color={palette[row.tone]}
              anchor="end"
            >
              {row.shape}
            </Label>
          </g>
        ))}
      </g>

      <ReadoutBand {...READOUT[phase]} top={502} />
    </Stage>
  );
}

/* ----------------------------------------------------------------- scene 4 */

const HOPS = [
  { name: 'permission check', ms: 250 },
  { name: 'feature flag', ms: 250 },
  { name: 'tenant lookup', ms: 250 },
  { name: 'sequence number', ms: 250 },
];

function OneHopScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const ONE = 6;
  const FOUR = 12;

  const shown = seconds >= FOUR ? 4 : seconds >= ONE ? 1 : 0;
  const SCALE = 0.86; // pixels per millisecond
  const BAR_X = 180;

  const total = 40 + shown * 250;

  const READOUT: BandProps[] = [
    {
      cost: '40 ms, all local',
      note: [
        'A request served entirely from data in its own region.',
        'Nothing here is surprising.',
      ],
      tone: palette.ok,
    },
    {
      cost: '+250 ms, one lookup',
      note: [
        'One synchronous call to the home region of something it needs.',
        'Sydney to Frankfurt and back, on every request.',
      ],
      tone: palette.warn,
    },
    {
      cost: '1,040 ms',
      note: [
        'Four of them, added by four people over a year.',
        'Each was individually defensible; together they are a second nobody owns.',
      ],
      tone: palette.danger,
    },
  ];

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 22} size={FONT.heading} color={palette.textMuted}>
        {'One cross-region call, on every request'}
      </Label>

      <Label x={BAR_X - 18} y={158} size={17} color={palette.textMuted} anchor="end">
        {'local'}
      </Label>
      <rect
        x={BAR_X}
        y={136}
        width={40 * SCALE}
        height={44}
        rx={6}
        fill={withAlpha(palette.ok, 0.7)}
        stroke={palette.ok}
        strokeWidth={1.4}
      />
      <Label x={BAR_X + 56} y={158} size={16} weight={650} color={palette.ok} anchor="start">
        {'40 ms of work'}
      </Label>

      {HOPS.map((hop, i) => {
        const on = i < shown;
        const y = 206 + i * 64;
        return (
          <g key={hop.name} opacity={on ? 1 : 0.22}>
            <Label x={BAR_X - 18} y={y + 22} size={16} color={palette.textMuted} anchor="end">
              {`+${i + 1}`}
            </Label>
            <rect
              x={BAR_X}
              y={y}
              width={40 * SCALE}
              height={40}
              rx={6}
              fill={withAlpha(palette.ok, 0.6)}
              stroke={palette.ok}
              strokeWidth={1.2}
            />
            <rect
              x={BAR_X + 40 * SCALE}
              y={y}
              width={hop.ms * SCALE * (i + 1)}
              height={40}
              rx={6}
              fill={withAlpha(palette.danger, 0.22)}
              stroke={palette.danger}
              strokeWidth={1.4}
            />
            <Label
              x={BAR_X + 40 * SCALE + 16}
              y={y + 24}
              size={15}
              color={palette.text}
              anchor="start"
            >
              {hop.name}
            </Label>
            <text
              x={BAR_X + 40 * SCALE + hop.ms * SCALE * (i + 1) + 14}
              y={y + 26}
              fontSize={17}
              fontWeight={700}
              fill={palette.danger}
              style={{ fontFamily: MONO_STACK }}
            >
              {`${40 + hop.ms * (i + 1)} ms`}
            </text>
          </g>
        );
      })}

      <rect
        x={BAR_X}
        y={470}
        width={CONTENT.right - BAR_X}
        height={2}
        fill={palette.grid}
      />
      <Label x={BAR_X} y={496} size={16} color={palette.textMuted} anchor="start">
        {`Sydney to Frankfurt is about 250 ms there and back \u2014 this request now spends ${total} ms`}
      </Label>

      <ReadoutBand {...(READOUT[shown === 4 ? 2 : shown] as BandProps)} top={516} />
    </Stage>
  );
}

/* ----------------------------------------------------------------- scene 5 */

const MOVES = [
  {
    title: 'Move the data',
    when: 'small, slow-changing: flags, config, rules',
    how: 'replicate it and read it locally',
    note: 'staleness is the objection, and it is usually fine',
  },
  {
    title: 'Move the decision',
    when: 'permission and identity checks',
    how: 'a signed token carries the answer',
    note: 'one round trip at sign-in, not one per request',
  },
  {
    title: 'Move the work off the path',
    when: 'audit records, analytics, invalidations',
    how: 'write locally and replicate after',
    note: 'the user\u2019s request ends at the local write',
  },
];

function ThreeMovesScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const focus = seconds >= 12 ? 2 : seconds >= 6 ? 1 : 0;
  const CARD_W = 362;
  const cardX = (i: number) => CONTENT.left + i * (CARD_W + 33);
  const tones = [palette.client, palette.route, palette.queue];

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 22} size={FONT.heading} color={palette.textMuted}>
        {'Three ways to take the hop off the path'}
      </Label>

      {MOVES.map((move, i) => {
        const tone = tones[i] ?? palette.text;
        const on = focus === i;
        return (
          <g key={move.title} opacity={on ? 1 : 0.46}>
            <rect
              x={cardX(i)}
              y={110}
              width={CARD_W}
              height={318}
              rx={12}
              fill={withAlpha(tone, on ? 0.1 : 0.05)}
              stroke={tone}
              strokeWidth={on ? 2.2 : 1.4}
            />
            <Label x={cardX(i) + CARD_W / 2} y={150} size={21} weight={650} color={tone}>
              {move.title}
            </Label>
            <Label x={cardX(i) + CARD_W / 2} y={184} size={15} color={palette.textMuted}>
              {move.when}
            </Label>

            <Region x={cardX(i) + 40} y={212} width={282} height={104} color={tone} />
            <Client x={cardX(i) + 104} y={264} width={96} height={48} />
            {i === 0 ? <Database x={cardX(i) + 254} y={264} width={96} height={48} /> : null}
            {i === 1 ? (
              <g>
                <rect
                  x={cardX(i) + 206}
                  y={244}
                  width={96}
                  height={40}
                  rx={8}
                  fill={withAlpha(tone, 0.2)}
                  stroke={tone}
                  strokeWidth={1.5}
                />
                <Label x={cardX(i) + 254} y={270} size={14} weight={650} color={tone}>
                  {'token'}
                </Label>
              </g>
            ) : null}
            {i === 2 ? <Server x={cardX(i) + 254} y={264} width={96} height={48} /> : null}
            <Arrow
              from={{ x: cardX(i) + 156, y: 264 }}
              to={{ x: cardX(i) + 202, y: 264 }}
              color={tone}
              width={2.2}
            />

            <Label x={cardX(i) + CARD_W / 2} y={348} size={17} weight={650} color={palette.text}>
              {move.how}
            </Label>
            <Label x={cardX(i) + CARD_W / 2} y={394} size={15} color={palette.textMuted}>
              {move.note}
            </Label>
          </g>
        );
      })}

      <ReadoutBand
        cost={['replicate it', 'carry the answer', 'queue it'][focus] ?? 'replicate it'}
        note={[
          'What is left after these three is the genuinely global operation:',
          'the last seat, a unique number, taking money once \u2014 and that pays a round trip.',
        ]}
        tone={tones[focus] ?? palette.text}
        top={466}
      />
    </Stage>
  );
}

/* ----------------------------------------------------------------- scene 6 */

function StalenessScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const GEOGRAPHY = 6;
  const BOUND = 12;
  const STICKY = 18;

  const phase: 'price' | 'geography' | 'bound' | 'sticky' =
    seconds >= STICKY ? 'sticky' : seconds >= BOUND ? 'bound' : seconds >= GEOGRAPHY ? 'geography' : 'price';

  const READOUT: Record<typeof phase, BandProps> = {
    price: {
      cost: 'geography sets it',
      note: [
        'Agreement between distant regions costs at least two one-way trips,',
        'and no amount of engineering removes them.',
      ],
      tone: palette.warn,
    },
    geography: {
      cost: '16,000 km',
      note: [
        'Light in fibre needs about 80 ms. Real networks take 120 to 150 one way.',
        'Strict consistency is not impossible; it is a budget to spend.',
      ],
      tone: palette.warn,
    },
    bound: {
      cost: 'behind by 5 s, at most',
      note: [
        '"Eventually consistent" tells a caller nothing.',
        'A bound with a metric behind it lets them choose where to read.',
      ],
      tone: palette.accent,
    },
    sticky: {
      cost: 'read your own writes',
      note: [
        'Most perceived inconsistency is people not seeing their own actions.',
        'Route them back to the region they wrote to, and that case is gone.',
      ],
      tone: palette.ok,
    },
  };

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 22} size={FONT.heading} color={palette.textMuted}>
        {'What the speed of light charges'}
      </Label>

      <Label x={252} y={158} size={19} weight={650} color={palette.compute} anchor="end">
        {'Frankfurt'}
      </Label>
      <Label x={1164} y={158} size={19} weight={650} color={palette.compute} anchor="end">
        {'Sydney'}
      </Label>
      <line x1={268} y1={176} x2={1164} y2={176} stroke={palette.border} strokeWidth={2} />
      <circle cx={268} cy={176} r={8} fill={palette.compute} />
      <circle cx={1164} cy={176} r={8} fill={palette.compute} />
      <Label x={716} y={210} size={17} color={palette.textMuted}>
        {'16,000 km'}
      </Label>

      <g opacity={phase === 'price' ? 0.4 : 1}>
        {[
          { name: 'light in fibre, one way', ms: 80, tone: palette.ok },
          { name: 'a real network, one way', ms: 140, tone: palette.warn },
          { name: 'agreement before responding', ms: 280, tone: palette.danger },
        ].map((row, i) => (
          <g key={row.name}>
            <rect
              x={268}
              y={230 + i * 52}
              width={row.ms * 3.1}
              height={40}
              rx={6}
              fill={withAlpha(row.tone, 0.26)}
              stroke={row.tone}
              strokeWidth={1.5}
            />
            <Label x={282} y={255 + i * 52} size={15} color={palette.text} anchor="start">
              {row.name}
            </Label>
            <text
              x={274 + row.ms * 3.1}
              y={256 + i * 52}
              fontSize={18}
              fontWeight={700}
              fill={row.tone}
              style={{ fontFamily: MONO_STACK }}
            >
              {`${row.ms} ms`}
            </text>
          </g>
        ))}
      </g>

      <g opacity={phase === 'bound' || phase === 'sticky' ? 1 : 0.28}>
        <rect
          x={CONTENT.left}
          y={386}
          width={556}
          height={108}
          rx={10}
          fill={withAlpha(palette.accent, 0.08)}
          stroke={palette.accent}
          strokeWidth={1.6}
        />
        <Label x={CONTENT.left + 24} y={414} size={18} weight={650} color={palette.accent} anchor="start">
          {'Bounded staleness'}
        </Label>
        <Label x={CONTENT.left + 24} y={444} size={16} color={palette.text} anchor="start">
          {'no more than 5 s behind, and here is the metric'}
        </Label>
        <Label x={CONTENT.left + 24} y={472} size={16} color={palette.textMuted} anchor="start">
          {'a number a caller can design against'}
        </Label>
      </g>

      <g opacity={phase === 'sticky' ? 1 : 0.28}>
        <rect
          x={660}
          y={386}
          width={CONTENT.right - 660}
          height={108}
          rx={10}
          fill={withAlpha(palette.ok, 0.08)}
          stroke={palette.ok}
          strokeWidth={1.6}
        />
        <Label x={684} y={414} size={18} weight={650} color={palette.ok} anchor="start">
          {'Sticky routing'}
        </Label>
        <Label x={684} y={444} size={16} color={palette.text} anchor="start">
          {'after a write, send that user back to that region'}
        </Label>
        <Label x={684} y={472} size={16} color={palette.textMuted} anchor="start">
          {'and read the authoritative copy only where it matters'}
        </Label>
      </g>

      <ReadoutBand {...READOUT[phase]} top={502} />
    </Stage>
  );
}

/* ----------------------------------------------------------------- scene 7 */

const INDEX_OPTIONS = [
  {
    title: 'Replicated everywhere',
    failure: ['every region absorbs', 'every region\u2019s writes'],
    tag: 'a write cost',
  },
  {
    title: 'Partitioned by another key',
    failure: ['a lookup is two hops, and one', 'may be a continent away'],
    tag: 'a latency cost',
  },
  {
    title: 'A separate searchable copy',
    failure: ['stale, and a second system to', 'keep up \u2014 and usually right'],
    tag: 'a freshness cost',
  },
];

function GlobalIndexScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const QUESTION = 6;
  const question = beat(frame, QUESTION, 0, 18);
  const optionsLit = seconds >= QUESTION ? 0.5 : 1;

  const CARD_W = 362;
  const cardX = (i: number) => CONTENT.left + i * (CARD_W + 33);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 22} size={FONT.heading} color={palette.textMuted}>
        {'An index that spans the partitions you just made'}
      </Label>

      <g opacity={optionsLit}>
        {INDEX_OPTIONS.map((option, i) => (
          <g key={option.title}>
            <rect
              x={cardX(i)}
              y={106}
              width={CARD_W}
              height={176}
              rx={12}
              fill={withAlpha(palette.data, 0.07)}
              stroke={palette.data}
              strokeWidth={1.6}
            />
            <Label x={cardX(i) + CARD_W / 2} y={142} size={19} weight={650} color={palette.data}>
              {option.title}
            </Label>
            <Caption
              x={cardX(i) + CARD_W / 2}
              y={180}
              lines={option.failure}
              size={16}
              color={palette.danger}
              lineHeight={1.45}
            />
            <Label x={cardX(i) + CARD_W / 2} y={254} size={15} color={palette.textMuted}>
              {option.tag}
            </Label>
          </g>
        ))}
        <Caption
          x={CONTENT.centreX}
          y={330}
          lines={[
            'A global uniqueness constraint is a global index with a latency and availability cost.',
            'Email across all regions usually justifies it; globally sequential order numbers do not.',
          ]}
          size={18}
          color={palette.text}
        />
      </g>

      <g opacity={0.3 + 0.7 * question}>
        <Label x={CONTENT.centreX} y={428} size={FONT.heading} color={palette.accent}>
          {'The question to ask'}
        </Label>
        <Caption
          x={CONTENT.centreX}
          y={488}
          lines={[
            'For each query on a critical path, which region answers it \u2014',
            'and for each global question, what staleness are you promising?',
          ]}
          size={28}
          color={palette.text}
          lineHeight={1.4}
        />
      </g>
    </Stage>
  );
}

export default function DataLocality() {
  return (
    <LessonVideo title={title} eyebrow="Scaling Compute" cues={cues}>
      <Scene from={2.4} durationInSeconds={12.2} name="tension">
        <TensionScene />
      </Scene>

      <Scene from={14.6} durationInSeconds={12} name="partition">
        <PartitionScene />
      </Scene>

      <Scene from={26.6} durationInSeconds={18} name="replicate">
        <ReplicateScene />
      </Scene>

      <Scene from={44.6} durationInSeconds={18} name="one-hop">
        <OneHopScene />
      </Scene>

      <Scene from={62.6} durationInSeconds={18} name="three-moves">
        <ThreeMovesScene />
      </Scene>

      <Scene from={80.6} durationInSeconds={24} name="staleness">
        <StalenessScene />
      </Scene>

      <Scene from={104.6} durationInSeconds={13.2} name="global-index">
        <GlobalIndexScene />
      </Scene>
    </LessonVideo>
  );
}
