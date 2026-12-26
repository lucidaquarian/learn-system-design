import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  Database,
  FONT,
  Label,
  MONO_STACK,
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

export const title = 'Retrieval-Augmented Generation End to End';
export const durationInFrames = narrationDuration(cues);
export { cues };

const beat = (frame: number, at: number, rest = 0.45, duration = 16) =>
  heldEmphasis(frame, at * FPS, rest, duration);

/** A labelled stage in a pipeline lane. Centre coordinates, like the node
 *  primitives, so a lane is a list of centres. Labels are kept to 14
 *  characters, which is the ceiling at this width and size. */
function StageBox({
  x,
  y,
  width = 146,
  height = 58,
  label,
  tone,
  opacity = 1,
}: {
  x: number;
  y: number;
  width?: number;
  height?: number;
  label: string;
  tone: string;
  opacity?: number;
}) {
  return (
    <g opacity={opacity}>
      <rect
        x={x - width / 2}
        y={y - height / 2}
        width={width}
        height={height}
        rx={9}
        fill={withAlpha(tone, 0.16)}
        stroke={tone}
        strokeWidth={1.6}
      />
      <Label x={x} y={y} size={17} weight={600}>
        {label}
      </Label>
    </g>
  );
}

/* ------------------------------------------------------------------ scene 1 */

const INGEST = [
  { x: 322, label: 'extract text' },
  { x: 532, label: 'chunk' },
  { x: 742, label: 'embed' },
];
const SERVE = [
  { x: 290, label: 'embed' },
  { x: 452, label: 'retrieve' },
  { x: 614, label: 're-rank' },
  { x: 776, label: 'assemble' },
  { x: 938, label: 'generate' },
];
const INGEST_Y = 206;
const SERVE_Y = 466;
const INDEX_X = 964;

function TwoPathsScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const TOP = 6.1;
  const BOTTOM = 12.1;
  const DIFFER = 18.1;

  const top = beat(frame, TOP, 0.45, 18);
  const bottom = beat(frame, BOTTOM, 0.45, 18);
  const differ = beat(frame, DIFFER, 0.3, 18);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 16} size={FONT.heading} color={palette.textMuted}>
        {'Two paths, joined only by the index'}
      </Label>

      {/* --- ingestion ---------------------------------------------------- */}
      <g opacity={0.5 + 0.5 * top}>
        <Label x={CONTENT.left} y={146} size={19} weight={650} anchor="start" color={palette.data}>
          {'Ingestion \u00b7 its own schedule, nobody waiting'}
        </Label>
        <Database x={136} y={INGEST_Y} width={92} height={70} label="sources" />
        {INGEST.map((stage, i) => (
          <g key={stage.label}>
            <Arrow
              from={{ x: i === 0 ? 186 : (INGEST[i - 1] as { x: number }).x + 73, y: INGEST_Y }}
              to={{ x: stage.x - 73, y: INGEST_Y }}
              color={palette.textMuted}
              width={1.7}
              opacity={0.8}
            />
            <StageBox x={stage.x} y={INGEST_Y} label={stage.label} tone={palette.data} />
          </g>
        ))}
        <Arrow
          from={{ x: 815, y: INGEST_Y }}
          to={{ x: INDEX_X - 58, y: INGEST_Y }}
          color={palette.textMuted}
          width={1.7}
          opacity={0.8}
        />
      </g>

      <Database x={INDEX_X} y={INGEST_Y} width={104} height={82} label="vector index" />

      {/* --- serving ------------------------------------------------------ */}
      <g opacity={0.5 + 0.5 * bottom}>
        <Label x={CONTENT.left} y={406} size={19} weight={650} anchor="start" color={palette.compute}>
          {'Serving \u00b7 per question, a user waiting'}
        </Label>
        <rect
          x={CONTENT.left}
          y={SERVE_Y - 29}
          width={130}
          height={58}
          rx={9}
          fill={withAlpha(palette.client, 0.16)}
          stroke={palette.client}
          strokeWidth={1.6}
        />
        <Label x={CONTENT.left + 65} y={SERVE_Y} size={17} weight={600}>
          {'question'}
        </Label>
        {SERVE.map((stage, i) => (
          <g key={stage.label}>
            <Arrow
              from={{ x: i === 0 ? 194 : (SERVE[i - 1] as { x: number }).x + 73, y: SERVE_Y }}
              to={{ x: stage.x - 73, y: SERVE_Y }}
              color={palette.textMuted}
              width={1.7}
              opacity={0.8}
            />
            <StageBox x={stage.x} y={SERVE_Y} label={stage.label} tone={palette.compute} />
          </g>
        ))}
        <Arrow
          from={{ x: 1011, y: SERVE_Y }}
          to={{ x: 1082, y: SERVE_Y }}
          color={palette.textMuted}
          width={1.7}
          opacity={0.8}
        />
        <Label x={1150} y={SERVE_Y} size={18} weight={650} color={palette.client}>
          {'answer'}
        </Label>
      </g>

      {/* The one coupling, routed through the middle band so the frame is
          occupied between the lanes rather than hollow. */}
      <Arrow
        from={{ x: INDEX_X, y: INGEST_Y + 50 }}
        via={[
          { x: INDEX_X, y: 330 },
          { x: 452, y: 330 },
        ]}
        to={{ x: 452, y: SERVE_Y - 34 }}
        color={palette.route}
        width={2.2}
      />
      <Label x={708} y={312} size={17} color={palette.route}>
        {'the only thing the two paths share'}
      </Label>

      <g opacity={0.4 + 0.6 * differ}>
        <rect
          x={CONTENT.left}
          y={534}
          width={CONTENT.right - CONTENT.left}
          height={56}
          rx={10}
          fill={differ > 0.1 ? withAlpha(palette.accent, 0.1) : 'none'}
          stroke={palette.accent}
          strokeWidth={1.5}
          strokeDasharray={differ > 0.9 ? undefined : '8 7'}
        />
        <Caption
          x={CONTENT.centreX}
          y={568}
          lines={[
            'Throughput-bound and bursty against latency-bound and steady \u2014 they scale differently, and they break differently.',
          ]}
          size={18}
          color={palette.text}
        />
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2 */

const LOSS_SITES = [
  {
    heading: 'Never retrieved',
    detail: ['The index did not return', 'the passage, or lacks it.'],
    fix: 'hybrid retrieval, chunking, recall',
  },
  {
    heading: 'Retrieved, then dropped',
    detail: ['A re-ranker, a filter or the', 'context budget removed it.'],
    fix: 'ranking, budget policy',
  },
  {
    heading: 'In the prompt, unused',
    detail: ['The model had it and', 'answered from something else.'],
    fix: 'prompt, grounding, the model',
  },
];

function WhereItWasLostScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const TEST = 6.0;
  const VERDICT = 12.0;

  const test = beat(frame, TEST, 0.35, 18);
  const verdict = beat(frame, VERDICT, 0.15, 18);

  const CARD_W = 365;
  const cardX = (i: number) => CONTENT.left + i * (CARD_W + 28);
  // The first two sites are retrieval problems; the third is not.
  const tone = (i: number) => (i === 2 ? palette.warn : palette.danger);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 16} size={FONT.heading} color={palette.textMuted}>
        {'Three places a wrong answer comes from'}
      </Label>

      {LOSS_SITES.map((site, i) => (
        <g key={site.heading} opacity={i === 2 ? 1 - 0.35 * verdict : 1}>
          <rect
            x={cardX(i)}
            y={128}
            width={CARD_W}
            height={204}
            rx={12}
            fill={palette.surface}
            stroke={tone(i)}
            strokeWidth={1.6}
          />
          <text
            x={cardX(i) + 26}
            y={172}
            fontSize={26}
            fontWeight={700}
            fill={tone(i)}
            style={{ fontFamily: MONO_STACK }}
          >
            {i + 1}
          </text>
          <Label x={cardX(i) + 58} y={164} size={21} weight={650} anchor="start" color={tone(i)}>
            {site.heading}
          </Label>
          <Caption
            x={cardX(i) + 26}
            y={214}
            lines={[...site.detail]}
            size={17}
            anchor="start"
            color={palette.text}
            lineHeight={1.5}
          />
          <line
            x1={cardX(i) + 26}
            y1={268}
            x2={cardX(i) + CARD_W - 26}
            y2={268}
            stroke={palette.border}
            strokeWidth={1}
          />
          <Label x={cardX(i) + 26} y={296} size={15} anchor="start" color={palette.textMuted}>
            {site.fix}
          </Label>
        </g>
      ))}

      {/* The test that tells them apart, outlined from the first frame. */}
      <rect
        x={CONTENT.left}
        y={366}
        width={CONTENT.right - CONTENT.left}
        height={212}
        rx={12}
        fill={test > 0.1 ? palette.surface : 'none'}
        stroke={palette.accent}
        strokeWidth={1.6}
        strokeDasharray={test > 0.9 ? undefined : '8 7'}
        opacity={0.4 + 0.6 * test}
      />
      <Label x={CONTENT.centreX} y={404} size={21} weight={650} color={palette.accent} opacity={0.4 + 0.6 * test}>
        {'Paste the right passage into the prompt by hand, and ask again'}
      </Label>
      {[0, 1].map((i) => {
        const w = 500;
        const x = CONTENT.centreX + (i === 0 ? -w - 18 : 18);
        const right = i === 0;
        const toneOut = right ? palette.danger : palette.warn;
        return (
          <g key={i} opacity={(0.3 + 0.7 * test) * (right ? 1 : 1 - 0.3 * verdict)}>
            <rect
              x={x}
              y={434}
              width={w}
              height={118}
              rx={10}
              fill={withAlpha(toneOut, 0.12 + 0.1 * (right ? verdict : 0))}
              stroke={toneOut}
              strokeWidth={right && verdict > 0.5 ? 2.4 : 1.4}
            />
            <Label x={x + w / 2} y={466} size={19} weight={650} color={palette.text}>
              {right ? 'The answer is right now' : 'The answer is still wrong'}
            </Label>
            <Caption
              x={x + w / 2}
              y={502}
              lines={
                right
                  ? ['You have a retrieval problem.', 'Changing the model will not touch it.']
                  : ['Now look at the prompt,', 'the grounding, and the model.']
              }
              size={17}
              color={toneOut}
              lineHeight={1.5}
            />
          </g>
        );
      })}
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3 */

function HybridScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const FUSE = 6.5;
  const RERANK = 13.0;

  const fuse = beat(frame, FUSE, 0.35, 18);
  const rerank = beat(frame, RERANK, 0.3, 18);

  const rows = [
    { query: 'ERR_4417', vector: false, keyword: true, note: 'an exact string' },
    { query: '\u201cmy card was declined\u201d', vector: true, keyword: false, note: 'a paraphrase' },
  ];
  const rowY = (i: number) => 196 + i * 92;
  const VEC_X = 620;
  const KEY_X = 880;

  const mark = (x: number, y: number, ok: boolean, lit: number) => (
    <g opacity={lit}>
      <circle
        cx={x}
        cy={y}
        r={17}
        fill={withAlpha(ok ? palette.ok : palette.danger, 0.18)}
        stroke={ok ? palette.ok : palette.danger}
        strokeWidth={1.8}
      />
      {ok ? (
        <path
          d={`M ${x - 7} ${y} L ${x - 2} ${y + 6} L ${x + 8} ${y - 6}`}
          fill="none"
          stroke={palette.ok}
          strokeWidth={2.6}
          strokeLinecap="round"
        />
      ) : (
        <g stroke={palette.danger} strokeWidth={2.6} strokeLinecap="round">
          <line x1={x - 6} y1={y - 6} x2={x + 6} y2={y + 6} />
          <line x1={x + 6} y1={y - 6} x2={x - 6} y2={y + 6} />
        </g>
      )}
    </g>
  );

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 16} size={FONT.heading} color={palette.textMuted}>
        {'Neither search alone is enough'}
      </Label>

      <Label x={VEC_X} y={150} size={19} weight={650} color={palette.route}>
        {'Vector search'}
      </Label>
      <Label x={KEY_X} y={150} size={19} weight={650} color={palette.cache}>
        {'Keyword search'}
      </Label>

      {rows.map((row, i) => (
        <g key={row.query}>
          <rect
            x={CONTENT.left}
            y={rowY(i) - 30}
            width={440}
            height={60}
            rx={9}
            fill={palette.surface}
            stroke={palette.client}
            strokeWidth={1.4}
          />
          <Label x={CONTENT.left + 20} y={rowY(i) - 4} size={19} anchor="start" color={palette.text}>
            {row.query}
          </Label>
          <Label x={CONTENT.left + 20} y={rowY(i) + 17} size={14} anchor="start" color={palette.textMuted}>
            {row.note}
          </Label>
          {mark(VEC_X, rowY(i), row.vector, 1)}
          {mark(KEY_X, rowY(i), row.keyword, 1)}
          <Label
            x={1060}
            y={rowY(i)}
            size={16}
            anchor="start"
            color={palette.textMuted}
          >
            {row.vector ? 'no shared word' : 'no nearby vector'}
          </Label>
        </g>
      ))}

      {/* Fusion and re-ranking, as a left-to-right run under the grid. */}
      <g opacity={0.45 + 0.55 * fuse}>
        {[0, 1].map((i) => (
          <g key={i}>
            <rect
              x={CONTENT.left + 40}
              y={388 + i * 76}
              width={200}
              height={60}
              rx={9}
              fill={withAlpha(i === 0 ? palette.route : palette.cache, 0.16)}
              stroke={i === 0 ? palette.route : palette.cache}
              strokeWidth={1.5}
            />
            <Label x={CONTENT.left + 140} y={418 + i * 76} size={17}>
              {i === 0 ? 'vector top 50' : 'keyword top 50'}
            </Label>
            <Arrow
              from={{ x: CONTENT.left + 244, y: 418 + i * 76 }}
              to={{ x: 448, y: 450 }}
              color={palette.textMuted}
              width={1.7}
            />
          </g>
        ))}
        <StageBox x={534} y={450} width={176} height={64} label="fuse by rank" tone={palette.accent} />
        <Label x={534} y={498} size={15} color={palette.textMuted} mono>
          {'1/(60+rank), sum'}
        </Label>
      </g>

      <g opacity={0.4 + 0.6 * rerank}>
        <Arrow
          from={{ x: 626, y: 450 }}
          to={{ x: 718, y: 450 }}
          color={palette.textMuted}
          width={1.8}
        />
        <StageBox x={812} y={450} width={176} height={64} label="re-rank" tone={palette.edge} />
        <Label x={812} y={498} size={15} color={palette.textMuted}>
          {'slower, scores pairs'}
        </Label>
        <Arrow
          from={{ x: 904, y: 450 }}
          to={{ x: 996, y: 450 }}
          color={palette.textMuted}
          width={1.8}
        />
        <StageBox x={1098} y={450} width={176} height={64} label="top 5" tone={palette.compute} />
        <Label x={1098} y={498} size={15} color={palette.textMuted}>
          {'what reaches the prompt'}
        </Label>
      </g>

      <Caption
        x={CONTENT.centreX}
        y={566}
        lines={['Retrieve wide so the answer is not lost; re-rank narrow so it comes first.']}
        size={18}
        color={palette.textMuted}
        opacity={0.35 + 0.65 * rerank}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4 */

const BUDGET_SEGMENTS = [
  { label: 'system prompt', share: 0.15, tone: 'route' as const },
  { label: 'conversation', share: 0.15, tone: 'client' as const },
  { label: 'retrieved passages', share: 0.44, tone: 'data' as const },
  { label: 'reserved for the reply', share: 0.26, tone: 'compute' as const },
];

const DROP_POLICIES = ['Truncate the tail', 'Summarise several into one', 'Refuse, and narrow it'];

function ContextBudgetScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const DILUTE = 6.0;
  const POLICY = 12.0;

  const dilute = beat(frame, DILUTE, 0.2, 18);
  const policy = beat(frame, POLICY, 0.35, 18);

  const BAR_X = CONTENT.left;
  const BAR_W = CONTENT.right - CONTENT.left;
  const BAR_Y = 150;

  let offset = 0;
  const segments = BUDGET_SEGMENTS.map((segment) => {
    const x = BAR_X + BAR_W * offset;
    offset += segment.share;
    return { ...segment, x, width: BAR_W * segment.share };
  });

  const KEPT = 5;
  const chipW = 104;
  const chipX = (i: number) => CONTENT.left + 42 + i * (chipW + 14);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 16} size={FONT.heading} color={palette.textMuted}>
        {'The context window is a budget, not a container'}
      </Label>

      {segments.map((segment) => (
        <g key={segment.label}>
          <rect
            x={segment.x}
            y={BAR_Y}
            width={segment.width - 4}
            height={76}
            rx={8}
            fill={withAlpha(palette[segment.tone], 0.24)}
            stroke={palette[segment.tone]}
            strokeWidth={1.6}
          />
          <Label x={segment.x + (segment.width - 4) / 2} y={BAR_Y + 38} size={17} weight={600}>
            {segment.label}
          </Label>
        </g>
      ))}
      <Label x={CONTENT.centreX} y={BAR_Y + 98} size={16} color={palette.textMuted}>
        {'one window; every part of it competes with every other'}
      </Label>

      <Caption
        x={CONTENT.centreX}
        y={292}
        lines={[
          'Twenty passages instead of five is not more signal. It dilutes the one that mattered,',
          'and models read the middle of a long prompt least well, so order is a decision too.',
        ]}
        size={18}
        color={palette.text}
        opacity={0.3 + 0.7 * dilute}
        lineHeight={1.5}
      />

      {/* Nine candidates, all drawn; the budget line decides which survive. */}
      <Label x={CONTENT.left + 42} y={354} size={17} anchor="start" color={palette.textMuted}>
        {'ranked passages'}
      </Label>
      {Array.from({ length: 9 }, (_, i) => {
        const kept = i < KEPT;
        const tone = kept ? palette.data : palette.textMuted;
        return (
          <g key={i} opacity={kept ? 1 : 0.4 + 0.3 * (1 - dilute)}>
            <rect
              x={chipX(i)}
              y={374}
              width={chipW}
              height={62}
              rx={8}
              fill={kept ? withAlpha(palette.data, 0.2) : 'none'}
              stroke={tone}
              strokeWidth={1.4}
              strokeDasharray={kept ? undefined : '6 6'}
            />
            <Label x={chipX(i) + chipW / 2} y={405} size={16} color={kept ? palette.text : tone} mono>
              {`#${i + 1}`}
            </Label>
          </g>
        );
      })}
      <line
        x1={chipX(KEPT) - 7}
        y1={360}
        x2={chipX(KEPT) - 7}
        y2={450}
        stroke={palette.warn}
        strokeWidth={2.4}
      />
      <Label x={chipX(KEPT) + 4} y={466} size={16} anchor="start" color={palette.warn}>
        {'budget ends here'}
      </Label>

      <g opacity={0.4 + 0.6 * policy}>
        <Label x={CONTENT.left + 42} y={498} size={17} anchor="start" color={palette.textMuted}>
          {'what gets dropped is a decision \u2014 make it on purpose'}
        </Label>
        {DROP_POLICIES.map((label, i) => {
          const w = 360;
          const x = CONTENT.left + 42 + i * (w + 16);
          return (
            <g key={label}>
              <rect
                x={x}
                y={516}
                width={w}
                height={56}
                rx={9}
                fill={policy > 0.1 ? withAlpha(palette.accent, 0.1) : 'none'}
                stroke={palette.accent}
                strokeWidth={1.4}
                strokeDasharray={policy > 0.9 ? undefined : '8 7'}
              />
              <Label x={x + w / 2} y={544} size={18}>
                {label}
              </Label>
            </g>
          );
        })}
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5 */

const FRESH_STAGES = ['saved', 'extract', 'chunk', 'embed', 'index commit', 'answerable'];

function FreshnessScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const PUBLISH = 6.0;
  const publish = beat(frame, PUBLISH, 0.2, 18);
  const sweep = interpolate(frame, [10, 70], [0, 1]);

  const X0 = CONTENT.left + 70;
  const X1 = CONTENT.right - 70;
  const atX = (i: number) => X0 + ((X1 - X0) * i) / (FRESH_STAGES.length - 1);
  const LINE_Y = 232;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 16} size={FONT.heading} color={palette.textMuted}>
        {'How long before a change can be answered from'}
      </Label>

      <line x1={X0} y1={LINE_Y} x2={X1} y2={LINE_Y} stroke={palette.border} strokeWidth={3} />
      <line
        x1={X0}
        y1={LINE_Y}
        x2={X0 + (X1 - X0) * sweep}
        y2={LINE_Y}
        stroke={palette.queue}
        strokeWidth={3}
      />
      {FRESH_STAGES.map((stage, i) => {
        const last = i === FRESH_STAGES.length - 1;
        const tone = last ? palette.ok : palette.queue;
        return (
          <g key={stage}>
            <circle cx={atX(i)} cy={LINE_Y} r={last ? 11 : 8} fill={tone} />
            <Label x={atX(i)} y={LINE_Y - 34} size={17} weight={last ? 650 : 500} color={last ? tone : palette.text}>
              {stage}
            </Label>
          </g>
        );
      })}
      <Label x={CONTENT.centreX} y={LINE_Y + 40} size={17} color={palette.textMuted}>
        {'the interval nobody owns until it bites'}
      </Label>

      {/* Where the eleven minutes actually go: almost all of it is the
          embedding call, which is the part worth attacking first. */}
      {(
        [
          { label: 'extract', share: 0.083, tone: palette.queue },
          { label: 'embed', share: 0.818, tone: palette.data },
          { label: 'commit', share: 0.099, tone: palette.route },
        ] as const
      ).map((segment, i, all) => {
        const before = all.slice(0, i).reduce((sum, s) => sum + s.share, 0);
        const x = X0 + (X1 - X0) * before;
        const w = (X1 - X0) * segment.share;
        return (
          <g key={segment.label}>
            <rect
              x={x}
              y={302}
              width={w - 4}
              height={36}
              rx={6}
              fill={withAlpha(segment.tone, 0.3)}
              stroke={segment.tone}
              strokeWidth={1.4}
            />
            <Label x={x + (w - 4) / 2} y={320} size={15}>
              {segment.label}
            </Label>
          </g>
        );
      })}
      <Label x={CONTENT.centreX} y={360} size={16} color={palette.textMuted}>
        {'nearly all of the lag is the embedding call'}
      </Label>

      {[
        { label: 'steady state', value: '11 minutes', tone: palette.ok },
        { label: 'batched overnight', value: 'up to 14 hours', tone: palette.warn },
        { label: 'during a re-index', value: 'a day or more', tone: palette.danger },
      ].map((row, i) => {
        const w = (CONTENT.right - CONTENT.left - 36) / 3;
        const x = CONTENT.left + i * (w + 18);
        return (
          <g key={row.label} opacity={0.5 + 0.5 * publish}>
            <rect
              x={x}
              y={392}
              width={w}
              height={96}
              rx={10}
              fill={palette.surface}
              stroke={row.tone}
              strokeWidth={1.5}
            />
            <text
              x={x + w / 2}
              y={434}
              textAnchor="middle"
              fontSize={26}
              fontWeight={700}
              fill={row.tone}
              style={{ fontFamily: MONO_STACK }}
            >
              {row.value}
            </text>
            <Caption x={x + w / 2} y={464} lines={[row.label]} size={16} />
          </g>
        );
      })}

      <Caption
        x={CONTENT.centreX}
        y={528}
        lines={[
          'Users assume this number is zero. Publish it, and give anything that must be fresher',
          'its own ingestion path rather than a faster setting on the shared one.',
        ]}
        size={18}
        color={palette.text}
        opacity={0.35 + 0.65 * publish}
        lineHeight={1.5}
      />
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
        {'Before you change the model'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={312}
        lines={['Was the right passage retrieved,', 'did it survive, and how old was it?']}
        size={36}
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
        opacity={beat(frame, 0.5, 0.3, 14)}
      />
    </Stage>
  );
}

export default function RagPipelines() {
  return (
    <LessonVideo title={title} eyebrow="AI Infrastructure" cues={cues}>
      <Scene from={2.4} durationInSeconds={23.6} name="two-paths">
        <TwoPathsScene />
      </Scene>

      <Scene from={26} durationInSeconds={18} name="where-it-was-lost">
        <WhereItWasLostScene />
      </Scene>

      <Scene from={44} durationInSeconds={20} name="hybrid">
        <HybridScene />
      </Scene>

      <Scene from={64} durationInSeconds={18} name="context-budget">
        <ContextBudgetScene />
      </Scene>

      <Scene from={82} durationInSeconds={12} name="freshness">
        <FreshnessScene />
      </Scene>

      <Scene from={94} durationInSeconds={7.7} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
