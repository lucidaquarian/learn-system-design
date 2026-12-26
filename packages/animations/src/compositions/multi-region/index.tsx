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

export const title = 'Multi-Region and Active-Active';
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

/* ----------------------------------------------------------------- scene 1 */

/** Three reasons, drawn as three different shapes, because they are three
 *  different projects. */
function ThreeReasonsScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const LATENCY = 6;
  const AVAILABILITY = 12.2;
  const RESIDENCY = 18.4;

  const focus =
    seconds >= RESIDENCY ? 2 : seconds >= AVAILABILITY ? 1 : seconds >= LATENCY ? 0 : -1;

  const CARD_W = 362;
  const cardX = (i: number) => CONTENT.left + i * (CARD_W + 33);

  const cards = [
    { title: 'Latency', tone: palette.client, implies: 'serve reads close' },
    { title: 'Availability', tone: palette.compute, implies: 'the write path and the data' },
    { title: 'Residency', tone: palette.edge, implies: 'some data may not leave' },
  ];

  const READOUT: BandProps[] = [
    {
      cost: 'mostly a reads problem',
      note: [
        'Singapore waits 220 ms for every round trip to Virginia.',
        'Compute nearby fixes reads; a write still crosses the ocean.',
      ],
      tone: palette.client,
    },
    {
      cost: 'the expensive one',
      note: [
        'Surviving the loss of a region is about the data, not the compute.',
        'Everything hard about it is on the write path.',
      ],
      tone: palette.compute,
    },
    {
      cost: 'handed to you',
      note: [
        'A regulation, not a performance decision \u2014 and it forbids',
        'the thing the other two reach for: replicate everything everywhere.',
      ],
      tone: palette.edge,
    },
  ];

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 22} size={FONT.heading} color={palette.textMuted}>
        {'Three reasons wearing the same name'}
      </Label>

      {cards.map((card, i) => {
        const lit = focus === -1 ? 0.75 : focus === i ? 1 : 0.42;
        return (
          <g key={card.title} opacity={lit}>
            <rect
              x={cardX(i)}
              y={110}
              width={CARD_W}
              height={344}
              rx={12}
              fill={withAlpha(card.tone, 0.06)}
              stroke={card.tone}
              strokeWidth={1.7}
            />
            <Label x={cardX(i) + CARD_W / 2} y={148} size={22} weight={650} color={card.tone}>
              {card.title}
            </Label>

            {i === 0 ? (
              <g>
                <Client x={cardX(i) + 84} y={224} width={108} height={60} label="Singapore" />
                <Server x={cardX(i) + 272} y={224} width={104} height={62} label="Virginia" />
                <Arrow
                  from={{ x: cardX(i) + 140, y: 224 }}
                  to={{ x: cardX(i) + 218, y: 224 }}
                  color={palette.client}
                  width={2.2}
                  bidirectional
                />
                <Label x={cardX(i) + CARD_W / 2} y={300} size={19} weight={650} color={palette.warn}>
                  {'220 ms, round trip'}
                </Label>
                <Label x={cardX(i) + CARD_W / 2} y={332} size={16} color={palette.text}>
                  {'four sequential calls is most'}
                </Label>
                <Label x={cardX(i) + CARD_W / 2} y={356} size={16} color={palette.text}>
                  {'of a second in flight'}
                </Label>
              </g>
            ) : null}

            {i === 1 ? (
              <g>
                <Region x={cardX(i) + 36} y={196} width={148} height={150} color={palette.danger} />
                <Server x={cardX(i) + 110} y={232} width={104} height={56} />
                <Database x={cardX(i) + 110} y={306} width={104} height={52} />
                <path
                  d={`M ${cardX(i) + 36} 196 l 148 150 M ${cardX(i) + 184} 196 l -148 150`}
                  stroke={palette.danger}
                  strokeWidth={3}
                  strokeLinecap="round"
                  opacity={0.9}
                />
                <Region x={cardX(i) + 190} y={196} width={148} height={150} color={palette.compute} />
                <Server x={cardX(i) + 264} y={232} width={104} height={56} />
                <Database x={cardX(i) + 264} y={306} width={104} height={52} />
                <Label x={cardX(i) + 110} y={372} size={15} color={palette.danger}>
                  {'gone'}
                </Label>
                <Label x={cardX(i) + 264} y={372} size={15} color={palette.compute}>
                  {'elsewhere'}
                </Label>
                <Label x={cardX(i) + CARD_W / 2} y={408} size={16} color={palette.text}>
                  {'all of it, not just the compute'}
                </Label>
              </g>
            ) : null}

            {i === 2 ? (
              <g>
                <Region x={cardX(i) + 54} y={206} width={254} height={150} color={palette.edge} />
                <Label x={cardX(i) + 70} y={228} size={14} color={palette.edge} anchor="start">
                  {'in jurisdiction'}
                </Label>
                <Database x={cardX(i) + 181} y={272} width={116} height={60} label="records" />
                <Arrow
                  from={{ x: cardX(i) + 181, y: 338 }}
                  to={{ x: cardX(i) + 330, y: 338 }}
                  color={palette.danger}
                  width={2.2}
                  progress={0.6}
                />
                <path
                  d={`M ${cardX(i) + 292} 322 l 30 32 M ${cardX(i) + 322} 322 l -30 32`}
                  stroke={palette.danger}
                  strokeWidth={3}
                  strokeLinecap="round"
                />
                <Label x={cardX(i) + CARD_W / 2} y={386} size={16} color={palette.text}>
                  {'these records may not leave'}
                </Label>
                <Label x={cardX(i) + CARD_W / 2} y={416} size={16} color={palette.text}>
                  {'a partitioning requirement'}
                </Label>
              </g>
            ) : null}

            <Label
              x={cardX(i) + CARD_W / 2}
              y={182}
              size={16}
              color={palette.textMuted}
            >
              {card.implies}
            </Label>
          </g>
        );
      })}

      <ReadoutBand
        {...(focus === -1
          ? {
              cost: 'three projects',
              note: [
                '"Let\u2019s go multi-region" is three different projects.',
                'The designs barely overlap, so settle which one first.',
              ],
              tone: palette.textMuted,
            }
          : (READOUT[focus] as BandProps))}
      />
    </Stage>
  );
}

/* ----------------------------------------------------------------- scene 2 */

const STANDBY_BEATS = [
  {
    at: 0,
    mode: 'intro' as const,
    headline: 'Active-passive: one write path, nothing to reconcile',
    cost: 'one place to write',
    note: [
      'Every write goes to one region, so there is nothing to merge',
      'and the data model does not change at all.',
    ],
    tone: 'ok' as const,
  },
  {
    at: 6.5,
    mode: 'cold' as const,
    headline: 'Cold standby: backups, and nothing running',
    cost: '6 h lost, 4 h down',
    note: [
      'Snapshots every six hours and nothing between them.',
      'Provision, restore, replay, repoint \u2014 and only if it has been rehearsed.',
    ],
    tone: 'danger' as const,
  },
  {
    at: 13,
    mode: 'warm' as const,
    headline: 'Warm standby: a smaller copy, replicating continuously',
    cost: '10 s lost, 11 min down',
    note: [
      'The data you lose is the replication lag.',
      'The time you are down is a sum of four parts.',
    ],
    tone: 'warn' as const,
  },
  {
    at: 19.5,
    mode: 'breakdown' as const,
    headline: 'A recovery time is a list, not a number',
    cost: '30 + 60 + 120 + 480 s',
    note: [
      'The longest item is usually the DNS cache or the scale-up,',
      'and both of those you can shorten deliberately.',
    ],
    tone: 'warn' as const,
  },
];

const RTO_PARTS = [
  { name: 'detect', seconds: 30 },
  { name: 'DNS cache', seconds: 60 },
  { name: 'promote', seconds: 120 },
  { name: 'scale up', seconds: 480 },
];

/** One arrangement, redrawn across four beats rather than cut between them. */
function ActivePassiveScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const current =
    [...STANDBY_BEATS].reverse().find((b) => seconds >= b.at) ??
    (STANDBY_BEATS[0] as (typeof STANDBY_BEATS)[number]);
  const warm = current.mode === 'warm' || current.mode === 'breakdown';
  const started = current.mode !== 'intro';

  const BAR_X = 148;
  const BAR_W = 1012;
  const total = RTO_PARTS.reduce((sum, part) => sum + part.seconds, 0);

  /* Segment widths are proportional to the seconds, except that none is
     allowed to come out narrower than its own label: 30 s of 690 is 44 px and
     "detect" needs 41 of them, so the word sat on both borders of its box.
     Anything under MIN_SEGMENT_W is pinned to it and the shortfall comes off
     the wider segments in proportion — the bar keeps its length and its
     ordering, and every segment still prints its seconds underneath. */
  const MIN_SEGMENT_W = 56;
  const rawWidths = RTO_PARTS.map((part) => (part.seconds / total) * BAR_W);
  const shortfall = rawWidths.reduce((sum, w) => sum + Math.max(0, MIN_SEGMENT_W - w), 0);
  const roomy = rawWidths.reduce((sum, w) => (w > MIN_SEGMENT_W ? sum + w : sum), 0);
  const partWidths = rawWidths.map((w) =>
    w < MIN_SEGMENT_W ? MIN_SEGMENT_W : w * (1 - shortfall / roomy),
  );
  const partX = partWidths.map(
    (_, i) => BAR_X + partWidths.slice(0, i).reduce((sum, w) => sum + w, 0),
  );

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 22} size={FONT.heading} color={palette.text}>
        {current.headline}
      </Label>

      <Client x={CONTENT.centreX} y={122} width={210} height={54} label="all writes" />

      <Region x={120} y={182} width={420} height={212} color={palette.compute} />
      <Label x={140} y={206} size={15} color={palette.compute} anchor="start">
        {'primary, serving'}
      </Label>
      <Server x={330} y={252} width={168} height={62} />
      <Database x={330} y={338} width={168} height={56} />
      <Arrow
        from={{ x: CONTENT.centreX - 80, y: 150 }}
        to={{ x: 360, y: 218 }}
        color={palette.client}
        width={2.4}
      />

      <Region x={740} y={182} width={420} height={212} color={warm ? palette.warn : palette.textMuted} />
      <Label x={760} y={206} size={15} color={warm ? palette.warn : palette.textMuted} anchor="start">
        {current.mode === 'cold' ? 'standby, nothing running' : warm ? 'standby, smaller and running' : 'standby'}
      </Label>
      {/* The standby is an outline before its beat and fills in on it, so its
          half of the frame is never blank. */}
      <g opacity={warm ? 1 : 0.3}>
        <Server x={950} y={252} width={132} height={62} />
      </g>
      <Database x={950} y={338} width={168} height={56} label={started && !warm ? 'backups only' : undefined} />

      <Arrow
        from={{ x: 414, y: 338 }}
        to={{ x: 866, y: 338 }}
        color={warm ? palette.warn : palette.textMuted}
        width={2.4}
        dashed={!warm}
        label={current.mode === 'cold' ? 'a snapshot every 6 h' : warm ? 'continuous, 10 s behind' : 'replication'}
        labelOffset={-22}
      />

      {/* The recovery, as the sum it actually is. */}
      <g opacity={current.mode === 'breakdown' ? 1 : 0.35}>
        <Label x={BAR_X} y={436} size={16} color={palette.textMuted} anchor="start">
          {current.mode === 'cold' ? 'cold: four hours of sequence' : 'warm: 11.5 minutes, in four parts'}
        </Label>
        {current.mode === 'cold' ? (
          <g>
            <rect
              x={BAR_X}
              y={448}
              width={BAR_W}
              height={44}
              rx={6}
              fill={withAlpha(palette.danger, 0.26)}
              stroke={palette.danger}
              strokeWidth={1.6}
            />
            <Label x={BAR_X + BAR_W / 2} y={476} size={17} weight={650} color={palette.text}>
              {'provision, restore, replay, repoint'}
            </Label>
          </g>
        ) : (
          RTO_PARTS.map((part, i) => {
            const x = partX[i] ?? BAR_X;
            const w = partWidths[i] ?? 0;
            return (
              <g key={part.name}>
                <rect
                  x={x}
                  y={448}
                  width={w - 3}
                  height={44}
                  rx={6}
                  fill={withAlpha(palette.warn, 0.18 + i * 0.12)}
                  stroke={palette.warn}
                  strokeWidth={1.5}
                />
                <Label
                  x={x + w / 2}
                  y={464}
                  size={w > 120 ? 16 : 14}
                  weight={650}
                  color={palette.text}
                >
                  {part.name}
                </Label>
                <Label
                  x={x + w / 2}
                  y={484}
                  size={13}
                  color={palette.textMuted}
                >
                  {`${part.seconds} s`}
                </Label>
              </g>
            );
          })
        )}
      </g>

      <ReadoutBand
        cost={current.cost}
        note={current.note}
        tone={palette[current.tone]}
        top={512}
      />
    </Stage>
  );
}

/* ----------------------------------------------------------------- scene 3 */

const SITES = ['eu-west', 'us-east', 'ap-south'];

function ActiveActiveScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const FAILS = 6.5;
  const failed = seconds >= FAILS;
  const lit = beat(frame, FAILS, 0, 14);

  const siteX = (i: number) => 268 + i * 372;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 22} size={FONT.heading} color={palette.textMuted}>
        {'Active-active: every region serves its own users'}
      </Label>

      <Client x={CONTENT.centreX} y={132} width={220} height={62} />
      <Label x={500} y={138} size={16} color={palette.textMuted} anchor="end">
        {'users, routed by region'}
      </Label>

      {SITES.map((site, i) => {
        const gone = failed && i === 2;
        const tone = gone ? palette.danger : palette.compute;
        return (
          <g key={site}>
            <Arrow
              from={{ x: CONTENT.centreX + (i - 1) * 96, y: 164 }}
              to={{ x: siteX(i), y: 222 }}
              color={gone ? palette.danger : palette.client}
              width={2.2}
              progress={gone ? 0.55 : 1}
            />
            <Region x={siteX(i) - 150} y={236} width={300} height={190} color={tone} />
            <Server x={siteX(i)} y={276} width={150} height={64} />
            <Database x={siteX(i)} y={368} width={150} height={56} />
            <Label x={siteX(i)} y={452} size={17} weight={650} color={tone}>
              {site}
            </Label>
            <text
              x={siteX(i)}
              y={414}
              textAnchor="middle"
              fontSize={22}
              fontWeight={700}
              fill={gone ? palette.danger : palette.ok}
              style={{ fontFamily: MONO_STACK }}
            >
              {gone ? '0%' : failed ? '50%' : '33%'}
            </text>
            {gone ? (
              <path
                d={`M ${siteX(i) - 150} 236 l 300 190 M ${siteX(i) + 150} 236 l -300 190`}
                stroke={palette.danger}
                strokeWidth={3.2}
                strokeLinecap="round"
                opacity={lit}
              />
            ) : null}
          </g>
        );
      })}

      <ReadoutBand
        cost={failed ? 'one third of users' : 'every site serves'}
        note={
          failed
            ? [
                'A failure costs one region\u2019s share, for as long as routing takes to notice \u2014',
                'and every survivor has to be holding that share as headroom.',
              ]
            : [
                'The full stack in every region, each serving the users nearest it.',
                'Reads are the easy half of this.',
              ]
        }
        tone={failed ? palette.danger : palette.ok}
        top={498}
      />
    </Stage>
  );
}

/* ----------------------------------------------------------------- scene 4 */

const WRITE_ANSWERS = [
  {
    title: 'One write region',
    cost: 'a round trip on every write',
    lines: ['Reads local everywhere.', 'One source of truth,', 'one ordering.'],
    verdict: 'usually right when reads dominate',
    tone: 'client' as const,
  },
  {
    title: 'Partitioned writes',
    cost: 'routing, and moving a record is real work',
    lines: ['Each record has a', 'home region that owns', 'its writes.'],
    verdict: 'no conflicts, and what residency needs',
    tone: 'compute' as const,
  },
  {
    title: 'Writes anywhere',
    cost: 'a conflict rule for every type you store',
    lines: ['Two regions may write', 'the same record, and', 'something must resolve it.'],
    verdict: 'last-write-wins loses writes silently',
    tone: 'edge' as const,
  },
];

function WriteAnswersScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const focus = seconds >= 13 ? 2 : seconds >= 6.5 ? 1 : 0;
  const CARD_W = 362;
  const cardX = (i: number) => CONTENT.left + i * (CARD_W + 33);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 22} size={FONT.heading} color={palette.textMuted}>
        {'Three honest answers for the write path'}
      </Label>

      {WRITE_ANSWERS.map((answerSpec, i) => {
        const answer = { ...answerSpec, tone: palette[answerSpec.tone] };
        const on = focus === i;
        return (
          <g key={answer.title} opacity={on ? 1 : 0.46}>
            <rect
              x={cardX(i)}
              y={110}
              width={CARD_W}
              height={330}
              rx={12}
              fill={withAlpha(answer.tone, on ? 0.1 : 0.05)}
              stroke={answer.tone}
              strokeWidth={on ? 2.2 : 1.4}
            />
            <Label x={cardX(i) + CARD_W / 2} y={150} size={21} weight={650} color={answer.tone}>
              {answer.title}
            </Label>

            {/* Two regions and a write, drawn differently in each card. */}
            <Region x={cardX(i) + 40} y={226} width={128} height={112} color={answer.tone} />
            <Region x={cardX(i) + 194} y={226} width={128} height={112} color={answer.tone} />
            <Label x={cardX(i) + 104} y={212} size={15} color={palette.textMuted}>
              {'region A'}
            </Label>
            <Label x={cardX(i) + 258} y={212} size={15} color={palette.textMuted}>
              {'region B'}
            </Label>
            <Database x={cardX(i) + 104} y={258} width={92} height={54} />
            <Database x={cardX(i) + 258} y={258} width={92} height={54} />
            {i === 0 ? (
              <Arrow
                from={{ x: cardX(i) + 258, y: 302 }}
                to={{ x: cardX(i) + 150, y: 302 }}
                color={answer.tone}
                width={2.2}
                label="write"
                labelOffset={24}
              />
            ) : null}
            {i === 1 ? (
              <g>
                <Label x={cardX(i) + 104} y={316} size={15} color={palette.ok}>
                  {'owns a-m'}
                </Label>
                <Label x={cardX(i) + 258} y={316} size={15} color={palette.ok}>
                  {'owns n-z'}
                </Label>
              </g>
            ) : null}
            {i === 2 ? (
              <g>
                <Arrow
                  from={{ x: cardX(i) + 150, y: 302 }}
                  to={{ x: cardX(i) + 212, y: 302 }}
                  color={palette.danger}
                  width={2}
                />
                <Arrow
                  from={{ x: cardX(i) + 312, y: 302 }}
                  to={{ x: cardX(i) + 250, y: 302 }}
                  color={palette.danger}
                  width={2}
                />
                <Label x={cardX(i) + CARD_W / 2} y={328} size={15} weight={650} color={palette.danger}>
                  {'same record'}
                </Label>
              </g>
            ) : null}

            <Label x={cardX(i) + CARD_W / 2} y={376} size={16} color={palette.text}>
              {answer.cost}
            </Label>
            <Label
              x={cardX(i) + CARD_W / 2}
              y={414}
              size={16}
              weight={650}
              color={on ? palette.text : palette.textMuted}
            >
              {answer.verdict}
            </Label>
          </g>
        );
      })}

      <ReadoutBand
        cost={['forwarded', 'by owner', 'resolved'][focus] ?? 'forwarded'}
        note={
          [
            [
              'Active-active for reads and active-passive for writes.',
              'Far more common than the name suggests.',
            ],
            [
              'Two regions never own the same row, so there is nothing to merge \u2014',
              'and a user\u2019s writes have to reach their home region.',
            ],
            [
              'Last-write-wins is fine for a presence marker and wrong for a balance.',
              'The failure is silent: no error, just the other write gone.',
            ],
          ][focus] ?? []
        }
        tone={palette[WRITE_ANSWERS[focus]?.tone ?? 'text']}
        top={462}
      />
    </Stage>
  );
}

/* ----------------------------------------------------------------- scene 5 */

function FailoverScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const LOSS = 6.5;
  const phase: 'routing' | 'loss' = seconds >= LOSS ? 'loss' : 'routing';

  const BAR_X = 282;
  const SCALE = 2.6; // pixels per second of recovery

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 22} size={FONT.heading} color={palette.textMuted}>
        {'Failover is a routing change'}
      </Label>

      <g opacity={phase === 'routing' ? 1 : 0.5}>
        {[
          { name: 'DNS', seconds: 180, note: 'bounded by a time-to-live you only partly control', tone: palette.warn },
          { name: 'Anycast', seconds: 12, note: 'withdraw a route; nothing was cached', tone: palette.ok },
        ].map((row, i) => (
          <g key={row.name}>
            <Label x={BAR_X - 20} y={156 + i * 82} size={19} weight={650} color={row.tone} anchor="end">
              {row.name}
            </Label>
            <rect
              x={BAR_X}
              y={128 + i * 82}
              width={Math.max(34, row.seconds * SCALE)}
              height={42}
              rx={6}
              fill={withAlpha(row.tone, 0.3)}
              stroke={row.tone}
              strokeWidth={1.6}
            />
            <text
              x={BAR_X + Math.max(34, row.seconds * SCALE) + 16}
              y={156 + i * 82}
              fontSize={19}
              fontWeight={700}
              fill={row.tone}
              style={{ fontFamily: MONO_STACK }}
            >
              {row.seconds >= 60 ? `${row.seconds / 60} min` : `${row.seconds} s`}
            </text>
            <Label x={BAR_X} y={190 + i * 82} size={15} color={palette.text} anchor="start">
              {row.note}
            </Label>
          </g>
        ))}
        <Label x={CONTENT.centreX} y={300} size={16} color={palette.textMuted}>
          {'and detection sits in front of both \u2014 too slow leaves users on a dead region, too eager fails over on a blip'}
        </Label>
      </g>

      <g opacity={phase === 'loss' ? 1 : 0.42}>
        {[
          {
            title: 'In-flight work',
            body: 'Requests being served, queued work not replicated, jobs mid-run.',
            figure: 'invisible if idempotent',
          },
          {
            title: 'Writes accepted just before',
            body: 'The last few seconds, committed and not yet shipped.',
            figure: 'specific rows, and somebody will ask',
          },
        ].map((card, i) => (
          <g key={card.title}>
            <rect
              x={CONTENT.left + i * 592}
              y={326}
              width={560}
              height={134}
              rx={10}
              fill={withAlpha(palette.danger, 0.07)}
              stroke={palette.danger}
              strokeWidth={1.6}
            />
            <Label x={CONTENT.left + i * 592 + 280} y={360} size={19} weight={650} color={palette.danger}>
              {card.title}
            </Label>
            <Label x={CONTENT.left + i * 592 + 280} y={396} size={16} color={palette.text}>
              {card.body}
            </Label>
            <Label x={CONTENT.left + i * 592 + 280} y={432} size={16} weight={650} color={palette.textMuted}>
              {card.figure}
            </Label>
          </g>
        ))}
      </g>

      <ReadoutBand
        cost={phase === 'loss' ? 'what the loss costs' : 'minutes, or seconds'}
        note={
          phase === 'loss'
            ? [
                'Knowing which writes were lost is worth more during an incident',
                'than shaving a second off the replication lag.',
              ]
            : [
                'A short time-to-live shortens failover and raises the lookup rate.',
                'Anycast is faster, and gives you less control over where a user lands.',
              ]
        }
        tone={phase === 'loss' ? palette.danger : palette.warn}
        top={478}
      />
    </Stage>
  );
}

/* ----------------------------------------------------------------- scene 6 */

function SplitBrainScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const QUESTION = 6;
  const question = beat(frame, QUESTION, 0, 18);
  const diagramLit = seconds >= QUESTION ? 0.5 : 1;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 22} size={FONT.heading} color={palette.textMuted}>
        {'Worse than an outage: both regions in charge'}
      </Label>

      <g opacity={diagramLit}>
        {[0, 1].map((i) => (
          <g key={i}>
            <Region x={i === 0 ? 248 : 736} y={196} width={296} height={196} color={palette.danger} />
            <Server x={i === 0 ? 396 : 884} y={232} width={150} height={64} />
            <Database x={i === 0 ? 396 : 884} y={324} width={150} height={56} label="accepting writes" />
            <Label x={i === 0 ? 396 : 884} y={424} size={17} weight={650} color={palette.danger}>
              {i === 0 ? 'the original' : 'the standby, promoted itself'}
            </Label>
          </g>
        ))}
        <path
          d="M 640 150 L 640 420"
          stroke={palette.danger}
          strokeWidth={2.4}
          strokeDasharray="10 7"
        />
        <Label x={640} y={140} size={17} weight={650} color={palette.danger}>
          {'the network between them failed'}
        </Label>
        <Label x={640} y={458} size={17} weight={650} color={palette.danger}>
          {'two divergent sources of truth'}
        </Label>
        <Label x={640} y={484} size={16} color={palette.text}>
          {'harder to repair than an outage \u2014 arbitrate promotion with a quorum'}
        </Label>
      </g>

      <g opacity={0.3 + 0.7 * question}>
        <Label x={CONTENT.centreX} y={524} size={FONT.heading} color={palette.accent}>
          {'The question to ask'}
        </Label>
        <Caption
          x={CONTENT.centreX}
          y={570}
          lines={['Which of the three are we buying, and what is the write path?']}
          size={28}
          color={palette.text}
        />
      </g>
    </Stage>
  );
}

export default function MultiRegion() {
  return (
    <LessonVideo title={title} eyebrow="Scaling Compute" cues={cues}>
      <Scene from={2.4} durationInSeconds={24.6} name="three-reasons">
        <ThreeReasonsScene />
      </Scene>

      <Scene from={27} durationInSeconds={26} name="active-passive">
        <ActivePassiveScene />
      </Scene>

      <Scene from={53} durationInSeconds={13} name="active-active">
        <ActiveActiveScene />
      </Scene>

      <Scene from={66} durationInSeconds={19.5} name="write-answers">
        <WriteAnswersScene />
      </Scene>

      <Scene from={85.5} durationInSeconds={13} name="failover">
        <FailoverScene />
      </Scene>

      <Scene from={98.5} durationInSeconds={13.7} name="split-brain">
        <SplitBrainScene />
      </Scene>
    </LessonVideo>
  );
}
