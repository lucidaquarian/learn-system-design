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

export const title = 'From Incident to Redesign';
export const durationInFrames = narrationDuration(cues);
export { cues };

/** Emphasis keyed to a scene-local cue in seconds. Held from frame 0 (D-029). */
const redesignBeat = (frame: number, at: number, rest = 0.45, duration = 16) =>
  heldEmphasis(frame, at * FPS, rest, duration);

const redesignActive = (seconds: number, beats: readonly number[]): number =>
  beats.reduce<number>((best, at, i) => (seconds >= at ? i : best), 0);

/** SVG does not wrap, so notes are split on word boundaries. */
function wrapAt(text: string, max: number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(' ')) {
    if ((line + ' ' + word).trim().length > max) {
      lines.push(line.trim());
      line = word;
    } else {
      line = `${line} ${word}`;
    }
  }
  if (line.trim()) lines.push(line.trim());
  return lines;
}

function RedesignBand({
  readout,
  note,
  tone,
  top = 520,
  height = 70,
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
        x={CONTENT.left + 22}
        y={top + height / 2 + 7}
        fontSize={22}
        fontWeight={700}
        fill={tone}
        style={{ fontFamily: MONO_STACK }}
      >
        {readout}
      </text>
      <Caption
        x={CONTENT.right - 22}
        y={top + 26}
        lines={[...note]}
        size={16}
        anchor="end"
        color={palette.text}
        lineHeight={1.5}
      />
    </g>
  );
}

/* ------------------------------------------------------------------ scene 1
 * The shape of the incident: a thread pool taken by one dependency, and the
 * offered line coming down to meet the served one. Both drawn at frame 0.
 */
const OFFERED = [
  1500, 1500, 1500, 1500, 1500, 1500, 1500, 1500, 1500, 1500, 1500, 1500, 1500, 1500, 1500, 300,
  300, 300, 300, 600, 1500, 1500, 1500, 1500, 1500,
] as const;
const SERVED = [
  1500, 1500, 1500, 1500, 1500, 1300, 900, 400, 60, 60, 60, 60, 60, 60, 60, 300, 300, 300, 300, 600,
  1500, 1500, 1500, 1500, 1500,
] as const;

const INCIDENT_BEATS = [0, 5.6, 11.6, 17.6] as const;

const INCIDENT_BAND = [
  {
    readout: 'fourteen findings',
    note: ['Accurate, blameless, agreed by everyone', 'in the room \u2014 and not yet a plan.'],
    tone: 'accent' as const,
  },
  {
    readout: '200 of 200 threads',
    note: ['Held by a service that seven renders in ten', 'never needed in the first place.'],
    tone: 'danger' as const,
  },
  {
    readout: 'offered line down',
    note: ['The outage ended by refusing work. Nothing', 'in the design made that cheap to do.'],
    tone: 'ok' as const,
  },
  {
    readout: '2 fixes, 12 tickets',
    note: ['Which is what a list of fourteen agreed', 'findings turns into, left as a list.'],
    tone: 'warn' as const,
  },
] as const;

function IncidentScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const index = redesignActive(seconds, INCIDENT_BEATS);
  const band = INCIDENT_BAND[index] as (typeof INCIDENT_BAND)[number];
  const bandTone =
    band.tone === 'danger'
      ? palette.danger
      : band.tone === 'ok'
        ? palette.ok
        : band.tone === 'warn'
          ? palette.warn
          : palette.accent;

  const poolX = CONTENT.left + 20;
  const poolY = 168;
  const cell = 16;
  const pitch = 20;

  const chartX = 680;
  const chartW = CONTENT.right - chartX - 20;
  const chartTop = 160;
  const chartH = 200;
  const xAt = (minute: number) => chartX + (minute / 24) * chartW;
  const yAt = (rps: number) => chartTop + chartH * (1 - rps / 1600);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'Forty-seven minutes, and what the graphs were doing'}
      </Label>

      {/* ---- the thread pool ---- */}
      <rect
        x={CONTENT.left}
        y={104}
        width={580}
        height={316}
        rx={12}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      <Label x={CONTENT.left + 20} y={136} size={19} weight={700} color={palette.text} anchor="start">
        {'200 request threads, at minute 12'}
      </Label>
      <g opacity={redesignBeat(frame, 5.6)}>
        {Array.from({ length: 200 }, (_, i) => {
          const col = i % 25;
          const row = Math.floor(i / 25);
          return (
            <rect
              key={i}
              x={poolX + col * pitch}
              y={poolY + row * pitch}
              width={cell}
              height={cell}
              rx={3}
              fill={withAlpha(palette.danger, 0.85)}
            />
          );
        })}
      </g>
      <Label x={poolX} y={poolY + 8 * pitch + 24} size={16} color={palette.danger} anchor="start">
        {'200 waiting on recommendations, at eight seconds each'}
      </Label>
      <Label x={poolX} y={poolY + 8 * pitch + 50} size={16} color={palette.textMuted} anchor="start">
        {'0 serving the seven renders in ten that do not need it'}
      </Label>

      {/* ---- offered against served ---- */}
      <rect
        x={660}
        y={104}
        width={CONTENT.right - 660}
        height={316}
        rx={12}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      <Label x={680} y={136} size={19} weight={700} color={palette.text} anchor="start">
        {'Renders a second, offered and served'}
      </Label>
      <polygon
        points={[
          ...OFFERED.map((v, i) => `${xAt(i)},${yAt(v)}`),
          ...SERVED.map((v, i) => `${xAt(SERVED.length - 1 - i)},${yAt(SERVED[SERVED.length - 1 - i]!)}`),
        ].join(' ')}
        fill={withAlpha(palette.danger, 0.22)}
      />
      <polyline
        points={OFFERED.map((v, i) => `${xAt(i)},${yAt(v)}`).join(' ')}
        fill="none"
        stroke={palette.client}
        strokeWidth={2.6}
      />
      <polyline
        points={SERVED.map((v, i) => `${xAt(i)},${yAt(v)}`).join(' ')}
        fill="none"
        stroke={palette.ok}
        strokeWidth={2.6}
      />
      <g opacity={redesignBeat(frame, 11.6, 0.35)}>
        <line x1={xAt(15)} y1={chartTop - 6} x2={xAt(15)} y2={chartTop + chartH} stroke={palette.accent} strokeWidth={2} />
        <Label x={xAt(15) + 8} y={chartTop + chartH - 16} size={15} color={palette.accent} anchor="start">
          {'edge sheds 80%'}
        </Label>
      </g>
      <Label x={680} y={chartTop + chartH + 22} size={15} color={palette.client} anchor="start">
        {'offered'}
      </Label>
      <Label x={760} y={chartTop + chartH + 22} size={15} color={palette.ok} anchor="start">
        {'served'}
      </Label>
      <Label x={CONTENT.right - 20} y={chartTop + chartH + 22} size={15} color={palette.textMuted} anchor="end">
        {'24 minutes'}
      </Label>
      <Label x={680} y={chartTop + chartH + 48} size={15} color={palette.danger} anchor="start">
        {'The gap is the incident. It closes from above.'}
      </Label>

      {/* ---- the three facts ---- */}
      {[
        { key: 'dep', text: 'Recommendations: 40 ms \u2192 8 s' },
        { key: 'pool', text: 'One pool, every dependency' },
        { key: 'need', text: '70% of renders never use it' },
      ].map((fact, i) => {
        const w = 374;
        const x = CONTENT.left + i * (w + 15);
        return (
          <g key={fact.key}>
            <rect
              x={x}
              y={436}
              width={w}
              height={62}
              rx={10}
              fill={palette.surfaceAlt}
              stroke={palette.border}
              strokeWidth={1.3}
            />
            <Label x={x + w / 2} y={473} size={18} weight={650} color={palette.text}>
              {fact.text}
            </Label>
          </g>
        );
      })}

      <RedesignBand readout={band.readout} note={band.note} tone={bandTone} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2
 * Fourteen findings, in three bins, all on screen from frame 0. The beats move
 * a focus ring between the bins rather than filling them one at a time.
 */
const BINS = [
  {
    key: 'structural',
    name: 'Structural',
    gloss: 'Describes the next incident',
    footer: 'Design input. Ranked, sequenced, funded.',
    tone: 'danger' as const,
    at: 0,
    findings: [
      'One thread pool, every dependency',
      'Sync call to a non-essential service',
      'Timeout longer than the pool\u2019s patience',
      'Shedding exists, owned by nobody',
    ],
  },
  {
    key: 'operational',
    name: 'Operational',
    gloss: 'Worked as designed; we were slow',
    footer: 'Shortens the next one. Changes no odds.',
    tone: 'warn' as const,
    at: 5.6,
    findings: [
      'Alert fired on the symptom',
      'No saturation signal per dependency',
      'Twenty-three minutes to diagnose',
      'No runbook for pool exhaustion',
    ],
  },
  {
    key: 'embarrassing',
    name: 'Embarrassing',
    gloss: 'Real, cheap, and causal of nothing',
    footer: 'Chores. Worth doing, never a plan.',
    tone: 'muted' as const,
    at: 11.6,
    findings: [
      'Runbook link deleted in March',
      'Status page twenty minutes late',
      'Severity set wrong for nine minutes',
      'Incident channel opened late',
      'Someone joined from a car park',
      'Screenshots pasted with no timestamp',
    ],
  },
] as const;

const BIN_BEATS = [0, 5.6, 11.6, 17.6] as const;

const BIN_BAND = [
  {
    readout: 'bin one: structural',
    note: ['You can describe the next incident without', 'naming this one\u2019s trigger.'],
    tone: 'danger' as const,
  },
  {
    readout: 'bin two: operational',
    note: ['A dashboard does not make the pool bigger.', 'It makes the next forty-seven minutes shorter.'],
    tone: 'warn' as const,
  },
  {
    readout: 'bin three: chores',
    note: ['Fixed first, because they are cheap and', 'because they are the ones everybody felt.'],
    tone: 'accent' as const,
  },
  {
    readout: 'prevent / shorten / cause',
    note: ['Fails all three? It is a chore, not design', 'input. Both kinds are the same size in a backlog.'],
    tone: 'ok' as const,
  },
] as const;

function BinScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const index = redesignActive(seconds, BIN_BEATS);
  const band = BIN_BAND[index] as (typeof BIN_BAND)[number];
  const bandTone =
    band.tone === 'danger'
      ? palette.danger
      : band.tone === 'warn'
        ? palette.warn
        : band.tone === 'ok'
          ? palette.ok
          : palette.accent;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'Fourteen findings, three bins, one argument'}
      </Label>

      {BINS.map((bin, i) => {
        const w = 374;
        const x = CONTENT.left + i * (w + 15);
        const tone =
          bin.tone === 'danger' ? palette.danger : bin.tone === 'warn' ? palette.warn : palette.textMuted;
        return (
          <g key={bin.key} opacity={redesignBeat(frame, bin.at)}>
            <rect
              x={x}
              y={104}
              width={w}
              height={392}
              rx={12}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            <rect x={x} y={104} width={w} height={4} rx={2} fill={tone} />
            <Label x={x + 20} y={138} size={21} weight={700} color={tone} anchor="start">
              {bin.name}
            </Label>
            {/* 38 characters at 15px is the ceiling inside a chip. */}
            <Label x={x + 20} y={162} size={15} color={palette.textMuted} anchor="start">
              {bin.gloss}
            </Label>
            {bin.findings.map((finding, j) => (
              <g key={finding}>
                <rect
                  x={x + 16}
                  y={178 + j * 50}
                  width={w - 32}
                  height={42}
                  rx={8}
                  fill={palette.surfaceAlt}
                  stroke={withAlpha(tone, 0.5)}
                  strokeWidth={1.2}
                />
                <Label x={x + 30} y={205 + j * 50} size={15} color={palette.text} anchor="start">
                  {finding}
                </Label>
              </g>
            ))}
            <line
              x1={x + 16}
              y1={452}
              x2={x + w - 16}
              y2={452}
              stroke={palette.border}
              strokeWidth={1.2}
            />
            <Label x={x + 20} y={478} size={16} weight={650} color={tone} anchor="start">
              {bin.footer}
            </Label>
            <text
              x={x + w - 20}
              y={138}
              fontSize={20}
              fontWeight={700}
              textAnchor="end"
              fill={tone}
              style={{ fontFamily: MONO_STACK }}
            >
              {String(bin.findings.length)}
            </text>
          </g>
        );
      })}

      <RedesignBand readout={band.readout} note={band.note} tone={bandTone} top={512} height={72} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3
 * Three candidate designs on three clocks, all drawn at frame 0.
 */
const CANDIDATES = [
  {
    key: 'bulkhead',
    name: 'Bulkhead and a shorter timeout',
    cost: '2 days',
    removes: 'Recommendations exhausts its own thirty threads and nothing else.',
    verdict: 'Do it this week',
    tone: 'ok' as const,
    at: 5.6,
    width: 0.08,
  },
  {
    key: 'async',
    name: 'Render first, fill the panel after',
    cost: '6 weeks',
    removes: 'The dependency leaves the render path rather than being contained.',
    verdict: 'Schedule it',
    tone: 'accent' as const,
    at: 11.6,
    width: 0.42,
  },
  {
    key: 'server',
    name: 'Replace thread-per-request',
    cost: 'a quarter',
    removes: 'Probably the right direction, and not justified by this incident.',
    verdict: 'Not from this',
    tone: 'muted' as const,
    at: 17.6,
    width: 1,
  },
] as const;

const SEQ_BEATS = [0, 5.6, 11.6, 17.6] as const;

const SEQ_BAND = [
  {
    readout: 'likelihood \u00d7 cost',
    note: ['Divided by what the fix costs. The point is', 'that three numbers get said out loud.'],
    tone: 'accent' as const,
  },
  {
    readout: 'containment, not answer',
    note: ['Write that down. A quick fix that works is', 'the best argument against funding the real one.'],
    tone: 'ok' as const,
  },
  {
    readout: 'different clocks',
    note: ['The better design touches a front end owned', 'by another team. Six weeks, scheduled.'],
    tone: 'accent' as const,
  },
  {
    readout: 'say no to the third',
    note: ['Refusing the one this incident cannot justify', 'is what keeps the first two credible.'],
    tone: 'warn' as const,
  },
] as const;

function SequenceScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const index = redesignActive(seconds, SEQ_BEATS);
  const band = SEQ_BAND[index] as (typeof SEQ_BAND)[number];
  const bandTone =
    band.tone === 'ok' ? palette.ok : band.tone === 'warn' ? palette.warn : palette.accent;

  const barX = 790;
  const barMax = CONTENT.right - barX - 160;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'The structural bin, ranked by recurrence risk'}
      </Label>

      <Label x={barX} y={104} size={15} color={palette.textMuted} anchor="start">
        {'cost to build'}
      </Label>
      <Label x={CONTENT.right - 24} y={104} size={15} color={palette.textMuted} anchor="end">
        {'verdict'}
      </Label>

      {CANDIDATES.map((candidate, i) => {
        const y = 118 + i * 124;
        const tone =
          candidate.tone === 'ok'
            ? palette.ok
            : candidate.tone === 'accent'
              ? palette.accent
              : palette.textMuted;
        return (
          <g key={candidate.key} opacity={redesignBeat(frame, candidate.at)}>
            <rect
              x={CONTENT.left}
              y={y}
              width={CONTENT.right - CONTENT.left}
              height={114}
              rx={12}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            <rect x={CONTENT.left} y={y} width={4} height={114} rx={2} fill={tone} />
            {/* 36 characters at 21px is the ceiling before the bar column. */}
            <Label x={CONTENT.left + 24} y={y + 38} size={21} weight={700} color={palette.text} anchor="start">
              {candidate.name}
            </Label>
            <Caption
              x={CONTENT.left + 24}
              y={y + 70}
              lines={wrapAt(candidate.removes, 62)}
              size={15}
              anchor="start"
              color={palette.textMuted}
              lineHeight={1.45}
            />
            <rect
              x={barX}
              y={y + 36}
              width={Math.max(barMax * candidate.width, 34)}
              height={28}
              rx={6}
              fill={withAlpha(tone, 0.75)}
            />
            <text
              x={barX}
              y={y + 84}
              fontSize={17}
              fontWeight={700}
              fill={tone}
              style={{ fontFamily: MONO_STACK }}
            >
              {candidate.cost}
            </text>
            <Label x={CONTENT.right - 24} y={y + 58} size={18} weight={650} color={tone} anchor="end">
              {candidate.verdict}
            </Label>
          </g>
        );
      })}

      <Label x={CONTENT.left} y={508} size={16} color={palette.textMuted} anchor="start">
        {'Plus one operational finding: a saturation signal per dependency, and an alert on it. Two days.'}
      </Label>

      <RedesignBand readout={band.readout} note={band.note} tone={bandTone} top={524} height={66} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4
 * The two framings of the same request, side by side, and the three rules.
 */
const ARGUMENT_RULES = [
  {
    key: 'class',
    title: 'Name the class, not the incident',
    note: 'An incident already happened, so emotionally it is over.',
  },
  {
    key: 'attach',
    title: 'Attach the work to the roadmap',
    note: 'A precondition gets scheduled. A competing priority gets deferred.',
  },
  {
    key: 'lose',
    title: 'Be willing to lose',
    note: 'A team that wins every one of these has numbers nobody believes.',
  },
] as const;

function ArgumentScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const rules = redesignBeat(frame, 5.6, 0.4);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'The same request, put two ways'}
      </Label>

      <rect
        x={CONTENT.left}
        y={106}
        width={556}
        height={176}
        rx={12}
        fill={palette.surface}
        stroke={palette.danger}
        strokeWidth={1.6}
      />
      <Label x={CONTENT.left + 24} y={144} size={20} weight={700} color={palette.danger} anchor="start">
        {'Reliability work versus features'}
      </Label>
      <Caption
        x={CONTENT.left + 24}
        y={178}
        lines={[
          'Asks the room to weigh a feeling against a plan.',
          'The plan is written down and the feeling is not,',
          'so the plan wins and the finding becomes a ticket.',
        ]}
        size={16}
        anchor="start"
        color={palette.textMuted}
        lineHeight={1.5}
      />

      <rect
        x={660}
        y={106}
        width={556}
        height={176}
        rx={12}
        fill={palette.surface}
        stroke={palette.ok}
        strokeWidth={1.6}
      />
      <Label x={684} y={144} size={20} weight={700} color={palette.ok} anchor="start">
        {'Forty-seven minutes, twice in eighteen months'}
      </Label>
      <Caption
        x={684}
        y={178}
        lines={[
          'Orders not placed and credits owed, to one',
          'significant figure from the finance team,',
          'against a fix priced at two engineer-days.',
        ]}
        size={16}
        anchor="start"
        color={palette.textMuted}
        lineHeight={1.5}
      />

      {ARGUMENT_RULES.map((rule, i) => {
        const w = 374;
        const x = CONTENT.left + i * (w + 15);
        return (
          <g key={rule.key} opacity={rules}>
            <rect
              x={x}
              y={312}
              width={w}
              height={148}
              rx={12}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            <rect x={x} y={312} width={w} height={4} rx={2} fill={palette.accent} />
            <Caption
              x={x + 20}
              y={352}
              lines={wrapAt(rule.title, 28)}
              size={19}
              anchor="start"
              color={palette.text}
              lineHeight={1.3}
            />
            <Caption
              x={x + 20}
              y={412}
              lines={wrapAt(rule.note, 42)}
              size={15}
              anchor="start"
              color={palette.textMuted}
              lineHeight={1.45}
            />
          </g>
        );
      })}

      <RedesignBand
        readout={seconds < 5.6 ? 'the room\u2019s own units' : 'three ways to land it'}
        note={
          seconds < 5.6
            ? ['Convert the outage into the numbers the', 'room already uses to make decisions.']
            : ['And if the expected cost really is smaller', 'than the fix, say so and drop it.']
        }
        tone={seconds < 5.6 ? palette.accent : palette.ok}
        top={482}
        height={92}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5
 * What the redesign creates, who holds it, and the closing question.
 */
const NEW_THINGS = [
  { key: 'limits', name: 'Per-dependency limits', note: 'Wrong the moment traffic shifts' },
  { key: 'shed', name: 'The shedding threshold', note: 'A lever with a number on it' },
  { key: 'dash', name: 'Saturation dashboard', note: 'An artefact that rots' },
] as const;

function OwnershipScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'A redesign creates new things to own'}
      </Label>

      {NEW_THINGS.map((thing, i) => {
        const w = 374;
        const x = CONTENT.left + i * (w + 15);
        return (
          <g key={thing.key}>
            <rect
              x={x}
              y={110}
              width={w}
              height={128}
              rx={12}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            <rect x={x} y={110} width={w} height={4} rx={2} fill={palette.accent} />
            <Label x={x + w / 2} y={156} size={20} weight={700} color={palette.text}>
              {thing.name}
            </Label>
            <Label x={x + w / 2} y={182} size={15} color={palette.textMuted}>
              {thing.note}
            </Label>
            <rect
              x={x + 16}
              y={196}
              width={w - 32}
              height={28}
              rx={6}
              fill={palette.surfaceAlt}
              stroke={withAlpha(palette.ok, 0.6)}
              strokeWidth={1.2}
              strokeDasharray="5 4"
            />
            <Label x={x + w / 2} y={215} size={14} color={palette.ok}>
              {'a person, and a review date'}
            </Label>
          </g>
        );
      })}

      <Label x={CONTENT.centreX} y={290} size={18} color={palette.warn}>
        {'Recommendations slowed down, and nearly all the work lands on the page team. Say that out loud.'}
      </Label>

      <Label x={CONTENT.centreX} y={356} size={FONT.heading} color={palette.textMuted}>
        {'A week after the page comes back'}
      </Label>
      <Label x={CONTENT.centreX} y={412} size={34} weight={650} color={palette.text}>
        {'Which findings describe the next incident?'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={462}
        lines={[
          'Then: what does the cheapest fix for that class cost in days,',
          'and who is named against each thing the redesign creates?',
        ]}
        size={21}
        color={palette.textMuted}
        lineHeight={1.45}
      />
      <rect
        x={CONTENT.centreX - 38}
        y={528}
        width={76}
        height={3}
        rx={2}
        fill={palette.accent}
        opacity={progress(frame, 12, 16, easeInOut)}
      />
    </Stage>
  );
}

export default function IncidentToRedesign() {
  return (
    <LessonVideo title={title} eyebrow="Senior Capstones" cues={cues}>
      <Scene from={2.4} durationInSeconds={23} name="incident">
        <IncidentScene />
      </Scene>

      <Scene from={25.4} durationInSeconds={24} name="bins">
        <BinScene />
      </Scene>

      <Scene from={49.4} durationInSeconds={22} name="sequence">
        <SequenceScene />
      </Scene>

      <Scene from={71.4} durationInSeconds={14} name="argument">
        <ArgumentScene />
      </Scene>

      <Scene from={85.4} durationInSeconds={8.4} name="ownership">
        <OwnershipScene />
      </Scene>
    </LessonVideo>
  );
}
