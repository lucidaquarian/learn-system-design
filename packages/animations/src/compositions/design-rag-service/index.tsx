import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  Database,
  FONT,
  Label,
  MONO_STACK,
  Queue,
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

export const title = 'Design a Document Q&A Service';
export const durationInFrames = narrationDuration(cues);
export { cues };

const beat = (frame: number, at: number, rest = 0.45, duration = 16) =>
  heldEmphasis(frame, at * FPS, rest, duration);

/* ------------------------------------------------------------------ scene 1 */

const REQUIREMENTS = [
  { label: 'Corpus size', sets: 'sets the index, and the index is the cost', value: '400,000 documents' },
  { label: 'Update rate', sets: 'sets the ingestion pipeline', value: '2% a day, in working hours' },
  { label: 'Latency budget', sets: 'sets the serving path', value: 'first token in 2 seconds' },
  { label: 'Tolerance for being wrong', sets: 'sets everything else \u2014 and the timeline', value: 'ask this one first' },
];

function RequirementsScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const FOUR = 6.1;
  const WRONG = 12.6;

  const four = beat(frame, FOUR, 0.45, 18);
  const wrong = beat(frame, WRONG, 0.35, 20);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 16} size={FONT.heading} color={palette.textMuted}>
        {'Four requirements, and one of them decides the timeline'}
      </Label>

      {REQUIREMENTS.map((req, i) => {
        const y = 136 + i * 102;
        const last = i === 3;
        const lit = last ? 0.4 + 0.6 * wrong : 0.5 + 0.5 * four;
        return (
          <g key={req.label} opacity={lit}>
            <rect
              x={CONTENT.left}
              y={y}
              width={CONTENT.right - CONTENT.left}
              height={88}
              rx={12}
              fill={last && wrong > 0.1 ? withAlpha(palette.accent, 0.1) : palette.surface}
              stroke={last ? palette.accent : palette.border}
              strokeWidth={last ? 1.9 : 1.4}
            />
            <Label x={CONTENT.left + 28} y={y + 36} size={21} anchor="start" weight={650} color={last ? palette.accent : palette.text}>
              {req.label}
            </Label>
            <Label x={CONTENT.left + 28} y={y + 64} size={17} anchor="start" color={palette.textMuted}>
              {req.sets}
            </Label>
            <text
              x={CONTENT.right - 28}
              y={y + 52}
              textAnchor="end"
              fontSize={20}
              fontWeight={700}
              fill={last ? palette.accent : palette.data}
              style={{ fontFamily: MONO_STACK }}
            >
              {req.value}
            </text>
          </g>
        );
      })}

      <Label x={CONTENT.centreX} y={568} size={19} color={palette.textMuted}>
        {'Built in the wrong order \u2014 model first, requirements last \u2014 more often than any other system here.'}
      </Label>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2 */

const SUMS = [
  { label: '400,000 documents \u00d7 3,000 words', value: '\u2248 1.6 billion tokens' },
  { label: '\u00f7 340 tokens of stride', value: '= 4.7 million chunks' },
  { label: '\u00d7 1,024 dimensions \u00d7 4 bytes', value: '\u2248 19 GB of vectors' },
  { label: '+ a graph index over them', value: '\u2248 30 GB resident' },
];

function ArithmeticScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const RESIDENT = 6.5;
  const QPS = 13.0;

  const resident = beat(frame, RESIDENT, 0.4, 18);
  const qps = beat(frame, QPS, 0.35, 18);
  const revealed = interpolate(frame, [18, 150], [1, SUMS.length + 0.5]);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 16} size={FONT.heading} color={palette.textMuted}>
        {'The arithmetic, before the architecture'}
      </Label>

      <rect
        x={CONTENT.left}
        y={132}
        width={700}
        height={280}
        rx={12}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      {SUMS.map((sum, i) => {
        const y = 180 + i * 64;
        return (
          <g key={sum.label} opacity={revealed > i + 1 ? 1 : 0.3}>
            <Label x={CONTENT.left + 28} y={y} size={18} anchor="start" color={palette.textMuted}>
              {sum.label}
            </Label>
            <text
              x={CONTENT.left + 672}
              y={y + 7}
              textAnchor="end"
              fontSize={21}
              fontWeight={700}
              fill={i === 3 ? palette.accent : palette.text}
              style={{ fontFamily: MONO_STACK }}
            >
              {sum.value}
            </text>
            {i === 2 ? (
              <line x1={CONTENT.left + 28} y1={y + 26} x2={CONTENT.left + 672} y2={y + 26} stroke={palette.border} strokeWidth={1.2} />
            ) : null}
          </g>
        );
      })}

      {/* One machine, not a cluster. */}
      <g opacity={0.45 + 0.55 * resident}>
        <rect
          x={816}
          y={132}
          width={CONTENT.right - 816}
          height={280}
          rx={12}
          fill={palette.surface}
          stroke={palette.ok}
          strokeWidth={1.6}
        />
        <Label x={816 + (CONTENT.right - 816) / 2} y={172} size={20} weight={650} color={palette.ok}>
          {'30 GB fits on one machine'}
        </Label>
        <Server x={816 + (CONTENT.right - 816) / 2} y={248} width={200} height={100} label="index replica" />
        <Caption
          x={816 + (CONTENT.right - 816) / 2}
          y={356}
          lines={['Worth knowing before anyone', 'designs a distributed index.']}
          size={17}
          color={palette.text}
          lineHeight={1.5}
        />
      </g>

      {/* And the load that inverts the usual instincts. */}
      <g opacity={0.45 + 0.55 * qps}>
        <rect
          x={CONTENT.left}
          y={438}
          width={CONTENT.right - CONTENT.left}
          height={122}
          rx={12}
          fill={withAlpha(palette.accent, 0.08)}
          stroke={palette.accent}
          strokeWidth={1.5}
        />
        {[
          { label: '3,000 engineers \u00d7 20 questions', value: '60,000 a day' },
          { label: 'average', value: '< 1 per second' },
          { label: 'peak', value: '\u2248 5 per second' },
        ].map((row, i) => (
          <g key={row.label}>
            <Label x={CONTENT.left + 160 + i * 336} y={474} size={17} color={palette.textMuted}>
              {row.label}
            </Label>
            <text
              x={CONTENT.left + 160 + i * 336}
              y={510}
              textAnchor="middle"
              fontSize={26}
              fontWeight={700}
              fill={palette.accent}
              style={{ fontFamily: MONO_STACK }}
            >
              {row.value}
            </text>
          </g>
        ))}
        <Label x={CONTENT.centreX} y={542} size={18} color={palette.text}>
          {'Replicas are for availability, not throughput. This system is memory-bound.'}
        </Label>
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3 */

function PipelinesScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const SHARED = 6.5;
  const LAG = 13.0;

  const shared = beat(frame, SHARED, 0.4, 18);
  const lag = beat(frame, LAG, 0.35, 18);

  const INGEST_Y = 186;
  const SERVE_Y = 444;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 16} size={FONT.heading} color={palette.textMuted}>
        {'Two pipelines that share exactly one thing'}
      </Label>

      <Label x={CONTENT.left} y={132} size={19} anchor="start" weight={650} color={palette.data}>
        {'Ingestion \u00b7 may fall behind'}
      </Label>
      <Database x={150} y={INGEST_Y} width={118} height={66} label="documents" />
      <Queue x={330} y={INGEST_Y} width={150} height={62} slots={6} filled={4} label="changed" />
      {[
        { x: 560, label: 'chunk' },
        { x: 730, label: 'embed' },
      ].map((s) => (
        <Server key={s.label} x={s.x} y={INGEST_Y} width={130} height={62} label={s.label} color={palette.data} />
      ))}
      <Arrow from={{ x: 209, y: INGEST_Y }} to={{ x: 255, y: INGEST_Y }} color={palette.textMuted} width={1.6} />
      <Arrow from={{ x: 405, y: INGEST_Y }} to={{ x: 495, y: INGEST_Y }} color={palette.textMuted} width={1.6} />
      <Arrow from={{ x: 625, y: INGEST_Y }} to={{ x: 665, y: INGEST_Y }} color={palette.textMuted} width={1.6} />

      {/* The shared index, between the two lanes. */}
      <g opacity={0.5 + 0.5 * shared}>
        <rect
          x={932}
          y={254}
          width={214}
          height={118}
          rx={12}
          fill={withAlpha(palette.accent, 0.14)}
          stroke={palette.accent}
          strokeWidth={2}
        />
        <Label x={1039} y={302} size={21} weight={650} color={palette.accent}>
          {'the index'}
        </Label>
        <Label x={1039} y={330} size={16} color={palette.textMuted}>
          {'the only shared thing'}
        </Label>
      </g>
      <Arrow from={{ x: 795, y: INGEST_Y + 20 }} to={{ x: 1000, y: 250 }} color={palette.data} width={1.8} />
      <Arrow
        from={{ x: 1039, y: 372 }}
        via={[
          { x: 1039, y: 402 },
          { x: 330, y: 402 },
        ]}
        to={{ x: 330, y: SERVE_Y - 31 }}
        color={palette.compute}
        width={1.8}
      />

      <Label x={CONTENT.left} y={378} size={19} anchor="start" weight={650} color={palette.compute}>
        {'Serving \u00b7 may not'}
      </Label>
      {[
        { x: 150, label: 'embed' },
        { x: 330, label: 'search' },
        { x: 510, label: 're-rank' },
        { x: 690, label: 'generate' },
      ].map((s, i) => (
        <g key={s.label}>
          <Server x={s.x} y={SERVE_Y} width={130} height={62} label={s.label} color={palette.compute} />
          {i < 3 ? (
            <Arrow from={{ x: s.x + 65, y: SERVE_Y }} to={{ x: s.x + 115, y: SERVE_Y }} color={palette.textMuted} width={1.6} />
          ) : null}
        </g>
      ))}

      <g opacity={0.45 + 0.55 * lag}>
        <rect
          x={CONTENT.left}
          y={514}
          width={CONTENT.right - CONTENT.left}
          height={58}
          rx={10}
          fill={withAlpha(palette.warn, 0.1)}
          stroke={palette.warn}
          strokeWidth={1.5}
        />
        <Label x={CONTENT.centreX} y={544} size={19} color={palette.text}>
          {'Publish the lag: "changes are searchable within about twenty minutes" is a contract. Silence is a bug report.'}
        </Label>
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4 */

function RecallScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const BOUND = 6.5;
  const bound = beat(frame, BOUND, 0.4, 18);

  const COLS = 10;
  const ROWS = 2;
  const PITCH = 100;
  const BOX = 84;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 16} size={FONT.heading} color={palette.textMuted}>
        {'Measure retrieval before you measure answers'}
      </Label>

      <Label x={CONTENT.left} y={142} size={19} anchor="start" color={palette.text}>
        {'For a question whose answer is in chunk 7,113 \u2014 is it in the twenty candidates?'}
      </Label>

      {Array.from({ length: COLS * ROWS }, (_, i) => {
        const x = CONTENT.left + (i % COLS) * PITCH;
        const y = 180 + Math.floor(i / COLS) * 86;
        const isTarget = i === 13;
        return (
          <g key={i}>
            <rect
              x={x}
              y={y}
              width={BOX}
              height={70}
              rx={8}
              fill={isTarget ? withAlpha(palette.ok, 0.4) : withAlpha(palette.data, 0.22)}
              stroke={isTarget ? palette.ok : palette.border}
              strokeWidth={isTarget ? 2 : 1.1}
            />
            <Label x={x + BOX / 2} y={y + 38} size={15} color={palette.textMuted} mono>
              {`#${i + 1}`}
            </Label>
          </g>
        );
      })}
      <Label x={CONTENT.left + 3 * PITCH + BOX / 2} y={358} size={17} color={palette.ok}>
        {'found at 14'}
      </Label>

      <rect
        x={CONTENT.left}
        y={382}
        width={620}
        height={182}
        rx={12}
        fill={palette.surface}
        stroke={palette.accent}
        strokeWidth={1.5}
      />
      <Label x={CONTENT.left + 310} y={418} size={21} weight={650} color={palette.accent}>
        {'recall at 20'}
      </Label>
      <Caption
        x={CONTENT.left + 310}
        y={456}
        lines={[
          '300 real questions, each with the',
          'correct chunk labelled by a person.',
          'Tracked on every change to retrieval.',
        ]}
        size={17}
        color={palette.text}
        lineHeight={1.6}
      />

      <g opacity={0.45 + 0.55 * bound}>
        <rect
          x={700}
          y={382}
          width={CONTENT.right - 700}
          height={182}
          rx={12}
          fill={withAlpha(palette.danger, 0.1)}
          stroke={palette.danger}
          strokeWidth={1.6}
        />
        <Label x={700 + (CONTENT.right - 700) / 2} y={416} size={21} weight={650} color={palette.danger}>
          {'why it comes first'}
        </Label>
        <Caption
          x={700 + (CONTENT.right - 700) / 2}
          y={452}
          lines={[
            'If the chunk is not in the candidates,',
            'no model, prompt or setting recovers it.',
            'A retrieval bug and a generation bug look',
            'identical. This is what tells them apart.',
          ]}
          size={17}
          color={palette.text}
          lineHeight={1.5}
        />
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5 */

function AbstainScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const MECHANISMS = 6.5;
  const mech = beat(frame, MECHANISMS, 0.4, 18);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 16} size={FONT.heading} color={palette.textMuted}>
        {'When nothing relevant comes back'}
      </Label>

      <rect
        x={CONTENT.left}
        y={126}
        width={CONTENT.right - CONTENT.left}
        height={70}
        rx={10}
        fill={withAlpha(palette.danger, 0.1)}
        stroke={palette.danger}
        strokeWidth={1.6}
      />
      <Label x={CONTENT.centreX} y={160} size={22} weight={650} color={palette.danger}>
        {'A service that always answers is answering from somewhere'}
      </Label>
      <Label x={CONTENT.centreX} y={186} size={18} color={palette.text}>
        {'and that somewhere is not your corpus.'}
      </Label>

      {[
        {
          heading: 'Threshold',
          lines: ['Nothing above the bar is', 'an outcome, not an empty list', 'to be handed on anyway.'],
          tone: palette.route,
        },
        {
          heading: 'Require citations',
          lines: ['An answer with no sources', 'cannot be rendered.', 'The rule is enforced, not asked for.'],
          tone: palette.data,
        },
        {
          heading: 'Watch abstentions',
          lines: ['Zero means the threshold', 'is wrong. Climbing means a', 'corpus gap or a regression.'],
          tone: palette.ok,
        },
      ].map((card, i) => {
        const w = (CONTENT.right - CONTENT.left - 2 * 26) / 3;
        const x = CONTENT.left + i * (w + 26);
        return (
          <g key={card.heading} opacity={0.45 + 0.55 * mech}>
            <rect
              x={x}
              y={232}
              width={w}
              height={192}
              rx={12}
              fill={palette.surface}
              stroke={card.tone}
              strokeWidth={1.6}
            />
            <Label x={x + w / 2} y={272} size={21} weight={650} color={card.tone}>
              {card.heading}
            </Label>
            <Caption x={x + w / 2} y={312} lines={[...card.lines]} size={16} color={palette.text} lineHeight={1.6} />
          </g>
        );
      })}

      <rect
        x={CONTENT.left}
        y={454}
        width={CONTENT.right - CONTENT.left}
        height={114}
        rx={12}
        fill={palette.surface}
        stroke={palette.accent}
        strokeWidth={1.5}
      />
      <Label x={CONTENT.left + 28} y={488} size={19} anchor="start" weight={650} color={palette.accent}>
        {'and the refusal is not a shrug'}
      </Label>
      <Label x={CONTENT.left + 28} y={520} size={17} anchor="start" color={palette.text}>
        {'It says what it searched, that nothing came close enough,'}
      </Label>
      <Label x={CONTENT.left + 28} y={546} size={17} anchor="start" color={palette.text}>
        {'and offers the next step \u2014 the raw results, or the team who would know.'}
      </Label>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 6 */

function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={240} size={FONT.heading} color={palette.accent}>
        {'The order to build in'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={302}
        lines={[
          'Chunking, then retrieval with recall measured,',
          'then generation, then citations and refusal \u2014',
          'then the interface everyone wanted to start with.',
        ]}
        size={28}
        color={palette.text}
        lineHeight={1.45}
      />
      <rect
        x={CONTENT.centreX - 38}
        y={458}
        width={76}
        height={3}
        rx={2}
        fill={palette.accent}
        opacity={beat(frame, 0.5, 0.3, 14)}
      />
    </Stage>
  );
}

export default function DesignRagService() {
  return (
    <LessonVideo title={title} eyebrow="AI Infrastructure" cues={cues}>
      <Scene from={2.4} durationInSeconds={19.6} name="requirements">
        <RequirementsScene />
      </Scene>

      <Scene from={22} durationInSeconds={19.5} name="arithmetic">
        <ArithmeticScene />
      </Scene>

      <Scene from={41.5} durationInSeconds={19.5} name="pipelines">
        <PipelinesScene />
      </Scene>

      <Scene from={61} durationInSeconds={19.5} name="recall">
        <RecallScene />
      </Scene>

      <Scene from={80.5} durationInSeconds={12.5} name="abstain">
        <AbstainScene />
      </Scene>

      <Scene from={93} durationInSeconds={7.7} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
