import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  Client,
  FONT,
  Label,
  MONO_STACK,
  Packet,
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

export const title = 'When a Call Takes Seconds and Costs Money';
export const durationInFrames = narrationDuration(cues);
export { cues };

const beat = (frame: number, at: number, rest = 0.45, duration = 16) =>
  heldEmphasis(frame, at * FPS, rest, duration);

/* ------------------------------------------------------------------ scene 1 */

/** Figures rounded to the order of magnitude the argument rests on, matching
 *  the LatencyLadder widget's own six rungs and adding the two this lesson is
 *  about. */
const RUNGS = [
  { label: 'L1 cache reference', figure: '1 ns', ns: 1, tone: 'compute' as const },
  { label: 'Main memory reference', figure: '100 ns', ns: 1e2, tone: 'compute' as const },
  { label: 'SSD random read', figure: '100 \u00b5s', ns: 1e5, tone: 'data' as const },
  { label: 'Same-datacentre round trip', figure: '500 \u00b5s', ns: 5e5, tone: 'route' as const },
  { label: 'Spinning disk seek', figure: '10 ms', ns: 1e7, tone: 'data' as const },
  { label: 'Cross-continent round trip', figure: '150 ms', ns: 1.5e8, tone: 'edge' as const },
  { label: 'First token from a model', figure: '400 ms', ns: 4e8, tone: 'warn' as const },
  { label: 'A 300-token reply', figure: '8 s', ns: 8e9, tone: 'danger' as const },
];

const LOG_MAX = Math.log10(8e9);

function LadderScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const WORLD = 6.1;
  const MODEL = 12.6;

  const world = beat(frame, WORLD, 0.5, 18);
  const model = beat(frame, MODEL, 0.4, 20);

  const ROW_H = 52;
  const TOP = 136;
  const BAR_X = 476;
  const BAR_MAX = CONTENT.right - BAR_X - 76;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 16} size={FONT.heading} color={palette.textMuted}>
        {'The ladder, with two new rungs at the bottom'}
      </Label>

      {RUNGS.map((rung, i) => {
        const y = TOP + i * ROW_H;
        const isModel = i >= 6;
        const isWorld = i === 5;
        const lit = isModel ? model : isWorld ? world : 0.62 + 0.18 * world;
        const width = BAR_MAX * (Math.log10(rung.ns) / LOG_MAX);
        return (
          <g key={rung.label} opacity={lit}>
            <Label x={CONTENT.left + 8} y={y + 22} size={19} anchor="start" color={palette.text}>
              {rung.label}
            </Label>
            <text
              x={BAR_X - 24}
              y={y + 29}
              textAnchor="end"
              fontSize={20}
              fontWeight={700}
              fill={palette[rung.tone]}
              style={{ fontFamily: MONO_STACK }}
            >
              {rung.figure}
            </text>
            <rect
              x={BAR_X}
              y={y + 10}
              width={Math.max(6, width)}
              height={24}
              rx={6}
              fill={withAlpha(palette[rung.tone], 0.75)}
              stroke={palette[rung.tone]}
              strokeWidth={1.2}
            />
          </g>
        );
      })}

      <line
        x1={CONTENT.left}
        y1={TOP + 6 * ROW_H - 6}
        x2={CONTENT.right}
        y2={TOP + 6 * ROW_H - 6}
        stroke={palette.danger}
        strokeWidth={1.8}
        opacity={0.35 + 0.65 * model}
      />
      <Label
        x={CONTENT.right}
        y={TOP + 8 * ROW_H + 22}
        size={18}
        anchor="end"
        color={palette.textMuted}
        opacity={0.35 + 0.65 * model}
      >
        {'bars are log scale \u2014 each rung is a multiple, not a margin'}
      </Label>
      <Caption
        x={CONTENT.left + 8}
        y={TOP + 8 * ROW_H + 16}
        lines={['Every rule of thumb that assumed the network', 'was your slowest dependency now points elsewhere.']}
        size={18}
        anchor="start"
        color={palette.text}
        opacity={0.35 + 0.65 * model}
        lineHeight={1.5}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2 */

const SPAN_SECONDS = 5;

function TwoLatenciesScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const FEEL = 6.5;
  const COMPARE = 13.0;

  const feel = beat(frame, FEEL, 0.4, 18);
  const compare = beat(frame, COMPARE, 0.4, 18);

  const X0 = CONTENT.left + 150;
  const X1 = CONTENT.right - 40;
  const atX = (s: number) => X0 + ((X1 - X0) * s) / SPAN_SECONDS;
  const STREAM_Y = 214;
  const BUFFER_Y = 384;

  const played = interpolate(frame, [20, 20 + 4.0 * FPS], [0, 4.3]);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 16} size={FONT.heading} color={palette.textMuted}>
        {'Two latencies, and a person only feels the first'}
      </Label>

      {/* Shared time axis, drawn once and present throughout. */}
      {Array.from({ length: SPAN_SECONDS + 1 }, (_, s) => (
        <g key={s}>
          <line
            x1={atX(s)}
            y1={166}
            x2={atX(s)}
            y2={474}
            stroke={palette.border}
            strokeWidth={1}
            strokeDasharray="5 6"
          />
          <Label x={atX(s)} y={496} size={15} color={palette.textMuted} mono>
            {`${s}s`}
          </Label>
        </g>
      ))}

      {/* Streamed: prefill, then tokens arriving. */}
      <Label x={CONTENT.left} y={STREAM_Y} size={19} weight={650} anchor="start" color={palette.ok}>
        {'Streamed'}
      </Label>
      <Label x={CONTENT.left} y={STREAM_Y + 24} size={15} anchor="start" color={palette.textMuted}>
        {'a long reply'}
      </Label>
      <rect
        x={atX(0)}
        y={STREAM_Y - 20}
        width={atX(0.3) - atX(0)}
        height={40}
        rx={5}
        fill={withAlpha(palette.route, 0.6)}
        stroke={palette.route}
        strokeWidth={1.3}
      />
      {Array.from({ length: 40 }, (_, i) => {
        const at = 0.3 + (i + 1) * 0.1;
        return (
          <rect
            key={i}
            x={atX(at)}
            y={STREAM_Y - 18}
            width={Math.max(3, atX(0.085) - atX(0))}
            height={36}
            rx={3}
            fill={withAlpha(palette.ok, at <= played ? 0.8 : 0.16)}
          />
        );
      })}
      <g opacity={0.4 + 0.6 * feel}>
        <line x1={atX(0.3)} y1={STREAM_Y - 54} x2={atX(0.3)} y2={STREAM_Y + 30} stroke={palette.accent} strokeWidth={2.4} />
        <Label x={atX(0.3) + 12} y={STREAM_Y - 64} size={18} anchor="start" weight={650} color={palette.accent}>
          {'first token: 300 ms'}
        </Label>
      </g>

      {/* Buffered: nothing, then everything. */}
      <Label x={CONTENT.left} y={BUFFER_Y} size={19} weight={650} anchor="start" color={palette.danger}>
        {'Buffered'}
      </Label>
      <Label x={CONTENT.left} y={BUFFER_Y + 24} size={15} anchor="start" color={palette.textMuted}>
        {'a shorter reply'}
      </Label>
      <rect
        x={atX(0)}
        y={BUFFER_Y - 20}
        width={atX(2.2) - atX(0)}
        height={40}
        rx={5}
        fill="none"
        stroke={palette.border}
        strokeWidth={1.4}
        strokeDasharray="7 6"
      />
      <Label x={(atX(0) + atX(2.2)) / 2} y={BUFFER_Y} size={16} color={palette.textMuted}>
        {'nothing on screen'}
      </Label>
      <rect
        x={atX(2.2)}
        y={BUFFER_Y - 20}
        width={atX(0.5) - atX(0)}
        height={40}
        rx={5}
        fill={withAlpha(palette.danger, 0.7)}
        stroke={palette.danger}
        strokeWidth={1.3}
      />
      <g opacity={0.4 + 0.6 * feel}>
        <line x1={atX(2.2)} y1={BUFFER_Y - 54} x2={atX(2.2)} y2={BUFFER_Y + 30} stroke={palette.danger} strokeWidth={2.4} />
        <Label x={atX(2.2) + 12} y={BUFFER_Y - 64} size={18} anchor="start" weight={650} color={palette.danger}>
          {'first token: 2.2 s'}
        </Label>
      </g>

      <rect
        x={CONTENT.left}
        y={520}
        width={CONTENT.right - CONTENT.left}
        height={58}
        rx={10}
        fill={compare > 0.1 ? withAlpha(palette.accent, 0.1) : 'none'}
        stroke={palette.accent}
        strokeWidth={1.5}
        strokeDasharray={compare > 0.9 ? undefined : '8 7'}
        opacity={0.4 + 0.6 * compare}
      />
      <Label x={CONTENT.centreX} y={553} size={20} color={palette.text} opacity={0.4 + 0.6 * compare}>
        {'The top row takes twice as long and is experienced as the faster of the two.'}
      </Label>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3 */

const BREAKAGES = [
  // Three lines each, kept under ~24 characters: the cards are 273px wide and
  // SVG neither wraps nor clips.
  {
    heading: 'Timeouts',
    lines: ['A deadline on "time', 'to response" is met', 'by the first byte.'],
  },
  {
    heading: 'Error handling',
    lines: ['The 200 went out with', 'chunk one. A failure', 'lives in the body now.'],
  },
  {
    heading: 'Buffering',
    lines: ['A proxy or CDN holds', 'the chunks and delivers', 'them all at the end.'],
  },
  {
    heading: 'Cancellation',
    lines: ['The caller hung up.', 'You are still generating,', 'and still paying.'],
  },
];

function StreamingBreaksScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const FIRST = 6.5;
  const SECOND = 13.0;

  const first = beat(frame, FIRST, 0.45, 18);
  const second = beat(frame, SECOND, 0.45, 18);

  const flow = (frame % 70) / 70;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 16} size={FONT.heading} color={palette.textMuted}>
        {'Streaming is the default, and four things assume it is not'}
      </Label>

      {/* The path the stream travels, present from the first frame. */}
      <Client x={176} y={200} width={116} height={82} label="client" />
      <Server x={520} y={200} width={150} height={82} label="proxy or CDN" color={palette.edge} />
      <Server x={916} y={200} width={160} height={82} label="model server" />
      <Arrow from={{ x: 236, y: 200 }} to={{ x: 442, y: 200 }} color={palette.textMuted} width={1.8} bidirectional />
      <Arrow from={{ x: 598, y: 200 }} to={{ x: 834, y: 200 }} color={palette.textMuted} width={1.8} bidirectional />
      {Array.from({ length: 5 }, (_, i) => {
        const t = (flow + i / 5) % 1;
        return <Packet key={i} at={{ x: 834 - t * 236, y: 176 }} size={11} color={palette.ok} />;
      })}
      {/* Chunks piling up inside the proxy is the buffering failure, drawn. */}
      {Array.from({ length: 6 }, (_, i) => (
        <rect
          key={i}
          x={460 + i * 20}
          y={272}
          width={14}
          height={14}
          rx={3}
          fill={withAlpha(palette.warn, 0.4 + 0.5 * second)}
        />
      ))}
      <Label x={520} y={308} size={15} color={palette.warn}>
        {'held until complete'}
      </Label>

      {BREAKAGES.map((item, i) => {
        const w = (CONTENT.right - CONTENT.left - 3 * 20) / 4;
        const x = CONTENT.left + i * (w + 20);
        const lit = i < 2 ? first : second;
        return (
          <g key={item.heading} opacity={0.5 + 0.5 * lit}>
            <rect
              x={x}
              y={340}
              width={w}
              height={190}
              rx={12}
              fill={palette.surface}
              stroke={palette.warn}
              strokeWidth={1.5}
            />
            <Label x={x + w / 2} y={382} size={21} weight={650} color={palette.warn}>
              {item.heading}
            </Label>
            <Caption
              x={x + w / 2}
              y={424}
              lines={[...item.lines]}
              size={16}
              color={palette.text}
              lineHeight={1.6}
            />
          </g>
        );
      })}

      <Label x={CONTENT.centreX} y={566} size={18} color={palette.textMuted}>
        {'All four pass in development, where the reply is short and the path is one hop.'}
      </Label>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4 */

function CostScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const OUTPUT = 6.0;
  const DRIFT = 12.0;

  const output = beat(frame, OUTPUT, 0.4, 18);
  const drift = beat(frame, DRIFT, 0.3, 18);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 16} size={FONT.heading} color={palette.textMuted}>
        {'Priced by length, not by request'}
      </Label>

      <text
        x={CONTENT.centreX}
        y={168}
        textAnchor="middle"
        fontSize={34}
        fontWeight={700}
        fill={palette.text}
        style={{ fontFamily: MONO_STACK }}
      >
        {'cost  \u2248  a \u00d7 input tokens  +  b \u00d7 output tokens'}
      </text>

      {[
        { label: 'input token', width: 180, tone: palette.route, note: 'known before the call' },
        { label: 'output token', width: 600, tone: palette.danger, note: 'several times the price, and unknown in advance' },
      ].map((row, i) => (
        <g key={row.label} opacity={i === 0 ? 1 : 0.5 + 0.5 * output}>
          <Label x={CONTENT.left + 8} y={240 + i * 66} size={19} anchor="start" color={palette.text}>
            {row.label}
          </Label>
          <rect
            x={CONTENT.left + 200}
            y={224 + i * 66}
            width={row.width}
            height={30}
            rx={6}
            fill={withAlpha(row.tone, 0.72)}
            stroke={row.tone}
            strokeWidth={1.3}
          />
          <Label x={CONTENT.left + 216 + row.width} y={240 + i * 66} size={16} anchor="start" color={palette.textMuted}>
            {row.note}
          </Label>
        </g>
      ))}

      {/* Flat traffic, doubled invoice: the thing teams miss. */}
      <g opacity={0.45 + 0.55 * drift}>
        <rect
          x={CONTENT.left}
          y={344}
          width={CONTENT.right - CONTENT.left}
          height={232}
          rx={12}
          fill={palette.surface}
          stroke={palette.border}
          strokeWidth={1.4}
        />
        <Label x={CONTENT.left + 28} y={382} size={18} anchor="start" color={palette.textMuted}>
          {'the same feature, two quarters apart'}
        </Label>
        {[
          { label: 'requests a day', before: 220, after: 224, tone: palette.textMuted, text: 'unchanged' },
          { label: 'tokens a request', before: 150, after: 340, tone: palette.warn, text: 'retrieval grew from 4 passages to 10' },
          { label: 'invoice', before: 150, after: 330, tone: palette.danger, text: 'doubled, with nothing shipped' },
        ].map((row, i) => {
          const y = 416 + i * 54;
          return (
            <g key={row.label}>
              <Label x={CONTENT.left + 28} y={y + 14} size={17} anchor="start" color={palette.text}>
                {row.label}
              </Label>
              <rect x={CONTENT.left + 240} y={y} width={row.before} height={12} rx={6} fill={palette.border} />
              <rect
                x={CONTENT.left + 240}
                y={y + 16}
                width={row.after}
                height={12}
                rx={6}
                fill={withAlpha(row.tone, 0.85)}
              />
              <Label x={CONTENT.left + 600} y={y + 14} size={16} anchor="start" color={row.tone}>
                {row.text}
              </Label>
            </g>
          );
        })}
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5 */

function TokenPlanScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const SPREAD = 6.0;
  const spread = beat(frame, SPREAD, 0.35, 18);

  const ROWS = [
    { label: 'requests a second', value: '50' },
    { label: 'input tokens each', value: '\u00d7 900' },
    { label: 'output tokens each', value: '+ 250' },
    { label: 'tokens a second', value: '= 57,500' },
    { label: 'tokens a day', value: '\u2248 5 billion' },
  ];

  const BARS = [2, 7, 17, 31, 44, 38, 26, 17, 11, 7, 5, 4, 3, 2, 2, 1, 1, 1];

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 16} size={FONT.heading} color={palette.textMuted}>
        {'Plan in tokens, and plan on the distribution'}
      </Label>

      <rect
        x={CONTENT.left}
        y={140}
        width={496}
        height={326}
        rx={12}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      {ROWS.map((row, i) => (
        <g key={row.label}>
          <Label x={CONTENT.left + 28} y={190 + i * 58} size={19} anchor="start" color={palette.textMuted}>
            {row.label}
          </Label>
          <text
            x={CONTENT.left + 468}
            y={197 + i * 58}
            textAnchor="end"
            fontSize={24}
            fontWeight={700}
            fill={i >= 3 ? palette.accent : palette.text}
            style={{ fontFamily: MONO_STACK }}
          >
            {row.value}
          </text>
          {i === 2 ? (
            <line
              x1={CONTENT.left + 28}
              y1={214 + i * 58}
              x2={CONTENT.left + 468}
              y2={214 + i * 58}
              stroke={palette.border}
              strokeWidth={1.2}
            />
          ) : null}
        </g>
      ))}

      <g opacity={0.45 + 0.55 * spread}>
        <Label x={884} y={150} size={19} weight={650} color={palette.text}>
          {'Tokens per request, as a distribution'}
        </Label>
        {BARS.map((h, i) => {
          const w = 30;
          const x = 616 + i * (w + 4);
          const tall = h * 5.6;
          return (
            <rect
              key={i}
              x={x}
              y={420 - tall}
              width={w}
              height={tall}
              rx={3}
              fill={withAlpha(i >= 11 ? palette.danger : palette.data, 0.75)}
            />
          );
        })}
        <line x1={616 + 4 * 34 + 15} y1={176} x2={616 + 4 * 34 + 15} y2={442} stroke={palette.ok} strokeWidth={2} />
        <Label x={616 + 4 * 34 + 15} y={464} size={17} color={palette.ok}>
          {'median'}
        </Label>
        <line x1={616 + 13 * 34 + 15} y1={176} x2={616 + 13 * 34 + 15} y2={442} stroke={palette.danger} strokeWidth={2} />
        <Label x={616 + 13 * 34 + 15} y={464} size={17} color={palette.danger}>
          {'p99'}
        </Label>
        <Label x={884} y={500} size={17} color={palette.textMuted}>
          {'a tenfold spread is ordinary \u2014 the mean sizes nothing'}
        </Label>
      </g>

      <Label x={CONTENT.centreX} y={554} size={20} color={palette.text}>
        {'The same number sizes the fleet and the invoice.'}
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
      <Label x={CONTENT.centreX} y={248} size={FONT.heading} color={palette.accent}>
        {'Three numbers, before the feature ships'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={312}
        lines={['First token, token ceiling,', 'and what a timeout halfway through does.']}
        size={34}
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

export default function InferenceLatencyAndCost() {
  return (
    <LessonVideo title={title} eyebrow="AI Infrastructure" cues={cues}>
      <Scene from={2.4} durationInSeconds={19.6} name="ladder">
        <LadderScene />
      </Scene>

      <Scene from={22} durationInSeconds={20} name="two-latencies">
        <TwoLatenciesScene />
      </Scene>

      <Scene from={42} durationInSeconds={20} name="streaming-breaks">
        <StreamingBreaksScene />
      </Scene>

      <Scene from={62} durationInSeconds={18} name="cost">
        <CostScene />
      </Scene>

      <Scene from={80} durationInSeconds={12} name="token-plan">
        <TokenPlanScene />
      </Scene>

      <Scene from={92} durationInSeconds={7.7} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
