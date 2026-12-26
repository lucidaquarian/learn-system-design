import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  Client,
  FONT,
  Label,
  MONO_STACK,
  Server,
  Stage,
  heldEmphasis,
  interpolate,
  usePalette,
  withAlpha,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CONTENT, FPS, HEIGHT, WIDTH } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Evaluation and Guardrails as System Design';
export const durationInFrames = narrationDuration(cues);
export { cues };

const beat = (frame: number, at: number, rest = 0.45, duration = 16) =>
  heldEmphasis(frame, at * FPS, rest, duration);

/* ------------------------------------------------------------------ scene 1 */

function NoEqualityScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const CORRECT = 6.1;
  const ANATOMY = 12.6;

  const correct = beat(frame, CORRECT, 0.45, 18);
  const anatomy = beat(frame, ANATOMY, 0.3, 20);

  const ANSWERS = [
    'Restart the service, then re-run the migration.',
    'Re-run the migration after a restart.',
    'You need a restart first; the migration then succeeds.',
  ];

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 16} size={FONT.heading} color={palette.textMuted}>
        {'One input, three answers, all of them right'}
      </Label>

      <rect
        x={CONTENT.left}
        y={150}
        width={196}
        height={62}
        rx={8}
        fill={withAlpha(palette.client, 0.5)}
        stroke={palette.client}
        strokeWidth={1.4}
      />
      <Label x={CONTENT.left + 98} y={181} size={17}>
        {'the same input'}
      </Label>
      <Arrow from={{ x: CONTENT.left + 196, y: 181 }} to={{ x: CONTENT.left + 236, y: 181 }} color={palette.textMuted} width={1.6} />

      {ANSWERS.map((answer, i) => (
        <g key={answer}>
          <rect
            x={CONTENT.left + 244}
            y={150 + i * 74}
            width={640}
            height={54}
            rx={8}
            fill={palette.surface}
            stroke={palette.border}
            strokeWidth={1.3}
          />
          <Label x={CONTENT.left + 268} y={177 + i * 74} size={17} anchor="start" color={palette.text}>
            {answer}
          </Label>
          <Label
            x={CONTENT.left + 904}
            y={177 + i * 74}
            size={18}
            anchor="start"
            color={palette.ok}
            opacity={0.3 + 0.7 * correct}
          >
            {'correct'}
          </Label>
        </g>
      ))}

      <text
        x={CONTENT.left}
        y={400}
        fontSize={23}
        fontWeight={700}
        fill={palette.danger}
        style={{ fontFamily: MONO_STACK, textDecoration: 'line-through' }}
      >
        {'assert response == expected'}
      </text>
      <Label x={CONTENT.left + 420} y={393} size={18} anchor="start" color={palette.textMuted}>
        {'fails on all three, and tells you nothing'}
      </Label>

      {/* What replaces it. */}
      <g opacity={0.45 + 0.55 * anatomy}>
        {[
          { label: 'an input', note: 'a real question, from a real failure', tone: palette.client },
          { label: 'criteria', note: 'what a good answer must do, not say', tone: palette.data },
          { label: 'a grader', note: 'decides whether it did', tone: palette.ok },
        ].map((part, i) => {
          const w = 328;
          const x = CONTENT.left + i * (w + 24);
          return (
            <g key={part.label}>
              <rect
                x={x}
                y={444}
                width={w}
                height={104}
                rx={12}
                fill={palette.surface}
                stroke={part.tone}
                strokeWidth={1.6}
              />
              <Label x={x + w / 2} y={482} size={21} weight={650} color={part.tone}>
                {part.label}
              </Label>
              <Label x={x + w / 2} y={514} size={16} color={palette.textMuted}>
                {part.note}
              </Label>
              {i < 2 ? (
                <Label x={x + w + 12} y={496} size={24} color={palette.textMuted}>
                  {'+'}
                </Label>
              ) : null}
            </g>
          );
        })}
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2 */

const GRADERS = [
  { label: 'Schema or structural check', note: 'deterministic, instant, free', cost: 0.06, tone: 'ok' as const },
  { label: 'Assert on the required fact', note: 'deterministic; ignores phrasing', cost: 0.14, tone: 'ok' as const },
  { label: 'Keyword or pattern match', note: 'cheap, and brittle on paraphrase', cost: 0.3, tone: 'warn' as const },
  { label: 'A model as judge', note: 'costly, and itself needs validating against humans', cost: 1, tone: 'danger' as const },
];

function GradersScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const JUDGE = 6.5;
  const ASSET = 13.0;

  const judge = beat(frame, JUDGE, 0.45, 18);
  const asset = beat(frame, ASSET, 0.3, 20);

  // Written as two lines each rather than sliced, so no word is cut in half.
  const ENTRIES: readonly (readonly [string, string])[] = [
    ['the ticket where it invented', 'a refund policy'],
    ['the question that retrieved nothing', 'and it answered anyway'],
    ['the paraphrase that broke', 'retrieval entirely'],
    ['the negated question', 'from the cache incident'],
  ];
  const grown = interpolate(frame, [ASSET * FPS, (ASSET + 3.4) * FPS], [1, ENTRIES.length + 1]);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 16} size={FONT.heading} color={palette.textMuted}>
        {'The cheapest grader that can see the failure'}
      </Label>

      {GRADERS.map((g, i) => {
        const y = 142 + i * 86;
        const lit = i === 3 ? 0.45 + 0.55 * judge : 1;
        return (
          <g key={g.label} opacity={lit}>
            <rect
              x={CONTENT.left}
              y={y}
              width={636}
              height={68}
              rx={10}
              fill={palette.surface}
              stroke={palette[g.tone]}
              strokeWidth={1.5}
            />
            <Label x={CONTENT.left + 24} y={y + 28} size={19} anchor="start" weight={650} color={palette[g.tone]}>
              {g.label}
            </Label>
            <Label x={CONTENT.left + 24} y={y + 52} size={16} anchor="start" color={palette.textMuted}>
              {g.note}
            </Label>
            <rect x={CONTENT.left + 500} y={y + 26} width={116} height={14} rx={7} fill={palette.surfaceAlt} />
            <rect
              x={CONTENT.left + 500}
              y={y + 26}
              width={116 * g.cost}
              height={14}
              rx={7}
              fill={withAlpha(palette[g.tone], 0.9)}
            />
            <Label x={CONTENT.left + 558} y={y + 60} size={14} color={palette.textMuted}>
              {'cost'}
            </Label>
          </g>
        );
      })}

      {/* The set, growing. */}
      <g opacity={0.45 + 0.55 * asset}>
        <rect
          x={776}
          y={142}
          width={CONTENT.right - 776}
          height={354}
          rx={12}
          fill={palette.surface}
          stroke={palette.accent}
          strokeWidth={1.5}
        />
        <Label x={776 + (CONTENT.right - 776) / 2} y={178} size={20} weight={650} color={palette.accent}>
          {'the eval set'}
        </Label>
        {ENTRIES.map((entry, i) => (
          <g key={entry[0]} opacity={grown > i + 1 ? 1 : 0.18}>
            <rect
              x={800}
              y={204 + i * 72}
              width={CONTENT.right - 824}
              height={60}
              rx={8}
              fill={palette.surfaceAlt}
              stroke={palette.border}
              strokeWidth={1.1}
            />
            <Caption
              x={800 + (CONTENT.right - 824) / 2}
              y={224 + i * 72}
              lines={[entry[0], entry[1]]}
              size={15}
              color={palette.text}
              lineHeight={1.5}
            />
          </g>
        ))}
        <Label x={776 + (CONTENT.right - 776) / 2} y={520} size={16} color={palette.textMuted}>
          {'one entry per real failure \u2014 it outlives prompts and vendors'}
        </Label>
      </g>

      <Label
        x={776 + (CONTENT.right - 776) / 2}
        y={548}
        size={17}
        color={palette.danger}
        opacity={0.45 + 0.55 * asset}
      >
        {'and it never goes into the prompt'}
      </Label>
      <Label x={CONTENT.left + 318} y={566} size={18} color={palette.textMuted}>
        {'A score is a tripwire against the last run, not a percentage of correctness.'}
      </Label>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3 */

function OnlineSignalsScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const SIGNALS = 6.5;
  const THUMBS = 12.5;

  const signals = beat(frame, SIGNALS, 0.45, 18);
  const thumbs = beat(frame, THUMBS, 0.35, 18);

  const CARDS = [
    {
      heading: 'Task completion',
      lines: ['Did they get what they came for?', 'The ticket closed untouched.', 'Hard to instrument. Worth it.'],
      tone: palette.ok,
      rank: 'build first',
    },
    {
      heading: 'Escalation rate',
      lines: ['How often a person takes over.', 'A cheap proxy for the same thing,', 'with an owner who notices.'],
      tone: palette.accent,
      rank: 'build second',
    },
    {
      heading: 'Thumbs',
      lines: ['Rated when annoyed, so the', 'denominator is unknowable.', 'Up means fluent, not true.'],
      tone: palette.danger,
      rank: 'not a metric',
    },
  ];

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 16} size={FONT.heading} color={palette.textMuted}>
        {'The set is a snapshot. Production has the rest.'}
      </Label>

      {CARDS.map((card, i) => {
        const w = (CONTENT.right - CONTENT.left - 2 * 28) / 3;
        const x = CONTENT.left + i * (w + 28);
        const lit = i < 2 ? 0.5 + 0.5 * signals : 0.4 + 0.6 * thumbs;
        return (
          <g key={card.heading} opacity={lit}>
            <rect
              x={x}
              y={136}
              width={w}
              height={222}
              rx={12}
              fill={palette.surface}
              stroke={card.tone}
              strokeWidth={1.6}
            />
            <Label x={x + w / 2} y={178} size={23} weight={650} color={card.tone}>
              {card.heading}
            </Label>
            <Caption x={x + w / 2} y={222} lines={[...card.lines]} size={16} color={palette.text} lineHeight={1.6} />
            <rect
              x={x + w / 2 - 74}
              y={306}
              width={148}
              height={30}
              rx={15}
              fill={withAlpha(card.tone, 0.18)}
              stroke={card.tone}
              strokeWidth={1.2}
            />
            <Label x={x + w / 2} y={321} size={16} color={card.tone}>
              {card.rank}
            </Label>
          </g>
        );
      })}

      {/* Why the denominator is unknowable, drawn. */}
      <g opacity={0.4 + 0.6 * thumbs}>
        <Label x={CONTENT.centreX} y={400} size={19} color={palette.textMuted}>
          {'what a rating actually samples'}
        </Label>
        {[
          { label: '10,000 answers served', w: 1000, tone: palette.border, inside: true },
          { label: '180 rated at all', w: 180, tone: palette.warn, inside: false },
          { label: '140 of those were complaints', w: 140, tone: palette.danger, inside: false },
        ].map((row, i) => (
          <g key={row.label}>
            <rect x={CONTENT.left + 120} y={428 + i * 44} width={row.w} height={26} rx={6} fill={withAlpha(row.tone, 0.85)} />
            {/* The first bar is nearly the full width, so its label goes inside it. */}
            <Label
              x={row.inside ? CONTENT.left + 120 + row.w / 2 : CONTENT.left + 132 + row.w}
              y={441 + i * 44}
              size={16}
              anchor={row.inside ? 'middle' : 'start'}
              color={palette.text}
            >
              {row.label}
            </Label>
          </g>
        ))}
        <Label x={CONTENT.centreX} y={574} size={18} color={palette.ok}>
          {'Which makes them an excellent source of eval entries and a terrible dashboard.'}
        </Label>
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4 */

function GuardrailsScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const IN = 6.5;
  const OUT = 13.0;

  const inLit = beat(frame, IN, 0.45, 18);
  const outLit = beat(frame, OUT, 0.45, 18);

  const GATE_Y = 190;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 16} size={FONT.heading} color={palette.textMuted}>
        {'Two components, two places, two jobs'}
      </Label>

      <Client x={128} y={GATE_Y} width={108} height={72} label="caller" />
      <Arrow from={{ x: 182, y: GATE_Y }} to={{ x: 318, y: GATE_Y }} color={palette.textMuted} width={1.8} />
      <rect
        x={326}
        y={GATE_Y - 42}
        width={168}
        height={84}
        rx={10}
        fill={withAlpha(palette.warn, 0.14 + 0.16 * inLit)}
        stroke={palette.warn}
        strokeWidth={1.8}
      />
      <Label x={410} y={GATE_Y} size={18} weight={650} color={palette.warn}>
        {'input guardrail'}
      </Label>
      <Arrow from={{ x: 494, y: GATE_Y }} to={{ x: 566, y: GATE_Y }} color={palette.textMuted} width={1.8} />
      <Server x={660} y={GATE_Y} width={150} height={84} label="the model" />
      <Arrow from={{ x: 736, y: GATE_Y }} to={{ x: 808, y: GATE_Y }} color={palette.textMuted} width={1.8} />
      <rect
        x={816}
        y={GATE_Y - 42}
        width={168}
        height={84}
        rx={10}
        fill={withAlpha(palette.edge, 0.14 + 0.16 * outLit)}
        stroke={palette.edge}
        strokeWidth={1.8}
      />
      <Label x={900} y={GATE_Y} size={18} weight={650} color={palette.edge}>
        {'output guardrail'}
      </Label>
      <Arrow from={{ x: 984, y: GATE_Y }} to={{ x: 1082, y: GATE_Y }} color={palette.textMuted} width={1.8} />
      <Client x={1142} y={GATE_Y} width={108} height={72} label="the user" />

      {[
        {
          x: CONTENT.left,
          tone: palette.warn,
          heading: 'Before the model',
          lit: () => 0.5 + 0.5 * inLit,
          items: [
            'Refuse what is out of scope',
            'Strip what must not leave the building',
            'Neutralise instructions found in documents',
            'Cheap and deterministic \u2014 it runs on everything',
          ],
        },
        {
          x: CONTENT.centreX + 14,
          tone: palette.edge,
          heading: 'After the model',
          lit: () => 0.5 + 0.5 * outLit,
          items: [
            'Validate the structure against a schema',
            'Check every claim has a source behind it',
            'Apply the product\u2019s content policy',
            'Expensive \u2014 and it is in the latency path',
          ],
        },
      ].map((col) => {
        const w = (CONTENT.right - CONTENT.left - 28) / 2;
        return (
          <g key={col.heading} opacity={col.lit()}>
            <rect
              x={col.x}
              y={312}
              width={w}
              height={252}
              rx={12}
              fill={palette.surface}
              stroke={col.tone}
              strokeWidth={1.6}
            />
            <Label x={col.x + w / 2} y={352} size={22} weight={650} color={col.tone}>
              {col.heading}
            </Label>
            {col.items.map((item, k) => (
              <g key={item}>
                <rect x={col.x + 32} y={388 + k * 44} width={14} height={14} rx={3} fill={withAlpha(col.tone, 0.9)} />
                <Label x={col.x + 60} y={396 + k * 44} size={17} anchor="start" color={palette.text}>
                  {item}
                </Label>
              </g>
            ))}
          </g>
        );
      })}
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5 */

function CitationScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const CITE = 6.5;
  const cite = beat(frame, CITE, 0.4, 18);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 16} size={FONT.heading} color={palette.textMuted}>
        {'The output check collides with streaming'}
      </Label>

      {[
        {
          heading: 'Buffer, then check',
          lines: ['The guardrail sees the whole reply.', 'You give back the first-token latency.'],
          tone: palette.warn,
        },
        {
          heading: 'Check as it streams',
          lines: ['First token stays fast.', 'You may have to retract what is on screen.'],
          tone: palette.accent,
        },
      ].map((card, i) => {
        const w = (CONTENT.right - CONTENT.left - 28) / 2;
        const x = CONTENT.left + i * (w + 28);
        return (
          <g key={card.heading}>
            <rect
              x={x}
              y={132}
              width={w}
              height={132}
              rx={12}
              fill={palette.surface}
              stroke={card.tone}
              strokeWidth={1.6}
            />
            <Label x={x + w / 2} y={172} size={22} weight={650} color={card.tone}>
              {card.heading}
            </Label>
            <Caption x={x + w / 2} y={206} lines={[...card.lines]} size={17} color={palette.text} lineHeight={1.5} />
          </g>
        );
      })}
      <Label x={CONTENT.centreX} y={290} size={18} color={palette.textMuted}>
        {'A product decision about the cost of a wrong sentence \u2014 not a wiring detail.'}
      </Label>

      {/* Citation: the check that scales. */}
      <g opacity={0.45 + 0.55 * cite}>
        <rect
          x={CONTENT.left}
          y={326}
          width={CONTENT.right - CONTENT.left}
          height={234}
          rx={12}
          fill={palette.surface}
          stroke={palette.ok}
          strokeWidth={1.6}
        />
        <Label x={CONTENT.left + 32} y={366} size={20} weight={650} anchor="start" color={palette.ok}>
          {'Citation moves the check to the reader'}
        </Label>
        {[
          { text: 'Refunds are issued to the original payment method.', src: 'policy-14 \u00a7 2' },
          { text: 'Requests after 90 days need manager approval.', src: 'policy-14 \u00a7 5' },
        ].map((line, i) => (
          <g key={line.src}>
            <Label x={CONTENT.left + 32} y={410 + i * 40} size={17} anchor="start" color={palette.text}>
              {line.text}
            </Label>
            <rect x={CONTENT.left + 560} y={398 + i * 40} width={148} height={24} rx={12} fill={withAlpha(palette.data, 0.3)} stroke={palette.data} strokeWidth={1.1} />
            <Label x={CONTENT.left + 634} y={410 + i * 40} size={14} color={palette.data}>
              {line.src}
            </Label>
          </g>
        ))}
        <rect
          x={CONTENT.left + 32}
          y={468}
          width={CONTENT.right - CONTENT.left - 64}
          height={66}
          rx={8}
          fill={withAlpha(palette.danger, 0.12)}
          stroke={palette.danger}
          strokeWidth={1.4}
        />
        <Label x={CONTENT.centreX} y={494} size={18} weight={650} color={palette.danger}>
          {'Nothing was retrieved, so there is nothing to cite.'}
        </Label>
        <Label x={CONTENT.centreX} y={518} size={17} color={palette.text}>
          {'Saying so has to be a designed path, not an embarrassed fallback.'}
        </Label>
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 6 */

function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={248} size={FONT.heading} color={palette.accent}>
        {'Before it goes live'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={308}
        lines={[
          'Real failures in the eval set, one signal that is not thumbs,',
          'and a decided answer for when it does not know.',
        ]}
        size={30}
        color={palette.text}
        lineHeight={1.45}
      />
      <rect
        x={CONTENT.centreX - 38}
        y={438}
        width={76}
        height={3}
        rx={2}
        fill={palette.accent}
        opacity={beat(frame, 0.5, 0.3, 14)}
      />
    </Stage>
  );
}

export default function EvalsAndGuardrails() {
  return (
    <LessonVideo title={title} eyebrow="AI Infrastructure" cues={cues}>
      <Scene from={2.4} durationInSeconds={19.6} name="no-equality">
        <NoEqualityScene />
      </Scene>

      <Scene from={22} durationInSeconds={19.5} name="graders">
        <GradersScene />
      </Scene>

      <Scene from={41.5} durationInSeconds={18.5} name="online-signals">
        <OnlineSignalsScene />
      </Scene>

      <Scene from={60} durationInSeconds={19.5} name="guardrails">
        <GuardrailsScene />
      </Scene>

      <Scene from={79.5} durationInSeconds={12.5} name="citation">
        <CitationScene />
      </Scene>

      <Scene from={92} durationInSeconds={7.7} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
