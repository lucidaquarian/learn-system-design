import { useCurrentFrame } from 'remotion';
import {
  Caption,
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

export const title = 'API and Schema Versioning';
export const durationInFrames = narrationDuration(cues);
export { cues };

const verBeat = (frame: number, at: number, rest = 0.45, duration = 16) =>
  heldEmphasis(frame, at * FPS, rest, duration);

/** Index of the active beat, or -1 before the first one. */
const verRinged = (seconds: number, beats: readonly number[]): number =>
  beats.reduce<number>((best, at, i) => (seconds >= at ? i : best), -1);

function VerBand({
  readout,
  note,
  tone,
  top = 524,
  height = 72,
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
      {/* 26 characters at this size is the ceiling before the note's column. */}
      <text
        x={CONTENT.left + 24}
        y={top + height / 2 + 8}
        fontSize={22}
        fontWeight={700}
        fill={tone}
        style={{ fontFamily: MONO_STACK }}
      >
        {readout}
      </text>
      <Caption
        x={CONTENT.right - 24}
        y={top + 26}
        lines={[...note]}
        size={17}
        anchor="end"
        color={palette.text}
        lineHeight={1.5}
      />
    </g>
  );
}

/* ------------------------------------------------------------------ scene 1
 * Both lists complete at frame 0 — the whole point is the comparison — with
 * the ring moving to the two cases that sit between them.
 */
const SAFE_ROWS = [
  'A new endpoint',
  'A new optional request field',
  'A new field in a response',
  'Accepting input you used to reject',
] as const;

const BREAK_ROWS = [
  'Removing or renaming anything',
  'Making an optional field required',
  'Narrowing a type or a range',
  'Rejecting input you used to accept',
] as const;

const EDGE_CASES = [
  {
    key: 'enum',
    title: 'A new enum value',
    note: ['Additive on paper. Breaks every caller', 'whose switch has no default branch.'],
  },
  {
    key: 'meaning',
    title: 'The same field, a new meaning',
    note: ['No schema diff shows it, every test', 'passes, and every caller is now wrong.'],
  },
] as const;

function BreakingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const rule = verBeat(frame, 6.0, 0.4);
  const edgeRing = verRinged(seconds, [12.0, 18.0]);

  const column = (
    x: number,
    heading: string,
    rows: readonly string[],
    tone: string,
    sign: 'plus' | 'cross',
  ) => (
    <g>
      <rect
        x={x}
        y={104}
        width={552}
        height={224}
        rx={12}
        fill={palette.surface}
        stroke={tone}
        strokeWidth={1.8}
      />
      <Label x={x + 24} y={142} size={21} weight={700} color={tone} anchor="start">
        {heading}
      </Label>
      {rows.map((row, i) => (
        <g key={row}>
          <g stroke={tone} strokeWidth={2.2} strokeLinecap="round">
            {sign === 'plus' ? (
              <>
                <line x1={x + 27} y1={176 + i * 38} x2={x + 41} y2={176 + i * 38} />
                <line x1={x + 34} y1={169 + i * 38} x2={x + 34} y2={183 + i * 38} />
              </>
            ) : (
              <>
                <line x1={x + 28} y1={170 + i * 38} x2={x + 40} y2={182 + i * 38} />
                <line x1={x + 40} y1={170 + i * 38} x2={x + 28} y2={182 + i * 38} />
              </>
            )}
          </g>
          <Label x={x + 56} y={182 + i * 38} size={17} color={palette.text} anchor="start">
            {row}
          </Label>
        </g>
      ))}
    </g>
  );

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'Would a caller written last year still work'}
      </Label>

      {column(64, 'Safe', SAFE_ROWS, palette.ok, 'plus')}
      {column(664, 'Breaks a caller', BREAK_ROWS, palette.danger, 'cross')}

      <g opacity={rule}>
        <Label x={CONTENT.centreX} y={364} size={21} weight={650} color={palette.accent}>
          {'Loosen what you accept, add to what you return'}
        </Label>
      </g>

      {/* the two cases that sit between the lists */}
      {EDGE_CASES.map((edge, i) => {
        const x = 64 + i * 600;
        const ring = i === edgeRing ? progress(frame, (i === 0 ? 12 : 18) * FPS, 14, easeInOut) : 0;
        return (
          <g key={edge.key}>
            <rect
              x={x}
              y={392}
              width={552}
              height={104}
              rx={12}
              fill={palette.surfaceAlt}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            <rect
              x={x - 4}
              y={388}
              width={560}
              height={112}
              rx={15}
              fill="none"
              stroke={palette.warn}
              strokeWidth={2}
              opacity={ring * 0.9}
            />
            <Label x={x + 24} y={424} size={19} weight={650} color={palette.warn} anchor="start">
              {edge.title}
            </Label>
            <Caption
              x={x + 24}
              y={450}
              lines={[...edge.note]}
              size={15}
              anchor="start"
              color={palette.textMuted}
              lineHeight={1.45}
            />
          </g>
        );
      })}

      <VerBand
        readout="behavioural, not structural"
        note={[
          'A linter compares schemas. Whether a change breaks',
          'depends on what the caller does with the field.',
        ]}
        tone={palette.accent}
        top={514}
        height={66}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2
 * Three strategies, drawn complete, ringed in turn.
 */
const STRATEGIES = [
  {
    key: 'url',
    title: 'In the URL',
    sample: 'GET /v2/orders/41',
    pays: [
      'Visible in logs and caches.',
      'Versions the whole API at once,',
      'so one field costs a migration.',
    ],
    best: ['A small number of callers', 'you can talk to directly.'],
  },
  {
    key: 'header',
    title: 'In a header',
    sample: 'Api-Version: 2026-04-01',
    pays: ['Can be per endpoint.', 'Harder to see in a log,', 'easy to get wrong in a cache key.'],
    best: ['One caller base, many endpoints', 'moving at different speeds.'],
  },
  {
    key: 'none',
    title: 'No version at all',
    sample: 'GET /orders/41',
    pays: [
      'No caller ever has to migrate.',
      'Nothing can be taken back,',
      'so the fields accumulate.',
    ],
    best: ['A public API, and callers', 'you will never be able to ring.'],
  },
] as const;

function StrategyScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const ringed = verRinged(frame / FPS, [0, 6.0, 12.0]);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'Three places to put the version, three bills'}
      </Label>

      {STRATEGIES.map((item, i) => {
        const x = CONTENT.left + i * 393;
        const ring = i === ringed ? progress(frame, i * 6 * FPS, 14, easeInOut) : 0;
        return (
          <g key={item.key}>
            <rect
              x={x}
              y={112}
              width={365}
              height={386}
              rx={12}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            <rect
              x={x - 4}
              y={108}
              width={373}
              height={394}
              rx={15}
              fill="none"
              stroke={palette.accent}
              strokeWidth={2}
              opacity={ring * 0.9}
            />
            <Label x={x + 24} y={156} size={22} weight={700} color={palette.text} anchor="start">
              {item.title}
            </Label>

            {/* 24 characters at 15px mono is the ceiling inside this box. */}
            <rect
              x={x + 24}
              y={180}
              width={317}
              height={48}
              rx={8}
              fill={palette.surfaceAlt}
              stroke={palette.border}
              strokeWidth={1.2}
            />
            <text
              x={x + 40}
              y={210}
              fontSize={15}
              fill={palette.accent}
              style={{ fontFamily: MONO_STACK }}
            >
              {item.sample}
            </text>

            <Label x={x + 24} y={270} size={15} color={palette.textMuted} anchor="start">
              {'What it costs'}
            </Label>
            <Caption
              x={x + 24}
              y={300}
              lines={[...item.pays]}
              size={16}
              anchor="start"
              color={palette.text}
              lineHeight={1.6}
            />

            <line
              x1={x + 24}
              y1={386}
              x2={x + 341}
              y2={386}
              stroke={palette.border}
              strokeWidth={1}
            />
            <Label x={x + 24} y={412} size={15} color={palette.textMuted} anchor="start">
              {'Best when'}
            </Label>
            <Caption
              x={x + 24}
              y={442}
              lines={[...item.best]}
              size={16}
              anchor="start"
              color={palette.text}
              lineHeight={1.6}
            />
          </g>
        );
      })}

      <VerBand
        readout="granularity, not syntax"
        note={[
          'Whole-API versions give a caller no reason to move',
          'and every reason to wait, which is why /v2 stalls.',
        ]}
        tone={palette.accent}
        top={518}
        height={66}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3
 * Expand, migrate, contract on one payload. All three phases are on screen
 * from frame 0; the ring walks, and the asymmetry lands last.
 */
const PHASES = [
  {
    key: 'expand',
    title: 'Expand',
    lines: ['{', '  "name": "Ada L.",', '  "full_name": "Ada L."', '}'],
    highlight: 2,
    note: ['Both written, old one read.', 'Any deploy order is valid.'],
  },
  {
    key: 'migrate',
    title: 'Migrate',
    lines: ['{', '  "name": "Ada L.",', '  "full_name": "Ada Lovelace"', '}'],
    highlight: 2,
    note: ['Readers move at their pace.', 'Backfill the old records.'],
  },
  {
    key: 'contract',
    title: 'Contract',
    lines: ['{', '  "full_name": "Ada Lovelace"', '}'],
    highlight: 1,
    note: ['Remove the old field once', 'nothing reads it. If you can tell.'],
  },
] as const;

function ExpandContractScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const ringed = verRinged(seconds, [0, 6.0, 12.0]);
  const asymmetry = verBeat(frame, 17.0, 0.4);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'Both shapes valid at once, for as long as it takes'}
      </Label>

      {PHASES.map((phase, i) => {
        const x = CONTENT.left + i * 393;
        const ring = i === ringed ? progress(frame, i * 6 * FPS, 14, easeInOut) : 0;
        return (
          <g key={phase.key}>
            <rect
              x={x}
              y={110}
              width={365}
              height={300}
              rx={12}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            <rect
              x={x - 4}
              y={106}
              width={373}
              height={308}
              rx={15}
              fill="none"
              stroke={palette.accent}
              strokeWidth={2}
              opacity={ring * 0.9}
            />
            <Label x={x + 24} y={152} size={23} weight={700} color={palette.text} anchor="start">
              {phase.title}
            </Label>
            <Label x={x + 341} y={152} size={16} color={palette.textMuted} anchor="end">
              {`phase ${i + 1}`}
            </Label>

            <rect
              x={x + 24}
              y={172}
              width={317}
              height={148}
              rx={8}
              fill={palette.surfaceAlt}
              stroke={palette.border}
              strokeWidth={1.2}
            />
            {/* 30 characters at 14px mono is the ceiling inside this box. */}
            {phase.lines.map((line, j) => (
              <text
                key={line}
                x={x + 38}
                y={200 + j * 30}
                fontSize={14}
                fill={j === phase.highlight ? palette.accent : palette.text}
                style={{ fontFamily: MONO_STACK }}
              >
                {line}
              </text>
            ))}

            <Caption
              x={x + 24}
              y={350}
              lines={[...phase.note]}
              size={16}
              anchor="start"
              color={palette.textMuted}
              lineHeight={1.5}
            />
          </g>
        );
      })}

      {/* the asymmetry that decides whether phase three is measurable */}
      <g opacity={asymmetry}>
        <rect
          x={CONTENT.left}
          y={428}
          width={562}
          height={86}
          rx={12}
          fill={withAlpha(palette.ok, 0.12)}
          stroke={palette.ok}
          strokeWidth={1.6}
        />
        <Label
          x={CONTENT.left + 24}
          y={462}
          size={19}
          weight={650}
          color={palette.ok}
          anchor="start"
        >
          {'A request field: countable'}
        </Label>
        <Label x={CONTENT.left + 24} y={492} size={16} color={palette.text} anchor="start">
          {'Who still sends it, by caller, by day.'}
        </Label>

        <rect
          x={654}
          y={428}
          width={562}
          height={86}
          rx={12}
          fill={withAlpha(palette.danger, 0.12)}
          stroke={palette.danger}
          strokeWidth={1.6}
        />
        <Label x={678} y={462} size={19} weight={650} color={palette.danger} anchor="start">
          {'A response field: not'}
        </Label>
        <Label x={678} y={492} size={16} color={palette.text} anchor="start">
          {'Nothing says which parts were read.'}
        </Label>
      </g>

      <VerBand
        readout="expand, migrate, contract"
        note={[
          'The same three phases for an API field and a column,',
          'and the reason deploy order stops mattering.',
        ]}
        tone={palette.accent}
        top={528}
        height={62}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4
 * Where the branch lives. Both arrangements are drawn at frame 0.
 */
function EdgeScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const edge = verBeat(frame, 5.0, 0.5);

  const core = (x: number, w: number, tone: string, scattered: boolean) => (
    <g>
      <rect
        x={x}
        y={170}
        width={w}
        height={230}
        rx={12}
        fill={palette.surface}
        stroke={tone}
        strokeWidth={1.8}
      />
      <Label x={x + w / 2} y={204} size={19} weight={700} color={palette.text}>
        {'Business logic'}
      </Label>
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <rect
            x={x + 24}
            y={222 + i * 42}
            width={w - 48}
            height={32}
            rx={6}
            fill={palette.surfaceAlt}
            stroke={palette.border}
            strokeWidth={1.1}
          />
          <Label
            x={x + 40}
            y={238 + i * 42}
            size={14}
            mono
            anchor="start"
            color={scattered && i % 2 === 0 ? palette.danger : palette.textMuted}
          >
            {scattered && i % 2 === 0 ? 'if (version >= 2) { ... }' : 'one path, no versions'}
          </Label>
        </g>
      ))}
    </g>
  );

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'Where the branch lives decides what a version costs'}
      </Label>

      <Label x={314} y={136} size={21} weight={650} color={palette.danger}>
        {'Branch in the logic'}
      </Label>
      {core(64, 500, palette.danger, true)}
      <Caption
        x={314}
        y={432}
        lines={['Every later change has two paths,', 'and only one of them is exercised.']}
        size={16}
        color={palette.textMuted}
        lineHeight={1.5}
      />

      <g opacity={edge}>
        <Label x={925} y={136} size={21} weight={650} color={palette.ok}>
          {'Branch at the edge'}
        </Label>
        {core(706, 440, palette.ok, false)}
        <rect
          x={650}
          y={170}
          width={40}
          height={230}
          rx={8}
          fill={withAlpha(palette.ok, 0.22)}
          stroke={palette.ok}
          strokeWidth={1.5}
        />
        <rect
          x={1162}
          y={170}
          width={40}
          height={230}
          rx={8}
          fill={withAlpha(palette.ok, 0.22)}
          stroke={palette.ok}
          strokeWidth={1.5}
        />
        <Label x={670} y={418} size={14} color={palette.ok}>
          {'up'}
        </Label>
        <Label x={1182} y={418} size={14} color={palette.ok}>
          {'down'}
        </Label>
        <Caption
          x={925}
          y={448}
          lines={['One pair of translations per version.', 'Dropping one deletes two functions.']}
          size={16}
          color={palette.textMuted}
          lineHeight={1.5}
        />
      </g>

      <VerBand
        readout="two functions, not two paths"
        note={[
          'Two live versions is routine. Five is a product',
          'with a roadmap that nobody decided to build.',
        ]}
        tone={palette.accent}
        top={506}
        height={76}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5
 * The caller table, complete at frame 0, with the long tail lit on the cue.
 */
const CALLERS = [
  { who: 'Web checkout', version: 'v2', seen: 'now', calls: '41 M / 30d', tail: false },
  { who: 'Android 8.2', version: 'v2', seen: 'now', calls: '12 M / 30d', tail: false },
  { who: 'Android 5.1, 2019', version: 'v1', seen: 'now', calls: '180 k / 30d', tail: false },
  { who: 'Partner: Northwind', version: 'v1', seen: '6 days', calls: '900 / 30d', tail: false },
  { who: 'Quarterly reconciliation', version: 'v1', seen: '78 days', calls: '4 / 90d', tail: true },
] as const;

function CallersScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const tail = verBeat(frame, 4.0, 0.5);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'Who is calling, on what, and how often'}
      </Label>

      <Label x={CONTENT.left + 24} y={140} size={15} color={palette.textMuted} anchor="start">
        {'Caller'}
      </Label>
      <Label x={CONTENT.left + 640} y={140} size={15} color={palette.textMuted} anchor="start">
        {'Version'}
      </Label>
      <Label x={CONTENT.left + 800} y={140} size={15} color={palette.textMuted} anchor="start">
        {'Last seen'}
      </Label>
      <Label x={CONTENT.right - 24} y={140} size={15} color={palette.textMuted} anchor="end">
        {'Volume'}
      </Label>

      {CALLERS.map((caller, i) => {
        const y = 156 + i * 72;
        const tone = caller.tail ? palette.warn : palette.text;
        return (
          <g key={caller.who} opacity={caller.tail ? tail : 1}>
            <rect
              x={CONTENT.left}
              y={y}
              width={CONTENT.right - CONTENT.left}
              height={60}
              rx={10}
              fill={caller.tail ? withAlpha(palette.warn, 0.12) : palette.surface}
              stroke={caller.tail ? palette.warn : palette.border}
              strokeWidth={caller.tail ? 1.8 : 1.3}
            />
            <Label x={CONTENT.left + 24} y={y + 32} size={19} color={tone} anchor="start">
              {caller.who}
            </Label>
            <Label
              x={CONTENT.left + 640}
              y={y + 32}
              size={17}
              mono
              anchor="start"
              color={caller.version === 'v1' ? palette.warn : palette.textMuted}
            >
              {caller.version}
            </Label>
            <Label
              x={CONTENT.left + 800}
              y={y + 32}
              size={17}
              color={palette.textMuted}
              anchor="start"
            >
              {caller.seen}
            </Label>
            <Label
              x={CONTENT.right - 24}
              y={y + 32}
              size={17}
              mono
              anchor="end"
              color={palette.textMuted}
            >
              {caller.calls}
            </Label>
          </g>
        );
      })}

      <VerBand
        readout="90 days, not 7"
        note={[
          'A caller that calls four times a quarter is invisible',
          'in a week of data, and loud at quarter end.',
        ]}
        tone={palette.warn}
        top={530}
        height={62}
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
      <Label x={CONTENT.centreX} y={236} size={FONT.heading} color={palette.textMuted}>
        {'Before you remove anything'}
      </Label>
      <Label x={CONTENT.centreX} y={304} size={38} weight={650} color={palette.text}>
        {'Could you name who would notice?'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={364}
        lines={[
          'Or would you find out from them, during',
          'their quarter end rather than your release?',
        ]}
        size={25}
        color={palette.textMuted}
        lineHeight={1.45}
      />
      <rect
        x={CONTENT.centreX - 38}
        y={436}
        width={76}
        height={3}
        rx={2}
        fill={palette.accent}
        opacity={progress(frame, 12, 16, easeInOut)}
      />
    </Stage>
  );
}

export default function ApiVersioning() {
  return (
    <LessonVideo title={title} eyebrow="Designing for Change" cues={cues}>
      <Scene from={2.4} durationInSeconds={24} name="breaking">
        <BreakingScene />
      </Scene>

      <Scene from={26.4} durationInSeconds={19} name="strategies">
        <StrategyScene />
      </Scene>

      <Scene from={45.4} durationInSeconds={21} name="expand-contract">
        <ExpandContractScene />
      </Scene>

      <Scene from={66.4} durationInSeconds={12} name="edge">
        <EdgeScene />
      </Scene>

      <Scene from={78.4} durationInSeconds={9} name="callers">
        <CallersScene />
      </Scene>

      <Scene from={87.4} durationInSeconds={7.4} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
