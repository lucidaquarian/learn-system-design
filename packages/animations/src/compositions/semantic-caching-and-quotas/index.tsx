import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Cache,
  Caption,
  FONT,
  Label,
  MONO_STACK,
  Stage,
  hash32,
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

export const title = 'Caching and Limiting What You Cannot Count';
export const durationInFrames = narrationDuration(cues);
export { cues };

const beat = (frame: number, at: number, rest = 0.45, duration = 16) =>
  heldEmphasis(frame, at * FPS, rest, duration);

const scatter = (seed: number) => hash32(String(seed)) / 0xffffffff;

/* ------------------------------------------------------------------ scene 1 */

const KEY_PARTS = [
  { label: 'the assembled prompt', note: 'after retrieval and templating' },
  { label: 'the model identifier', note: 'two models, two answers' },
  { label: 'the model version', note: 'leave it out and an upgrade serves stale replies' },
  { label: 'generation parameters', note: 'a request that asked for variety gets a frozen one' },
];

function ExactKeyScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const REPEATS = 6.1;
  const PARTS = 12.6;

  const repeats = beat(frame, REPEATS, 0.45, 18);
  const parts = beat(frame, PARTS, 0.3, 20);

  const SEGMENTS = [
    { label: 'system prompt', tone: palette.route, w: 300 },
    { label: 'retrieved passages', tone: palette.data, w: 400 },
    { label: 'user question', tone: palette.client, w: 180 },
  ];

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 16} size={FONT.heading} color={palette.textMuted}>
        {'Exact keys first \u2014 they work better than they feel like they should'}
      </Label>

      {/* The prompt, assembled, then hashed. */}
      {SEGMENTS.map((seg, i) => {
        const x = CONTENT.left + SEGMENTS.slice(0, i).reduce((a, s) => a + s.w + 8, 0);
        return (
          <g key={seg.label}>
            <rect
              x={x}
              y={128}
              width={seg.w}
              height={44}
              rx={6}
              fill={withAlpha(seg.tone, 0.55)}
              stroke={seg.tone}
              strokeWidth={1.3}
            />
            <Label x={x + seg.w / 2} y={150} size={16} color={palette.text}>
              {seg.label}
            </Label>
          </g>
        );
      })}
      <path
        d={`M ${CONTENT.left} 180 L ${CONTENT.left} 190 L 960 190 L 960 180`}
        fill="none"
        stroke={palette.border}
        strokeWidth={1.4}
      />
      <Arrow from={{ x: 482, y: 190 }} to={{ x: 482, y: 212 }} color={palette.textMuted} width={1.8} />
      <rect
        x={300}
        y={214}
        width={364}
        height={44}
        rx={8}
        fill={palette.surfaceAlt}
        stroke={palette.accent}
        strokeWidth={1.5}
      />
      <text
        x={482}
        y={243}
        textAnchor="middle"
        fontSize={21}
        fontWeight={700}
        fill={palette.accent}
        style={{ fontFamily: MONO_STACK }}
      >
        {'key = 8f2a41c9\u2026'}
      </text>
      <Cache x={812} y={236} width={150} height={92} label="response cache" />

      {/* What the key has to contain. */}
      {KEY_PARTS.map((part, i) => {
        const y = 310 + i * 58;
        return (
          <g key={part.label} opacity={0.45 + 0.55 * parts}>
            <rect
              x={CONTENT.left}
              y={y}
              width={18}
              height={18}
              rx={4}
              fill={withAlpha(palette.ok, 0.8)}
            />
            <Label x={CONTENT.left + 32} y={y + 10} size={19} anchor="start" color={palette.text}>
              {part.label}
            </Label>
            <Label x={CONTENT.left + 350} y={y + 10} size={16} anchor="start" color={palette.textMuted}>
              {part.note}
            </Label>
          </g>
        );
      })}

      <Caption
        x={CONTENT.left}
        y={568}
        lines={[
          'The miss costs a whole model call, so the usual choices skew:',
          'a longer time to live, and stampede protection that earns its keep.',
        ]}
        size={17}
        anchor="start"
        color={palette.textMuted}
        lineHeight={1.5}
      />

      {/* Why it is worth doing at all. */}
      <g opacity={0.45 + 0.55 * repeats}>
        <rect
          x={812}
          y={370}
          width={CONTENT.right - 812}
          height={166}
          rx={12}
          fill={palette.surface}
          stroke={palette.border}
          strokeWidth={1.4}
        />
        <Label x={812 + (CONTENT.right - 812) / 2} y={406} size={18} color={palette.textMuted}>
          {'the same questions recur'}
        </Label>
        {Array.from({ length: 24 }, (_, i) => {
          const repeat = scatter(i * 31) < 0.22;
          return (
            <rect
              key={i}
              x={836 + (i % 8) * 44}
              y={428 + Math.floor(i / 8) * 30}
              width={36}
              height={22}
              rx={4}
              fill={repeat ? withAlpha(palette.ok, 0.8) : withAlpha(palette.border, 0.9)}
            />
          );
        })}
        <Label x={812 + (CONTENT.right - 812) / 2} y={520} size={16} color={palette.ok}>
          {'each green one is a call that never happens'}
        </Label>
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2 */

/** One embedding space across four beats, which is why this is one scene and
 *  not four: the circle, the true hit and the false hit are the same object. */
const SPACE = { x: 96, y: 136, w: 470, h: 388 };
const STORED = { x: SPACE.x + 232, y: SPACE.y + 182 };
const RADIUS = 104;

function SemanticScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const HIT_RATE = 6.5;
  const NEGATION = 13.0;
  const VERDICT = 20.0;

  const rate = beat(frame, HIT_RATE, 0.4, 18);
  const negation = beat(frame, NEGATION, 0.3, 18);
  const verdict = beat(frame, VERDICT, 0.3, 18);

  const trueHit = { x: STORED.x + 58, y: STORED.y - 44 };
  const falseHit = { x: STORED.x - 46, y: STORED.y + 56 };
  const miss = { x: STORED.x + 164, y: STORED.y + 118 };

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 16} size={FONT.heading} color={palette.textMuted}>
        {'A hit on similar, not on equal'}
      </Label>

      <rect
        x={SPACE.x}
        y={SPACE.y}
        width={SPACE.w}
        height={SPACE.h}
        rx={12}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      <Label x={SPACE.x + SPACE.w / 2} y={SPACE.y + SPACE.h + 22} size={16} color={palette.textMuted}>
        {'embedding space \u00b7 questions, not answers'}
      </Label>

      {/* Background questions, present from the first frame. */}
      {Array.from({ length: 54 }, (_, i) => (
        <circle
          key={i}
          cx={SPACE.x + 24 + scatter(i * 7 + 1) * (SPACE.w - 48)}
          cy={SPACE.y + 24 + scatter(i * 13 + 5) * (SPACE.h - 48)}
          r={4}
          fill={withAlpha(palette.textMuted, 0.4)}
        />
      ))}

      <circle
        cx={STORED.x}
        cy={STORED.y}
        r={RADIUS}
        fill={withAlpha(palette.cache, 0.1)}
        stroke={palette.cache}
        strokeWidth={1.6}
        strokeDasharray="7 7"
      />
      <Label x={STORED.x} y={STORED.y - RADIUS - 16} size={16} color={palette.cache}>
        {'similarity threshold'}
      </Label>
      <circle cx={STORED.x} cy={STORED.y} r={9} fill={palette.cache} />
      <Label x={STORED.x} y={STORED.y + 28} size={15} color={palette.cache}>
        {'cached answer'}
      </Label>

      <circle cx={trueHit.x} cy={trueHit.y} r={8} fill={palette.ok} opacity={0.5 + 0.5 * rate} />
      <Label x={trueHit.x + 16} y={trueHit.y - 2} size={15} anchor="start" color={palette.ok} opacity={0.5 + 0.5 * rate}>
        {'a real hit'}
      </Label>
      <circle cx={miss.x} cy={miss.y} r={8} fill={palette.textMuted} opacity={0.5 + 0.5 * rate} />
      <Label x={miss.x + 16} y={miss.y - 2} size={15} anchor="start" color={palette.textMuted} opacity={0.5 + 0.5 * rate}>
        {'a miss'}
      </Label>
      <circle cx={falseHit.x} cy={falseHit.y} r={9} fill={palette.danger} opacity={0.35 + 0.65 * negation} />
      {/* Label sits to the right of the dot, like the other two. To its left the
       *  threshold arc passes through x≈237-247 at this height, and the label
       *  was being struck through by the dashes. */}
      <Label
        x={falseHit.x + 18}
        y={falseHit.y + 2}
        size={15}
        anchor="start"
        color={palette.danger}
        opacity={0.35 + 0.65 * negation}
      >
        {'a false hit'}
      </Label>

      {/* The pairs, spelled out. */}
      {[
        {
          a: '"how do I cancel my subscription"',
          b: '"how do I cancel my subscription renewal"',
          verdictText: 'different answers',
          tone: palette.danger,
          lit: () => 0.5 + 0.5 * rate,
        },
        {
          a: '"can I expense this"',
          b: '"can I not expense this"',
          verdictText: 'opposite answers, almost identical vectors',
          tone: palette.danger,
          lit: () => 0.35 + 0.65 * negation,
        },
      ].map((pair, i) => (
        <g key={pair.a} opacity={pair.lit()}>
          <rect
            x={624}
            y={150 + i * 124}
            width={CONTENT.right - 624}
            height={106}
            rx={10}
            fill={palette.surface}
            stroke={pair.tone}
            strokeWidth={1.5}
          />
          <Label x={648} y={184 + i * 124} size={17} anchor="start" color={palette.text}>
            {pair.a}
          </Label>
          <Label x={648} y={212 + i * 124} size={17} anchor="start" color={palette.text}>
            {pair.b}
          </Label>
          <Label x={648} y={240 + i * 124} size={16} anchor="start" color={pair.tone}>
            {pair.verdictText}
          </Label>
        </g>
      ))}

      <g opacity={0.35 + 0.65 * verdict}>
        <rect
          x={624}
          y={408}
          width={CONTENT.right - 624}
          height={116}
          rx={10}
          fill={withAlpha(palette.danger, 0.12)}
          stroke={palette.danger}
          strokeWidth={1.6}
        />
        <Label x={624 + (CONTENT.right - 624) / 2} y={444} size={21} weight={650} color={palette.danger}>
          {'Every other cache fails by being slow'}
        </Label>
        <Caption
          x={624 + (CONTENT.right - 624) / 2}
          y={478}
          lines={['This one fails by being wrong, silently,', 'and no dashboard you have will show it.']}
          size={17}
          color={palette.text}
          lineHeight={1.5}
        />
      </g>
      <Label
        x={CONTENT.centreX}
        y={584}
        size={18}
        color={palette.textMuted}
        opacity={0.35 + 0.65 * verdict}
      >
        {'So: tune the threshold on a labelled set, scope it to one tenant, and never cache anything personalised.'}
      </Label>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3 */

function PrefixScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const ORDER = 6.0;
  const order = beat(frame, ORDER, 0.4, 18);

  const row = (y: number, stableFirst: boolean, tone: string, heading: string, note: string) => {
    const X = CONTENT.left + 190;
    const W = 700;
    const stableW = 470;
    return (
      <g>
        <Label x={CONTENT.left} y={y + 20} size={19} anchor="start" weight={650} color={tone}>
          {heading}
        </Label>
        {stableFirst ? (
          <>
            <rect x={X} y={y} width={stableW} height={42} rx={6} fill={withAlpha(palette.ok, 0.5)} stroke={palette.ok} strokeWidth={1.3} />
            <Label x={X + stableW / 2} y={y + 21} size={16}>
              {'system prompt + tool definitions + document'}
            </Label>
            <rect x={X + stableW + 6} y={y} width={W - stableW - 6} height={42} rx={6} fill={withAlpha(palette.client, 0.55)} stroke={palette.client} strokeWidth={1.3} />
            <Label x={X + stableW + 6 + (W - stableW - 6) / 2} y={y + 21} size={16}>
              {'the question'}
            </Label>
            <line x1={X + stableW + 3} y1={y - 14} x2={X + stableW + 3} y2={y + 56} stroke={palette.accent} strokeWidth={2.2} />
            <Label x={X + stableW + 14} y={y - 26} size={16} anchor="start" color={palette.accent}>
              {'prefill reused up to here'}
            </Label>
          </>
        ) : (
          <>
            <rect x={X} y={y} width={150} height={42} rx={6} fill={withAlpha(palette.danger, 0.4)} stroke={palette.danger} strokeWidth={1.3} />
            <Label x={X + 75} y={y + 21} size={16} mono>
              {'2026-04-02T09'}
            </Label>
            <rect x={X + 156} y={y} width={W - 156} height={42} rx={6} fill={withAlpha(palette.ok, 0.22)} stroke={palette.ok} strokeWidth={1.3} strokeDasharray="6 6" />
            <Label x={X + 156 + (W - 156) / 2} y={y + 21} size={16} color={palette.textMuted}>
              {'everything else, recomputed from scratch'}
            </Label>
            <line x1={X - 3} y1={y - 14} x2={X - 3} y2={y + 56} stroke={palette.danger} strokeWidth={2.2} />
            <Label x={X + 8} y={y - 26} size={16} anchor="start" color={palette.danger}>
              {'nothing reused'}
            </Label>
          </>
        )}
        <Label x={X} y={y + 68} size={16} anchor="start" color={palette.textMuted}>
          {note}
        </Label>
      </g>
    );
  };

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 16} size={FONT.heading} color={palette.textMuted}>
        {'Prefix reuse: cheaper, and it cannot be wrong'}
      </Label>

      <Label x={CONTENT.centreX} y={132} size={19} color={palette.text}>
        {'This is not an answer cache. It reuses the first phase of the work, so the reply is unchanged.'}
      </Label>

      <g opacity={1}>{row(214, true, palette.ok, 'Stable first', 'Every request after the first starts partway through.')}</g>
      <g opacity={0.45 + 0.55 * order}>
        {row(378, false, palette.danger, 'A timestamp on top', 'One variable token at the front costs the whole saving, on every request.')}
      </g>

      {[
        {
          heading: 'What it saves',
          lines: ['The first phase of the work', 'for the shared opening segment.'],
          tone: palette.ok,
        },
        {
          heading: 'What it never changes',
          lines: ['The reply itself — so unlike', 'a semantic cache, it cannot be wrong.'],
          tone: palette.accent,
        },
      ].map((card, i) => {
        const w = (CONTENT.right - CONTENT.left - 28) / 2;
        const x = CONTENT.left + i * (w + 28);
        return (
          <g key={card.heading}>
            <rect
              x={x}
              y={458}
              width={w}
              height={96}
              rx={12}
              fill={palette.surface}
              stroke={card.tone}
              strokeWidth={1.5}
            />
            <Label x={x + w / 2} y={490} size={19} weight={650} color={card.tone}>
              {card.heading}
            </Label>
            <Caption x={x + w / 2} y={518} lines={[...card.lines]} size={16} color={palette.text} lineHeight={1.5} />
          </g>
        );
      })}

      <Label x={CONTENT.centreX} y={582} size={19} color={palette.textMuted} opacity={0.45 + 0.55 * order}>
        {'Which makes prompt assembly order an engineering decision, not a formatting one.'}
      </Label>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4 */

function TokenQuotaScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const COST = 6.0;
  const BUCKET = 12.0;

  const cost = beat(frame, COST, 0.4, 18);
  const bucket = beat(frame, BUCKET, 0.3, 18);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 16} size={FONT.heading} color={palette.textMuted}>
        {'Counting requests counts the wrong thing'}
      </Label>

      {/* Two callers that a request limit treats as unequal and a token limit
          treats as equal, which is the correct answer. */}
      {[
        { who: 'caller A', detail: '1,000 requests \u00b7 60 tokens each', boxes: 1000, tone: palette.client },
        { who: 'caller B', detail: '1 request \u00b7 60,000 tokens', boxes: 1, tone: palette.edge },
      ].map((caller, i) => {
        const y = 140 + i * 136;
        return (
          <g key={caller.who}>
            <Label x={CONTENT.left} y={y + 24} size={20} anchor="start" weight={650} color={caller.tone}>
              {caller.who}
            </Label>
            <Label x={CONTENT.left} y={y + 52} size={16} anchor="start" color={palette.textMuted}>
              {caller.detail}
            </Label>
            {caller.boxes === 1 ? (
              <rect x={CONTENT.left + 290} y={y} width={620} height={64} rx={6} fill={withAlpha(caller.tone, 0.6)} stroke={caller.tone} strokeWidth={1.4} />
            ) : (
              Array.from({ length: 100 }, (_, k) => (
                <rect
                  key={k}
                  x={CONTENT.left + 290 + (k % 25) * 25}
                  y={y + Math.floor(k / 25) * 17}
                  width={20}
                  height={13}
                  rx={2}
                  fill={withAlpha(caller.tone, 0.6)}
                />
              ))
            )}
            <Label x={CONTENT.right - 2} y={y + 32} size={19} anchor="end" color={palette.accent} opacity={0.4 + 0.6 * cost}>
              {'same cost'}
            </Label>
          </g>
        );
      })}

      <Label x={CONTENT.centreX} y={372} size={19} color={palette.text} opacity={0.4 + 0.6 * cost}>
        {'A request-per-second ceiling lets one of these through and stops the other. Both spend the same.'}
      </Label>

      {/* What replaces it. */}
      {[
        { heading: 'Token bucket, refilled in tokens', note: 'tokens a minute, per tenant \u2014 protects latency', tone: palette.ok },
        { heading: 'Spend cap, over a longer window', note: 'currency a day, per tenant \u2014 protects the budget', tone: palette.warn },
      ].map((card, i) => {
        const w = (CONTENT.right - CONTENT.left - 28) / 2;
        const x = CONTENT.left + i * (w + 28);
        return (
          <g key={card.heading} opacity={0.4 + 0.6 * bucket}>
            <rect
              x={x}
              y={418}
              width={w}
              height={140}
              rx={12}
              fill={bucket > 0.1 ? withAlpha(card.tone, 0.1) : 'none'}
              stroke={card.tone}
              strokeWidth={1.6}
              strokeDasharray={bucket > 0.9 ? undefined : '8 7'}
            />
            <Label x={x + w / 2} y={458} size={21} weight={650} color={card.tone}>
              {card.heading}
            </Label>
            <Label x={x + w / 2} y={500} size={17} color={palette.text}>
              {card.note}
            </Label>
            <rect x={x + 40} y={522} width={w - 80} height={16} rx={8} fill={palette.surfaceAlt} />
            <rect
              x={x + 40}
              y={522}
              width={(w - 80) * (i === 0 ? 0.62 : 0.84)}
              height={16}
              rx={8}
              fill={withAlpha(card.tone, 0.85)}
            />
          </g>
        );
      })}
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5 */

function EstimateScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const TENANT = 6.5;
  const tenant = beat(frame, TENANT, 0.4, 18);
  const settle = interpolate(frame, [24, 110], [0, 1]);

  const X0 = CONTENT.left + 40;
  const STEPS = [
    { label: 'admit', note: 'input tokens are known', x: X0 },
    { label: 'estimate', note: '+ the output ceiling it asked for', x: X0 + 268 },
    { label: 'generate', note: 'actual output is shorter', x: X0 + 536 },
    { label: 'reconcile', note: 'settle the difference', x: X0 + 804 },
  ];

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 16} size={FONT.heading} color={palette.textMuted}>
        {'Charge an estimate, settle afterwards'}
      </Label>

      {STEPS.map((step, i) => (
        <g key={step.label} opacity={i <= Math.floor(settle * 4) ? 1 : 0.42}>
          <rect
            x={step.x}
            y={146}
            width={232}
            height={76}
            rx={10}
            fill={palette.surface}
            stroke={i === 3 ? palette.ok : palette.border}
            strokeWidth={1.5}
          />
          <Label x={step.x + 116} y={178} size={20} weight={650} color={i === 3 ? palette.ok : palette.text}>
            {step.label}
          </Label>
          <Label x={step.x + 116} y={204} size={15} color={palette.textMuted}>
            {step.note}
          </Label>
          {i < 3 ? (
            <Arrow
              from={{ x: step.x + 232, y: 184 }}
              to={{ x: step.x + 262, y: 184 }}
              color={palette.textMuted}
              width={1.6}
            />
          ) : null}
        </g>
      ))}
      <Label x={CONTENT.centreX} y={254} size={18} color={palette.textMuted}>
        {'An uncapped output length makes the estimate meaningless \u2014 one more reason to require one.'}
      </Label>

      {/* Per tenant, not globally. */}
      <g opacity={0.45 + 0.55 * tenant}>
        <rect
          x={CONTENT.left}
          y={300}
          width={CONTENT.right - CONTENT.left}
          height={276}
          rx={12}
          fill={palette.surface}
          stroke={palette.border}
          strokeWidth={1.4}
        />
        <Label x={CONTENT.centreX} y={336} size={19} color={palette.textMuted}>
          {'one ceiling for everyone, or one bucket each'}
        </Label>
        {['global ceiling only', 'per-tenant buckets'].map((heading, col) => {
          const x = CONTENT.left + 40 + col * 566;
          return (
            <g key={heading}>
              <Label x={x + 240} y={372} size={19} weight={650} color={col === 0 ? palette.danger : palette.ok}>
                {heading}
              </Label>
              {[0, 1, 2, 3].map((k) => {
                const GLOBAL_SHARE = [0.82, 0.06, 0.06, 0.06] as const;
                const PER_TENANT_USED = [1, 0.42, 0.3, 0.58] as const;
                const fill =
                  col === 0 ? (GLOBAL_SHARE[k] as number) : 0.25 * (PER_TENANT_USED[k] as number);
                return (
                  <g key={k}>
                    <Label x={x} y={414 + k * 36} size={16} anchor="start" color={palette.textMuted}>
                      {`tenant ${'ABCD'[k] as string}`}
                    </Label>
                    <rect x={x + 92} y={404 + k * 36} width={388} height={18} rx={9} fill={palette.surfaceAlt} />
                    <rect
                      x={x + 92}
                      y={404 + k * 36}
                      width={388 * fill}
                      height={18}
                      rx={9}
                      fill={withAlpha(k === 0 && col === 0 ? palette.danger : palette.ok, 0.85)}
                    />
                    {col === 1 ? (
                      <rect
                        x={x + 92 + 388 * 0.25}
                        y={400 + k * 36}
                        width={1.6}
                        height={26}
                        fill={palette.border}
                      />
                    ) : null}
                  </g>
                );
              })}
              <Label x={x + 240} y={552} size={16} color={col === 0 ? palette.danger : palette.ok}>
                {col === 0 ? 'one batch job takes the afternoon' : 'a tenant can only spend its own'}
              </Label>
            </g>
          );
        })}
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
        {'Two limits, two jobs'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={312}
        lines={['Shed load to protect latency.', 'Degrade to protect the budget.']}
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

export default function SemanticCachingAndQuotas() {
  return (
    <LessonVideo title={title} eyebrow="AI Infrastructure" cues={cues}>
      <Scene from={2.4} durationInSeconds={19.6} name="exact-keys">
        <ExactKeyScene />
      </Scene>

      <Scene from={22} durationInSeconds={26} name="semantic">
        <SemanticScene />
      </Scene>

      <Scene from={48} durationInSeconds={12} name="prefix">
        <PrefixScene />
      </Scene>

      <Scene from={60} durationInSeconds={18.5} name="token-quota">
        <TokenQuotaScene />
      </Scene>

      <Scene from={78.5} durationInSeconds={12.5} name="estimate">
        <EstimateScene />
      </Scene>

      <Scene from={91} durationInSeconds={7.7} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
