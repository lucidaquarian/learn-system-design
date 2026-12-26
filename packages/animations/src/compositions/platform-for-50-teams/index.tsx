import { useCurrentFrame } from 'remotion';
import {
  Arrow,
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

export const title = 'Design a Platform for 50 Teams';
export const durationInFrames = narrationDuration(cues);
export { cues };

/** Emphasis keyed to a scene-local cue in seconds. Held from frame 0 (D-029). */
const platformBeat = (frame: number, at: number, rest = 0.45, duration = 16) =>
  heldEmphasis(frame, at * FPS, rest, duration);

const platformActive = (seconds: number, beats: readonly number[]): number =>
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

function PlatformBand({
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
 * The estate as it stands, and the bar a voluntary platform has to clear.
 */
const PIPELINES = [
  { name: 'Jenkins, installed 2014', teams: 12 },
  { name: 'Managed CI, standard config', teams: 9 },
  { name: 'Managed CI, forked config', teams: 7 },
  { name: 'Container images by hand', teams: 5 },
  { name: 'Terraform, per team', teams: 4 },
  { name: 'Shell scripts, team A', teams: 3 },
  { name: 'Shell scripts, team B', teams: 3 },
  { name: 'Serverless tooling', teams: 2 },
  { name: 'Vendor pipeline', teams: 2 },
  { name: 'Mobile release train', teams: 2 },
  { name: 'One engineer\u2019s laptop', teams: 1 },
] as const;

const ESTATE_BEATS = [0, 5.6, 11.6, 17.6] as const;

const ESTATE_BAND = [
  {
    readout: '11 ways to deploy',
    note: ['Two of them are shell scripts, each a team\u2019s own.', 'Secrets are handled six ways, two of them badly.'],
    tone: 'warn' as const,
  },
  {
    readout: 'no mandate',
    note: ['Usually read as a statement about rollout.', 'It is a statement about the design.'],
    tone: 'accent' as const,
  },
  {
    readout: 'fifty competitors',
    note: ['Each one exists, works, and is understood', 'by the people being asked to leave it.'],
    tone: 'danger' as const,
  },
  {
    readout: 'the adoption bar',
    note: ['Better by more than the cost of switching,', 'and repaid inside a quarter.'],
    tone: 'ok' as const,
  },
] as const;

function EstateScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const index = platformActive(seconds, ESTATE_BEATS);
  const band = ESTATE_BAND[index] as (typeof ESTATE_BAND)[number];
  const bandTone =
    band.tone === 'warn'
      ? palette.warn
      : band.tone === 'danger'
        ? palette.danger
        : band.tone === 'ok'
          ? palette.ok
          : palette.accent;

  const barX = 348;
  const perTeam = 16;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'Fifty teams, and what each of them already has'}
      </Label>

      <rect
        x={CONTENT.left}
        y={104}
        width={596}
        height={330}
        rx={12}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      <Label x={CONTENT.left + 20} y={134} size={19} weight={700} color={palette.text} anchor="start">
        {'Ways to get code into production, by teams'}
      </Label>
      {PIPELINES.map((pipeline, i) => {
        const y = 152 + i * 25;
        return (
          <g key={pipeline.name}>
            {/* 26 characters at 14px is the ceiling before the bar column. */}
            <Label x={CONTENT.left + 20} y={y + 14} size={14} color={palette.textMuted} anchor="start">
              {pipeline.name}
            </Label>
            <rect
              x={barX}
              y={y + 2}
              width={pipeline.teams * perTeam}
              height={16}
              rx={4}
              fill={withAlpha(palette.warn, 0.75)}
            />
            <text
              x={barX + pipeline.teams * perTeam + 10}
              y={y + 15}
              fontSize={13}
              fill={palette.textMuted}
              style={{ fontFamily: MONO_STACK }}
            >
              {String(pipeline.teams)}
            </text>
          </g>
        );
      })}

      {/* ---- the bar a voluntary platform has to clear ---- */}
      <rect
        x={684}
        y={104}
        width={CONTENT.right - 684}
        height={330}
        rx={12}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      <Label x={708} y={134} size={19} weight={700} color={palette.text} anchor="start">
        {'What the platform is actually competing with'}
      </Label>

      <g opacity={platformBeat(frame, 11.6)}>
        <rect
          x={708}
          y={156}
          width={228}
          height={104}
          rx={10}
          fill={palette.surfaceAlt}
          stroke={palette.border}
          strokeWidth={1.4}
        />
        <Label x={822} y={186} size={18} weight={700} color={palette.text}>
          {'What they have'}
        </Label>
        <Caption
          x={822}
          y={208}
          lines={['It exists. They built it.', 'They understand it.', 'It works.']}
          size={14}
          color={palette.textMuted}
          lineHeight={1.5}
        />
        <rect
          x={964}
          y={156}
          width={228}
          height={104}
          rx={10}
          fill={palette.surfaceAlt}
          stroke={palette.accent}
          strokeWidth={1.6}
        />
        <Label x={1078} y={186} size={18} weight={700} color={palette.accent}>
          {'What you offer'}
        </Label>
        <Caption
          x={1078}
          y={208}
          lines={['A better path, plus a', 'week of migration work', 'they did not plan.']}
          size={14}
          color={palette.textMuted}
          lineHeight={1.5}
        />
      </g>

      <g opacity={platformBeat(frame, 17.6, 0.35)}>
        <rect
          x={708}
          y={280}
          width={CONTENT.right - 708 - 24}
          height={62}
          rx={10}
          fill={withAlpha(palette.ok, 0.12)}
          stroke={palette.ok}
          strokeWidth={1.6}
        />
        <text
          x={950}
          y={306}
          fontSize={19}
          fontWeight={700}
          textAnchor="middle"
          fill={palette.ok}
          style={{ fontFamily: MONO_STACK }}
        >
          {'better \u2212 switching cost > 0'}
        </text>
        <Label x={950} y={330} size={15} color={palette.textMuted}>
          {'and repaid inside one quarter'}
        </Label>
        <Caption
          x={708}
          y={366}
          lines={[
            'Attack the switching cost, not the feature list: a platform that',
            'takes a week to adopt must be worth a week, and almost none are.',
          ]}
          size={15}
          anchor="start"
          color={palette.textMuted}
          lineHeight={1.5}
        />
      </g>

      {[
        { key: 'teams', value: '50', label: 'teams' },
        { key: 'eng', value: '420', label: 'engineers' },
        { key: 'pipes', value: '11', label: 'pipelines' },
        { key: 'secrets', value: '6', label: 'ways with secrets' },
      ].map((fact, i) => {
        const w = 277;
        const x = CONTENT.left + i * (w + 15);
        return (
          <g key={fact.key}>
            <rect
              x={x}
              y={450}
              width={w}
              height={56}
              rx={10}
              fill={palette.surfaceAlt}
              stroke={palette.border}
              strokeWidth={1.3}
            />
            <text
              x={x + 22}
              y={487}
              fontSize={24}
              fontWeight={700}
              fill={palette.accent}
              style={{ fontFamily: MONO_STACK }}
            >
              {fact.value}
            </text>
            <Label x={x + w - 22} y={487} size={16} color={palette.textMuted} anchor="end">
              {fact.label}
            </Label>
          </g>
        );
      })}

      <PlatformBand readout={band.readout} note={band.note} tone={bandTone} top={522} height={68} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2
 * What the bar implies, and the day-one scope it forces.
 */
const CONSEQUENCES = [
  {
    key: 'coverage',
    title: 'Coverage beats elegance',
    note: 'The awkward 20% decide this, and they are not a later phase.',
    at: 0,
  },
  {
    key: 'switching',
    title: 'Switching cost is the number',
    note: 'An afternoon needs only slightly better. A week needs a miracle.',
    at: 0,
  },
  {
    key: 'revert',
    title: 'Reversibility is a feature',
    note: 'Back on your own pipeline in an afternoon. Most never use it.',
    at: 5.6,
  },
] as const;

const DAY_ONE = ['Build', 'Deploy', 'Environment promotion', 'Secrets'] as const;
const LATER = ['A new runtime', 'A service mesh', 'An application framework', 'A standard metrics stack'] as const;

const SCOPE_BEATS = [0, 5.6, 11.6, 17.6] as const;

const SCOPE_BAND = [
  {
    readout: 'the awkward 20%',
    note: ['A team that keeps its scripts now watches', 'two systems, so you doubled its cost.'],
    tone: 'warn' as const,
  },
  {
    readout: 'an afternoon, both ways',
    note: ['A team that cannot go back has not adopted', 'a platform. It has made a commitment.'],
    tone: 'ok' as const,
  },
  {
    readout: 'one golden path',
    note: ['The thing all fifty teams do several times', 'a day, and nothing else yet.'],
    tone: 'ok' as const,
  },
  {
    readout: 'separable, or nothing',
    note: ['Take the deploy path, keep your own metrics.', 'If it is all-or-nothing, nothing clears the bar.'],
    tone: 'accent' as const,
  },
] as const;

function ScopeScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const index = platformActive(seconds, SCOPE_BEATS);
  const band = SCOPE_BAND[index] as (typeof SCOPE_BAND)[number];
  const bandTone =
    band.tone === 'warn' ? palette.warn : band.tone === 'ok' ? palette.ok : palette.accent;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'What the bar implies, and what fits inside it on day one'}
      </Label>

      {CONSEQUENCES.map((item, i) => {
        const w = 374;
        const x = CONTENT.left + i * (w + 15);
        return (
          <g key={item.key} opacity={platformBeat(frame, item.at)}>
            <rect
              x={x}
              y={104}
              width={w}
              height={128}
              rx={12}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            <rect x={x} y={104} width={w} height={4} rx={2} fill={palette.accent} />
            <Caption
              x={x + 20}
              y={142}
              lines={wrapAt(item.title, 26)}
              size={19}
              anchor="start"
              color={palette.text}
              lineHeight={1.3}
            />
            <Caption
              x={x + 20}
              y={192}
              lines={wrapAt(item.note, 42)}
              size={15}
              anchor="start"
              color={palette.textMuted}
              lineHeight={1.45}
            />
          </g>
        );
      })}

      {/* ---- day one against later ---- */}
      <g opacity={platformBeat(frame, 11.6)}>
        <rect
          x={CONTENT.left}
          y={256}
          width={572}
          height={240}
          rx={12}
          fill={palette.surface}
          stroke={palette.ok}
          strokeWidth={1.8}
        />
        <Label x={CONTENT.left + 24} y={292} size={21} weight={700} color={palette.ok} anchor="start">
          {'Day one'}
        </Label>
        <Label x={CONTENT.left + 548} y={292} size={16} color={palette.ok} anchor="end">
          {'adoptable in an afternoon'}
        </Label>
        {DAY_ONE.map((item, i) => (
          <g key={item}>
            <rect
              x={CONTENT.left + 20}
              y={308 + i * 44}
              width={532}
              height={36}
              rx={8}
              fill={palette.surfaceAlt}
              stroke={withAlpha(palette.ok, 0.5)}
              strokeWidth={1.2}
            />
            <Label x={CONTENT.left + 36} y={332 + i * 44} size={17} color={palette.text} anchor="start">
              {item}
            </Label>
          </g>
        ))}
      </g>

      <g opacity={platformBeat(frame, 17.6)}>
        <rect
          x={644}
          y={256}
          width={572}
          height={240}
          rx={12}
          fill={palette.surface}
          stroke={palette.border}
          strokeWidth={1.4}
        />
        <Label x={668} y={292} size={21} weight={700} color={palette.textMuted} anchor="start">
          {'Not yet'}
        </Label>
        <Label x={1192} y={292} size={16} color={palette.warn} anchor="end">
          {'each one costs a quarter'}
        </Label>
        {LATER.map((item, i) => (
          <g key={item}>
            <rect
              x={664}
              y={308 + i * 44}
              width={532}
              height={36}
              rx={8}
              fill={palette.surfaceAlt}
              stroke={palette.border}
              strokeWidth={1.2}
              strokeDasharray="6 5"
            />
            <Label x={680} y={332 + i * 44} size={17} color={palette.textMuted} anchor="start">
              {item}
            </Label>
          </g>
        ))}
      </g>

      <PlatformBand readout={band.readout} note={band.note} tone={bandTone} top={512} height={72} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3
 * The platform as a multi-tenant system: one tenant's share of a shared farm,
 * and the four controls that make it survivable.
 */
const CONTROLS = [
  { key: 'quota', name: 'Per-tenant quota', note: 'A ceiling on concurrent jobs, per team.' },
  { key: 'fair', name: 'Fair queueing', note: 'Round-robin by tenant, not first come first served.' },
  { key: 'model', name: 'Published capacity', note: 'So a team can tell whose fault a slow build is.' },
  { key: 'rings', name: 'Rings for your own releases', note: 'Platform services in ring zero, then volunteers.' },
] as const;

const TENANT_BEATS = [0, 5.6, 11.6, 17.6] as const;

const TENANT_BAND = [
  {
    readout: 'one build farm',
    note: ['Fifty tenants on shared capacity, with every', 'property that implies.'],
    tone: 'accent' as const,
  },
  {
    readout: '400 jobs, one merge',
    note: ['One team\u2019s monorepo fans out and the other', 'forty-nine wait behind it.'],
    tone: 'danger' as const,
  },
  {
    readout: 'judged more harshly',
    note: ['Their slow pipeline is their problem. Yours', 'breaks fifty teams who chose to depend on you.'],
    tone: 'warn' as const,
  },
  {
    readout: 'settle it in advance',
    note: ['Broken tests are theirs. A dead cache layer', 'is yours. That line gets argued at 3am.'],
    tone: 'ok' as const,
  },
] as const;

function TenantScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const index = platformActive(seconds, TENANT_BEATS);
  const band = TENANT_BAND[index] as (typeof TENANT_BAND)[number];
  const bandTone =
    band.tone === 'danger'
      ? palette.danger
      : band.tone === 'warn'
        ? palette.warn
        : band.tone === 'ok'
          ? palette.ok
          : palette.accent;

  const slotX = CONTENT.left + 20;
  const pitch = 11;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'The platform is a multi-tenant system, and gets judged as one'}
      </Label>

      <rect
        x={CONTENT.left}
        y={104}
        width={596}
        height={254}
        rx={12}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      <Label x={CONTENT.left + 20} y={136} size={19} weight={700} color={palette.text} anchor="start">
        {'Build farm, 500 job slots, one busy morning'}
      </Label>
      <g opacity={platformBeat(frame, 5.6)}>
        {Array.from({ length: 500 }, (_, i) => {
          const col = i % 50;
          const row = Math.floor(i / 50);
          const mine = i < 400;
          return (
            <rect
              key={i}
              x={slotX + col * pitch}
              y={162 + row * 15}
              width={9}
              height={11}
              rx={2}
              fill={mine ? withAlpha(palette.danger, 0.85) : withAlpha(palette.ok, 0.7)}
            />
          );
        })}
      </g>
      <Label x={slotX} y={336} size={16} color={palette.danger} anchor="start">
        {'400 slots: one team\u2019s monorepo, on one merge'}
      </Label>
      <Label x={CONTENT.left + 576} y={336} size={16} color={palette.ok} anchor="end">
        {'100 left for 49 teams'}
      </Label>

      {CONTROLS.map((control, i) => {
        const y = 106 + i * 64;
        return (
          <g key={control.key} opacity={platformBeat(frame, 11.6)}>
            <rect
              x={684}
              y={y}
              width={CONTENT.right - 684}
              height={56}
              rx={10}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            <rect x={684} y={y} width={4} height={56} rx={2} fill={palette.ok} />
            {/* 30 characters at 18px before the note column. */}
            <Label x={708} y={y + 24} size={18} weight={700} color={palette.text} anchor="start">
              {control.name}
            </Label>
            <Label x={708} y={y + 45} size={15} color={palette.textMuted} anchor="start">
              {control.note}
            </Label>
          </g>
        );
      })}

      <g opacity={platformBeat(frame, 17.6, 0.4)}>
        <rect
          x={CONTENT.left}
          y={370}
          width={572}
          height={134}
          rx={12}
          fill={palette.surface}
          stroke={palette.border}
          strokeWidth={1.4}
        />
        <Label x={CONTENT.left + 24} y={404} size={18} weight={700} color={palette.textMuted} anchor="start">
          {'Tenant incident'}
        </Label>
        <Caption
          x={CONTENT.left + 24}
          y={436}
          lines={[
            'Their tests fail. Their image will not build.',
            'Their quota is exhausted, which is the quota',
            'working rather than the platform failing.',
          ]}
          size={15}
          anchor="start"
          color={palette.textMuted}
          lineHeight={1.45}
        />
        <rect
          x={644}
          y={370}
          width={572}
          height={134}
          rx={12}
          fill={palette.surface}
          stroke={palette.danger}
          strokeWidth={1.6}
        />
        <Label x={668} y={404} size={18} weight={700} color={palette.danger} anchor="start">
          {'Platform incident'}
        </Label>
        <Caption
          x={668}
          y={436}
          lines={[
            'The cache layer is down. The queue is stuck.',
            'A config change to the build system broke',
            'fifty teams at once, which is a release.',
          ]}
          size={15}
          anchor="start"
          color={palette.textMuted}
          lineHeight={1.45}
        />
      </g>

      <PlatformBand readout={band.readout} note={band.note} tone={bandTone} top={518} height={70} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4
 * Three cohorts, and the tier for the teams that never move.
 */
const COHORTS = [
  {
    key: 'new',
    name: 'New services',
    action: 'Default to the platform',
    note: 'Nearly free, and the only cohort that grows by itself.',
    tone: 'ok' as const,
  },
  {
    key: 'pain',
    name: 'Teams in pain',
    action: 'Migrate them by hand',
    note: 'Not scalable, not meant to be. They become your references.',
    tone: 'accent' as const,
  },
  {
    key: 'fine',
    name: 'Teams that are fine',
    action: 'Leave them alone',
    note: 'Chasing a working pipeline burns credibility you will need.',
    tone: 'muted' as const,
  },
] as const;

function CohortScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const tier = platformBeat(frame, 5.6, 0.4);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'Three cohorts, handled three ways'}
      </Label>

      {COHORTS.map((cohort, i) => {
        const w = 374;
        const x = CONTENT.left + i * (w + 15);
        const tone =
          cohort.tone === 'ok'
            ? palette.ok
            : cohort.tone === 'accent'
              ? palette.accent
              : palette.textMuted;
        return (
          <g key={cohort.key}>
            <rect
              x={x}
              y={104}
              width={w}
              height={176}
              rx={12}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            <rect x={x} y={104} width={w} height={4} rx={2} fill={tone} />
            <Label x={x + w / 2} y={146} size={21} weight={700} color={palette.text}>
              {cohort.name}
            </Label>
            <Label x={x + w / 2} y={180} size={18} weight={650} color={tone}>
              {cohort.action}
            </Label>
            <Caption
              x={x + w / 2}
              y={212}
              lines={wrapAt(cohort.note, 36)}
              size={15}
              color={palette.textMuted}
              lineHeight={1.5}
            />
          </g>
        );
      })}

      <g opacity={tier}>
        <rect
          x={CONTENT.left}
          y={300}
          width={CONTENT.right - CONTENT.left}
          height={172}
          rx={12}
          fill={palette.surface}
          stroke={palette.warn}
          strokeWidth={1.8}
        />
        <Label x={CONTENT.left + 24} y={338} size={21} weight={700} color={palette.warn} anchor="start">
          {'And the teams that never move'}
        </Label>
        {[
          'They keep their pipeline, and the pager that comes with it.',
          'They produce their own compliance evidence.',
          'They get best-effort help, on a weekday.',
        ].map((line, i) => (
          <Label
            key={line}
            x={CONTENT.left + 24}
            y={372 + i * 30}
            size={17}
            color={palette.text}
            anchor="start"
          >
            {line}
          </Label>
        ))}
        <Label x={CONTENT.right - 24} y={452} size={16} color={palette.textMuted} anchor="end">
          {'Tell them before they decide. A second tier discovered later reads as punishment.'}
        </Label>
      </g>

      <PlatformBand
        readout={seconds < 5.6 ? 'instrument adoption' : 'write the tier down'}
        note={
          seconds < 5.6
            ? ['Services on it, deploys through it, teams', 'with at least one. Otherwise you hear anecdotes.']
            : ['And if the platform becomes the only route', 'to production, that is a mandate. Say so.']
        }
        tone={seconds < 5.6 ? palette.accent : palette.warn}
        top={488}
        height={92}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5 */
function OwnsScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'Adopting the path transfers nothing else'}
      </Label>

      <rect
        x={CONTENT.left}
        y={104}
        width={520}
        height={150}
        rx={12}
        fill={palette.surface}
        stroke={palette.accent}
        strokeWidth={1.8}
      />
      <Label x={CONTENT.left + 24} y={140} size={20} weight={700} color={palette.accent} anchor="start">
        {'The platform team owns'}
      </Label>
      <Caption
        x={CONTENT.left + 24}
        y={170}
        lines={['The build and deploy path, the secrets', 'service, the shared runtime, and the', 'capacity behind all three.']}
        size={16}
        anchor="start"
        color={palette.textMuted}
        lineHeight={1.5}
      />

      <Arrow
        from={{ x: 596, y: 180 }}
        to={{ x: 692, y: 180 }}
        progress={1}
        color={palette.border}
        width={2.2}
      />

      <rect
        x={696}
        y={104}
        width={520}
        height={150}
        rx={12}
        fill={palette.surface}
        stroke={palette.ok}
        strokeWidth={1.8}
      />
      <Label x={720} y={140} size={20} weight={700} color={palette.ok} anchor="start">
        {'Each consuming team still owns'}
      </Label>
      <Caption
        x={720}
        y={170}
        lines={['Its availability, its pager, its data and', 'its business logic \u2014 and the action of', 'deploying, even when doing it would be faster.']}
        size={16}
        anchor="start"
        color={palette.textMuted}
        lineHeight={1.5}
      />

      <Label x={CONTENT.centreX} y={296} size={18} color={palette.warn}>
        {'The failure mode: the platform team quietly becomes the deploy team, one helpful ticket at a time.'}
      </Label>

      <Label x={CONTENT.centreX} y={360} size={FONT.heading} color={palette.textMuted}>
        {'Before the first capability ships'}
      </Label>
      <Label x={CONTENT.centreX} y={414} size={34} weight={650} color={palette.text}>
        {'How many hours does adopting this take?'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={464}
        lines={[
          'Then: how many to go back, and what exactly does a team',
          'that never adopts stop being entitled to?',
        ]}
        size={21}
        color={palette.textMuted}
        lineHeight={1.45}
      />
      <rect
        x={CONTENT.centreX - 38}
        y={530}
        width={76}
        height={3}
        rx={2}
        fill={palette.accent}
        opacity={progress(frame, 12, 16, easeInOut)}
      />
    </Stage>
  );
}

export default function PlatformForFiftyTeams() {
  return (
    <LessonVideo title={title} eyebrow="Senior Capstones" cues={cues}>
      <Scene from={2.4} durationInSeconds={23} name="estate">
        <EstateScene />
      </Scene>

      <Scene from={25.4} durationInSeconds={23} name="scope">
        <ScopeScene />
      </Scene>

      <Scene from={48.4} durationInSeconds={22} name="tenants">
        <TenantScene />
      </Scene>

      <Scene from={70.4} durationInSeconds={14} name="cohorts">
        <CohortScene />
      </Scene>

      <Scene from={84.4} durationInSeconds={8.4} name="owns">
        <OwnsScene />
      </Scene>
    </LessonVideo>
  );
}
