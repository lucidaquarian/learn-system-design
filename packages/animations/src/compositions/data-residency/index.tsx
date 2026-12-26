import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  FONT,
  Label,
  Region,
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

export const title = 'Data Residency and Compliance Boundaries';
export const durationInFrames = narrationDuration(cues);
export { cues };

const beat = (frame: number, at: number, rest = 0.45, duration = 15) =>
  heldEmphasis(frame, at * FPS, rest, duration);

const stepAt = (frame: number, at: readonly number[]) => {
  const seconds = frame / FPS;
  let step = 0;
  at.forEach((t, i) => {
    if (seconds >= t) step = i;
  });
  return step;
};

function ReadoutBand({ y, text, tone }: { y: number; text: string; tone?: string }) {
  const palette = usePalette();
  return (
    <g>
      <rect
        x={90}
        y={y}
        width={1100}
        height={54}
        rx={9}
        fill={palette.surface}
        stroke={tone ?? palette.border}
        strokeWidth={1.4}
      />
      <Label x={CONTENT.centreX} y={y + 27} size={19} color={tone ?? palette.text}>
        {text}
      </Label>
    </g>
  );
}

/* ------------------------------------------------------------------ scene 1 */

function TradeoffScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const step = stepAt(frame, [0, 6.6, 13.1]);

  const SIDES = [
    {
      head: 'Cheap, fast, global',
      lines: ['one store, one index,', 'one analytics warehouse,', 'one place to look'],
      tone: palette.ok,
      x: 110,
    },
    {
      head: 'Provably in region',
      lines: ['a stack per region, and an', 'answer for every path by', 'which a byte could leave'],
      tone: palette.route,
      x: 680,
    },
  ];

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 12} size={FONT.heading} color={palette.textMuted}>
        {'The trade this lesson is about'}
      </Label>

      {SIDES.map((side) => (
        <g key={side.head}>
          <rect
            x={side.x}
            y={118}
            width={490}
            height={168}
            rx={11}
            fill={withAlpha(side.tone, 0.1)}
            stroke={side.tone}
            strokeWidth={1.8}
          />
          <Label x={side.x + 24} y={152} size={22} weight={700} anchor="start" color={side.tone}>
            {side.head}
          </Label>
          <Caption
            x={side.x + 24}
            y={186}
            lines={[...side.lines]}
            size={17}
            anchor="start"
            color={palette.text}
            lineHeight={1.5}
          />
        </g>
      ))}
      <Label
        x={CONTENT.centreX}
        y={204}
        size={19}
        weight={700}
        color={step >= 1 ? palette.danger : palette.textMuted}
      >
        {step >= 1 ? 'not both' : 'or'}
      </Label>

      {/* How much of the estate the rule actually covers. */}
      <Label
        x={110}
        y={366}
        size={18}
        weight={600}
        anchor="start"
        color={step >= 2 ? palette.accent : palette.textMuted}
      >
        {'All the data in the product'}
      </Label>
      <rect
        x={110}
        y={384}
        width={1060}
        height={62}
        rx={8}
        fill={step >= 2 ? withAlpha(palette.warn, 0.14) : palette.surface}
        stroke={step >= 2 ? palette.warn : palette.border}
        strokeWidth={1.6}
      />
      <rect
        x={110}
        y={384}
        width={1060 * 0.14}
        height={62}
        rx={8}
        fill={withAlpha(palette.route, 0.4)}
        stroke={palette.route}
        strokeWidth={1.8}
      />
      <Label x={184} y={415} size={17} weight={700} color={palette.text}>
        {'14%'}
      </Label>
      <Label
        x={300}
        y={415}
        size={17}
        anchor="start"
        color={step >= 2 ? palette.warn : palette.textMuted}
      >
        {step >= 2
          ? 'treated as if the rule covered it, because nobody classified anything'
          : 'the rest: catalogues, flags, configuration, aggregates'}
      </Label>
      <Label x={110} y={468} size={15} anchor="start" color={palette.route}>
        {'what the obligation actually names'}
      </Label>

      <ReadoutBand
        y={512}
        text={
          [
            'A system that is cheap, fast and global, or one that can prove where every byte has been.',
            'Both at full strength is not on offer, and that is not the mistake teams make.',
            'The mistake is paying the regional price on all of it, when the rule names a fraction.',
          ][step] as string
        }
        tone={step >= 2 ? palette.warn : undefined}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2 */

const BANDS = [
  {
    n: 'Band 1',
    head: 'Must stay in region',
    examples: ['customer records', 'health notes', 'payment details'],
  },
  {
    n: 'Band 2',
    head: 'Derived, and still identifies someone',
    examples: ['a search index of names', 'analytics keyed by account', 'a cached user profile'],
  },
  {
    n: 'Band 3',
    head: 'Nobody in it, so it can be global',
    examples: ['the product catalogue', 'feature flags', 'aggregate counters'],
  },
] as const;

function ClassifyScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const step = stepAt(frame, [0, 6.5, 13, 19.5]);

  const tones = [palette.route, palette.warn, palette.ok];
  const lit = (i: number) => (step === 0 ? i === 0 : step === 1 || step === 2 ? i === 1 : i === 2);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 12} size={FONT.heading} color={palette.textMuted}>
        {'Classify before you partition'}
      </Label>

      {BANDS.map((band, i) => {
        const y = 120 + i * 138;
        const tone = tones[i] as string;
        const on = lit(i);
        return (
          <g key={band.n} opacity={on ? 1 : 0.44}>
            <rect
              x={100}
              y={y}
              width={1090}
              height={122}
              rx={11}
              fill={on ? withAlpha(tone, 0.12) : palette.surface}
              stroke={on ? tone : palette.border}
              strokeWidth={on ? 2 : 1.4}
            />
            <Label x={126} y={y + 34} size={16} weight={700} anchor="start" color={tone} mono>
              {band.n}
            </Label>
            <Label x={126} y={y + 62} size={21} weight={600} anchor="start" color={palette.text}>
              {band.head}
            </Label>
            {band.examples.map((example, j) => (
              <g key={example}>
                <rect
                  x={520 + j * 222}
                  y={y + 44}
                  width={206}
                  height={40}
                  rx={7}
                  fill={withAlpha(tone, 0.14)}
                  stroke={tone}
                  strokeWidth={1.3}
                />
                <Label x={623 + j * 222} y={y + 64} size={15} color={palette.text}>
                  {example}
                </Label>
              </g>
            ))}
          </g>
        );
      })}

      {/* Where band two comes from. */}
      {[0, 1, 2].map((j) => (
        <Arrow
          key={j}
          from={{ x: 623 + j * 222, y: 206 }}
          to={{ x: 623 + j * 222, y: 296 }}
          color={palette.warn}
          width={1.6}
          opacity={step >= 1 ? 0.9 : 0.3}
        />
      ))}
      <Label
        x={1172}
        y={366}
        size={15}
        anchor="end"
        color={step === 2 ? palette.warn : palette.textMuted}
        opacity={step >= 1 ? 1 : 0.4}
      >
        {'the obligation follows the information, not the table'}
      </Label>

      <ReadoutBand
        y={542}
        text={
          [
            'Band one is the identified personal data the rule names, and only that.',
            'Band two is every copy derived from band one that can still single someone out.',
            'A derived copy in another region is the same disclosure as the original.',
            'Band three has no person in it at all, so none of the expensive design applies.',
          ][step] as string
        }
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3 */

const CROSSINGS = [
  {
    bad: 'a transaction across two regions',
    good: 'an async message carrying identifiers',
    at: 2,
  },
  { bad: 'one search index over everyone', good: 'an index per region', at: 3 },
  { bad: 'a global analytics table', good: 'a global index over band three only', at: 4 },
] as const;

function PartitionScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const step = stepAt(frame, [0, 6.5, 13, 19.5, 26]);

  const regionStack = (x: number, name: string, colour: string) => (
    <g>
      <Region x={x} y={272} width={290} height={192} color={colour} solid />
      <Label x={x + 20} y={294} size={14} weight={600} anchor="start" color={colour}>
        {name}
      </Label>
      <rect
        x={x + 34}
        y={312}
        width={222}
        height={48}
        rx={7}
        fill={withAlpha(palette.compute, 0.18)}
        stroke={palette.compute}
        strokeWidth={1.5}
      />
      <Label x={x + 145} y={336} size={16} color={palette.text}>
        {'the stack'}
      </Label>
      <rect
        x={x + 34}
        y={378}
        width={222}
        height={62}
        rx={7}
        fill={withAlpha(palette.data, 0.18)}
        stroke={palette.data}
        strokeWidth={1.5}
      />
      <Caption
        x={x + 145}
        y={400}
        lines={['band one and two', 'for these accounts']}
        size={14}
        color={palette.text}
        lineHeight={1.5}
      />
    </g>
  );

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 12} size={FONT.heading} color={palette.textMuted}>
        {'A stack per region, and one table that is not in any of them'}
      </Label>

      {/* The one piece of per-account state that has to be everywhere. */}
      <rect
        x={420}
        y={110}
        width={440}
        height={142}
        rx={11}
        fill={step >= 1 ? withAlpha(palette.accent, 0.1) : palette.surface}
        stroke={step >= 1 ? palette.accent : palette.border}
        strokeWidth={step >= 1 ? 2 : 1.4}
      />
      <Label
        x={444}
        y={138}
        size={17}
        weight={700}
        anchor="start"
        color={step >= 1 ? palette.accent : palette.text}
      >
        {'Routing lookup, global'}
      </Label>
      {['acct_8821 -> eu-central', 'acct_9104 -> us-east', 'acct_3307 -> eu-central'].map(
        (row, i) => (
          <Label
            key={row}
            x={444}
            y={170 + i * 26}
            size={16}
            anchor="start"
            color={palette.text}
            mono
            opacity={step >= 1 ? 1 : 0.5}
          >
            {row}
          </Label>
        ),
      )}
      <Label
        x={CONTENT.centreX}
        y={270}
        size={14}
        color={step === 1 ? palette.accent : palette.textMuted}
      >
        {'an account and a region, and nothing else'}
      </Label>

      {regionStack(100, 'eu-central', palette.route)}
      {regionStack(890, 'us-east', palette.edge)}
      <Arrow from={{ x: 436, y: 240 }} to={{ x: 300, y: 268 }} color={palette.route} width={1.6} />
      <Arrow from={{ x: 844, y: 240 }} to={{ x: 980, y: 268 }} color={palette.edge} width={1.6} />

      {/* What is and is not allowed to cross. */}
      <Label
        x={CONTENT.centreX}
        y={290}
        size={15}
        weight={600}
        color={step >= 2 ? palette.text : palette.textMuted}
      >
        {'What crosses the boundary'}
      </Label>
      {CROSSINGS.map((row, i) => {
        const y = 306 + i * 54;
        const on = step === row.at;
        const done = step > row.at;
        return (
          <g key={row.bad} opacity={on || done ? 1 : 0.4}>
            <Label
              x={420}
              y={y + 12}
              size={14}
              anchor="start"
              color={on || done ? palette.danger : palette.textMuted}
            >
              {row.bad}
            </Label>
            <line
              x1={418}
              y1={y + 12}
              x2={418 + (on || done ? 7 * row.bad.length : 0)}
              y2={y + 12}
              stroke={palette.danger}
              strokeWidth={1.4}
            />
            <Label
              x={420}
              y={y + 34}
              size={14}
              anchor="start"
              color={on || done ? palette.ok : palette.textMuted}
            >
              {row.good}
            </Label>
          </g>
        );
      })}

      <ReadoutBand
        y={492}
        text={
          [
            'Each request is routed to the region that holds its subject, before anything else happens.',
            'The lookup has to answer before the user is known, so it is the one globally replicated table.',
            'A write that must be atomic across two regions is designed away, not handled.',
            'One index over all customers is a copy of band one in whichever region hosts it.',
            'So index per region, or index only band three and resolve the match in region.',
          ][step] as string
        }
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4 */

const COPIES = [
  'a read replica',
  'the search index',
  'a cache',
  'the warehouse',
  'application logs',
  'an immutable backup',
] as const;

function ErasureScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const step = stepAt(frame, [0, 6.5, 13, 19.5]);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 12} size={FONT.heading} color={palette.textMuted}>
        {'Erase me, and everything derived from me'}
      </Label>

      <rect
        x={100}
        y={120}
        width={250}
        height={128}
        rx={11}
        fill={withAlpha(palette.ok, 0.12)}
        stroke={palette.ok}
        strokeWidth={1.8}
      />
      <Label x={225} y={154} size={19} weight={700} color={palette.text}>
        {'The rows'}
      </Label>
      <Caption
        x={225}
        y={184}
        lines={['one delete statement,', 'and genuinely done']}
        size={16}
        color={palette.text}
        lineHeight={1.5}
      />

      {COPIES.map((copy, i) => {
        const col = i % 3;
        const row = Math.floor(i / 3);
        const x = 400 + col * 266;
        const y = 120 + row * 68;
        const hard = i === COPIES.length - 1;
        return (
          <g key={copy} opacity={step >= 1 ? 1 : 0.35}>
            <rect
              x={x}
              y={y}
              width={248}
              height={56}
              rx={8}
              fill={step >= 1 ? withAlpha(palette.danger, 0.1) : palette.surface}
              stroke={step >= 1 ? palette.danger : palette.border}
              strokeWidth={hard && step >= 1 ? 2 : 1.4}
            />
            <Label x={x + 124} y={hard ? y + 22 : y + 30} size={16} color={palette.text}>
              {copy}
            </Label>
            {hard ? (
              <Label x={x + 124} y={y + 42} size={13} color={palette.danger}>
                {'retained for months, by another rule'}
              </Label>
            ) : null}
          </g>
        );
      })}

      {/* Two honest answers, and one that is not. */}
      {[
        {
          head: 'Track every copy',
          lines: [
            'Maintain a map of where the',
            'information flows, and delete',
            'from each. Permanent work.',
          ],
          tone: palette.ok,
          x: 100,
        },
        {
          head: 'Crypto-shred',
          lines: [
            'A key per subject. Erase by',
            'destroying the key, and the',
            'backup becomes unreadable.',
          ],
          tone: palette.ok,
          x: 650,
        },
      ].map((card) => (
        <g key={card.head} opacity={step === 2 ? 1 : 0.45}>
          <rect
            x={card.x}
            y={280}
            width={540}
            height={142}
            rx={11}
            fill={step === 2 ? withAlpha(card.tone, 0.1) : palette.surface}
            stroke={step === 2 ? card.tone : palette.border}
            strokeWidth={step === 2 ? 2 : 1.4}
          />
          <Label
            x={card.x + 24}
            y={312}
            size={21}
            weight={700}
            anchor="start"
            color={step === 2 ? card.tone : palette.text}
          >
            {card.head}
          </Label>
          <Caption
            x={card.x + 24}
            y={344}
            lines={[...card.lines]}
            size={16}
            anchor="start"
            color={palette.text}
            lineHeight={1.5}
          />
        </g>
      ))}

      <g opacity={step === 3 ? 1 : 0.4}>
        <rect
          x={100}
          y={440}
          width={1090}
          height={72}
          rx={10}
          fill={step === 3 ? withAlpha(palette.danger, 0.12) : palette.surface}
          stroke={step === 3 ? palette.danger : palette.border}
          strokeWidth={step === 3 ? 2 : 1.4}
          strokeDasharray="8 7"
        />
        <Label x={128} y={466} size={18} weight={700} anchor="start" color={palette.danger}>
          {'And one that only looks honest'}
        </Label>
        <Label x={128} y={492} size={17} anchor="start" color={palette.text}>
          {'deleted_at set, data still present: hidden from the application, not erased'}
        </Label>
      </g>

      <Label x={CONTENT.centreX} y={548} size={18} color={palette.textMuted}>
        {
          [
            'The rows are the easy part, and they are where most deletion work stops.',
            'Everything downstream holds a copy, and the backup is immutable on purpose.',
            'Only one of these gives a defensible answer about a backup you cannot rewrite.',
            'It may satisfy the product requirement. It does not satisfy the legal one.',
          ][step] as string
        }
      </Label>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5 */

function ParameterScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const step = stepAt(frame, [0, 6.5]);
  const closing = beat(frame, 6.5, 0.3, 16);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 12} size={FONT.heading} color={palette.textMuted}>
        {'So the next jurisdiction is configuration'}
      </Label>

      <rect
        x={100}
        y={118}
        width={380}
        height={204}
        rx={11}
        fill={palette.surface}
        stroke={palette.accent}
        strokeWidth={1.6}
      />
      <Label x={124} y={148} size={16} weight={600} anchor="start" color={palette.accent}>
        {'One list, read by everything'}
      </Label>
      {['regions:', '  - eu-central', '  - us-east', '  - ap-south'].map((line, i) => (
        <Label
          key={line}
          x={124}
          y={180 + i * 30}
          size={18}
          anchor="start"
          color={i === 3 ? palette.ok : palette.text}
          mono
        >
          {line}
        </Label>
      ))}
      <Label x={124} y={304} size={14} anchor="start" color={palette.textMuted}>
        {'never a branch that names one'}
      </Label>

      {['eu-central', 'us-east', 'ap-south'].map((name, i) => {
        const x = 530 + i * 226;
        const fresh = i === 2;
        return (
          <g key={name}>
            <rect
              x={x}
              y={118}
              width={200}
              height={204}
              rx={11}
              fill={fresh ? withAlpha(palette.ok, 0.08) : palette.surface}
              stroke={fresh ? palette.ok : palette.border}
              strokeWidth={1.6}
              strokeDasharray={fresh ? undefined : undefined}
            />
            <Label
              x={x + 100}
              y={148}
              size={16}
              weight={700}
              color={fresh ? palette.ok : palette.text}
            >
              {name}
            </Label>
            {['the stack', 'its stores', 'its index'].map((part, j) => (
              <g key={part}>
                <rect
                  x={x + 20}
                  y={170 + j * 48}
                  width={160}
                  height={38}
                  rx={6}
                  fill={withAlpha(j === 1 ? palette.data : palette.compute, 0.16)}
                  stroke={j === 1 ? palette.data : palette.compute}
                  strokeWidth={1.3}
                />
                <Label x={x + 100} y={189 + j * 48} size={14} color={palette.text}>
                  {part}
                </Label>
              </g>
            ))}
            {fresh ? (
              <Label x={x + 100} y={340} size={14} color={palette.ok}>
                {'added by configuration'}
              </Label>
            ) : null}
          </g>
        );
      })}

      {/* The two that resist. Body lines are one unwrapped line in a 540-wide
          panel inset 24 each side, so 492px: about 68 characters at 15px. */}
      {[
        {
          head: 'Different in kind',
          body: 'processed only by staff in-country, or on a local entity’s hardware',
        },
        {
          head: 'Physics',
          body: 'a design that quietly needs a fast cross-region call will be found out',
        },
      ].map((caveat, i) => (
        <g key={caveat.head} opacity={step >= 1 ? 1 : 0.4}>
          <rect
            x={100 + i * 560}
            y={372}
            width={540}
            height={84}
            rx={10}
            fill={palette.surface}
            stroke={step >= 1 ? palette.warn : palette.border}
            strokeWidth={1.5}
          />
          <Label
            x={124 + i * 560}
            y={400}
            size={17}
            weight={700}
            anchor="start"
            color={palette.warn}
          >
            {caveat.head}
          </Label>
          <Label x={124 + i * 560} y={428} size={15} anchor="start" color={palette.text}>
            {caveat.body}
          </Label>
        </g>
      ))}

      <Label
        x={CONTENT.centreX}
        y={498}
        size={24}
        weight={600}
        color={palette.text}
        opacity={0.3 + 0.7 * closing}
      >
        {'Residency is a data-flow problem in a legal costume.'}
      </Label>
      <Label
        x={CONTENT.centreX}
        y={538}
        size={24}
        weight={600}
        color={palette.accent}
        opacity={0.2 + 0.8 * closing}
      >
        {'Know what each piece is and every path it leaves by, and the architecture follows.'}
      </Label>
    </Stage>
  );
}

export default function DataResidency() {
  return (
    <LessonVideo title={title} eyebrow="Security and Tenancy" cues={cues}>
      <Scene from={2.4} durationInSeconds={19.6} name="the-trade">
        <TradeoffScene />
      </Scene>

      <Scene from={22} durationInSeconds={26} name="classify">
        <ClassifyScene />
      </Scene>

      <Scene from={48} durationInSeconds={32.5} name="partition">
        <PartitionScene />
      </Scene>

      <Scene from={80.5} durationInSeconds={26} name="erasure">
        <ErasureScene />
      </Scene>

      <Scene from={106.5} durationInSeconds={13.7} name="parameter">
        <ParameterScene />
      </Scene>
    </LessonVideo>
  );
}
