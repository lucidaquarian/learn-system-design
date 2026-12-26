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

export const title = 'Sunset a Legacy System';
export const durationInFrames = narrationDuration(cues);
export { cues };

/** Emphasis keyed to a scene-local cue in seconds. Held from frame 0 (D-029). */
const sunsetBeat = (frame: number, at: number, rest = 0.45, duration = 16) =>
  heldEmphasis(frame, at * FPS, rest, duration);

const sunsetActive = (seconds: number, beats: readonly number[]): number =>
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

function SunsetBand({
  readout,
  note,
  tone,
  top = 516,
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
 * Who still uses it. Three sources, the funnel they produce, and the account
 * at the bottom of the volume ranking. All drawn from frame 0.
 */
const SOURCES = [
  {
    key: 'logs',
    name: 'Request logs',
    value: '180',
    unit: 'accounts, last quarter',
    bias: 'A third are service accounts and shared keys that name nobody.',
  },
  {
    key: 'entitlement',
    name: 'Entitlements',
    value: '412',
    unit: 'accounts permitted',
    bias: 'Overcounts hugely, and it is the list renewals are written against.',
  },
  {
    key: 'billing',
    name: 'Billing lines',
    value: '207',
    unit: 'accounts charged',
    bias: 'The list that gets attention the moment you propose removing it.',
  },
] as const;

const FUNNEL = [
  { key: 'entitled', label: 'Entitled', value: 412 },
  { key: 'quarter', label: 'Active this quarter', value: 180 },
  { key: 'week', label: 'Active this week', value: 31 },
  { key: 'human', label: 'Not an unowned cron job', value: 25 },
] as const;

const INVENTORY_BEATS = [0, 5.6, 11.6, 17.6, 23.0, 28.6] as const;

const INVENTORY_BAND = [
  {
    readout: 'replaced in 2019',
    note: ['Still running, on an operating system that', 'left support in March, maintained by nobody.'],
    tone: 'warn' as const,
  },
  {
    readout: 'decided, not done',
    note: ['The decision was two years ago. The work', 'has not started, and everybody knows why.'],
    tone: 'warn' as const,
  },
  {
    readout: 'three wrong lists',
    note: ['Each is wrong in a different direction, so', 'the inventory is the reconciliation.'],
    tone: 'accent' as const,
  },
  {
    readout: '412 \u2192 180 \u2192 31 \u2192 25',
    note: ['Six of the thirty-one are internal scheduled', 'jobs that nobody owns.'],
    tone: 'accent' as const,
  },
  {
    readout: '1 call in 90 days',
    note: ['Bottom of any volume ranking, and it is a', 'filing with a legal deadline.'],
    tone: 'danger' as const,
  },
  {
    readout: 'rank by consequence',
    note: ['Frequency and importance are uncorrelated', 'here, and often inverted.'],
    tone: 'ok' as const,
  },
] as const;

function InventoryScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const index = sunsetActive(seconds, INVENTORY_BEATS);
  const band = INVENTORY_BAND[index] as (typeof INVENTORY_BAND)[number];
  const bandTone =
    band.tone === 'warn'
      ? palette.warn
      : band.tone === 'danger'
        ? palette.danger
        : band.tone === 'ok'
          ? palette.ok
          : palette.accent;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'Nobody knows who still uses it'}
      </Label>

      {[
        { key: 'cost', text: '\u00a340,000 a month' },
        { key: 'os', text: 'Operating system out of support' },
        { key: 'owner', text: 'Maintained by nobody' },
      ].map((fact, i) => {
        const w = 374;
        const x = CONTENT.left + i * (w + 15);
        return (
          <g key={fact.key} opacity={sunsetBeat(frame, 5.6)}>
            <rect
              x={x}
              y={96}
              width={w}
              height={50}
              rx={9}
              fill={palette.surfaceAlt}
              stroke={palette.border}
              strokeWidth={1.3}
            />
            <Label x={x + w / 2} y={127} size={17} weight={650} color={palette.warn}>
              {fact.text}
            </Label>
          </g>
        );
      })}

      {SOURCES.map((source, i) => {
        const w = 374;
        const x = CONTENT.left + i * (w + 15);
        return (
          <g key={source.key} opacity={sunsetBeat(frame, 11.6)}>
            <rect
              x={x}
              y={160}
              width={w}
              height={110}
              rx={12}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            <rect x={x} y={160} width={w} height={4} rx={2} fill={palette.accent} />
            <Label x={x + 20} y={192} size={18} weight={700} color={palette.text} anchor="start">
              {source.name}
            </Label>
            <text
              x={x + w - 20}
              y={194}
              fontSize={22}
              fontWeight={700}
              textAnchor="end"
              fill={palette.accent}
              style={{ fontFamily: MONO_STACK }}
            >
              {source.value}
            </text>
            <Label x={x + 20} y={214} size={14} color={palette.textMuted} anchor="start">
              {source.unit}
            </Label>
            <Caption
              x={x + 20}
              y={236}
              lines={wrapAt(source.bias, 42)}
              size={14}
              anchor="start"
              color={palette.textMuted}
              lineHeight={1.4}
            />
          </g>
        );
      })}

      {/* ---- the funnel the three produce ---- */}
      <g opacity={sunsetBeat(frame, 17.6)}>
        {FUNNEL.map((step, i) => {
          const w = 272;
          const x = CONTENT.left + i * (w + 22);
          const h = 20 + (step.value / 412) * 46;
          return (
            <g key={step.key}>
              <rect
                x={x}
                y={352 - h}
                width={w}
                height={h}
                rx={6}
                fill={withAlpha(palette.accent, 0.7)}
              />
              <text
                x={x + 14}
                y={344}
                fontSize={20}
                fontWeight={700}
                fill={palette.bg}
                style={{ fontFamily: MONO_STACK }}
              >
                {String(step.value)}
              </text>
              <Label x={x} y={374} size={15} color={palette.textMuted} anchor="start">
                {step.label}
              </Label>
            </g>
          );
        })}
      </g>

      {/* ---- the account at the bottom of the ranking ---- */}
      <g opacity={sunsetBeat(frame, 23.0)}>
        <rect
          x={CONTENT.left}
          y={396}
          width={CONTENT.right - CONTENT.left}
          height={104}
          rx={12}
          fill={palette.surface}
          stroke={palette.danger}
          strokeWidth={1.8}
        />
        <Label x={CONTENT.left + 24} y={428} size={19} weight={700} color={palette.danger} anchor="start">
          {'Last on the volume-ranked list'}
        </Label>
        <Caption
          x={CONTENT.left + 24}
          y={456}
          lines={[
            'One account, one endpoint, one call in ninety days \u2014 and it is the quarterly',
            'regulatory filing of the largest customer in the company.',
          ]}
          size={16}
          anchor="start"
          color={palette.text}
          lineHeight={1.5}
        />
        <text
          x={CONTENT.right - 32}
          y={452}
          fontSize={34}
          fontWeight={700}
          textAnchor="end"
          fill={palette.danger}
          style={{ fontFamily: MONO_STACK }}
        >
          {'180th of 180'}
        </text>
        <Label x={CONTENT.right - 32} y={476} size={15} color={palette.textMuted} anchor="end">
          {'by call volume'}
        </Label>
      </g>

      <SunsetBand readout={band.readout} note={band.note} tone={bandTone} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2
 * The ladder. All five rungs from frame 0; the beats move the emphasis up it.
 */
const RUNGS = [
  {
    key: 'do-it',
    name: 'Migrate them yourself',
    note: 'Convert the standard cases and show them the result.',
    chip: 'moves the bulk',
    at: 0,
    tone: 'ok' as const,
  },
  {
    key: 'incentive',
    name: 'Incentives',
    note: 'Free migration help, features, sometimes a price difference.',
    chip: 'works on the willing',
    at: 5.6,
    tone: 'ok' as const,
  },
  {
    key: 'date',
    name: 'The date, in every renewal',
    note: 'New accounts cannot have it at all. The date leaves engineering.',
    chip: 'makes it real',
    at: 5.6,
    tone: 'accent' as const,
  },
  {
    key: 'trial',
    name: 'Trial shutdown, announced',
    note: 'Two hours, in business hours, repeated longer a month later.',
    chip: 'finds the forgotten',
    at: 11.6,
    tone: 'warn' as const,
  },
  {
    key: 'off',
    name: 'Read-only, then off',
    note: 'The last rung, and the first one you cannot climb back down.',
    chip: 'irreversible',
    at: 11.6,
    tone: 'danger' as const,
  },
] as const;

const LADDER_BEATS = [0, 5.6, 11.6, 17.6] as const;

const LADDER_BAND = [
  {
    readout: 'perform, don\u2019t request',
    note: ['A migration you do for them is worth ten', 'you ask them to do.'],
    tone: 'ok' as const,
  },
  {
    readout: 'climb in order',
    note: ['Each rung costs more credibility than the', 'one below it, so do not skip.'],
    tone: 'accent' as const,
  },
  {
    readout: 'two hours, announced',
    note: ['Nothing finds a forgotten dependency like', 'the system not working. Staff it like an incident.'],
    tone: 'warn' as const,
  },
  {
    readout: 'move it at most once',
    note: ['A date moved twice is a preference, and', 'every later deadline is discounted.'],
    tone: 'danger' as const,
  },
] as const;

function LadderScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const index = sunsetActive(seconds, LADDER_BEATS);
  const band = LADDER_BAND[index] as (typeof LADDER_BAND)[number];
  const bandTone =
    band.tone === 'ok'
      ? palette.ok
      : band.tone === 'warn'
        ? palette.warn
        : band.tone === 'danger'
          ? palette.danger
          : palette.accent;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'A ladder, climbed in order, resting on one date'}
      </Label>

      {RUNGS.map((rung, i) => {
        const y = 110 + i * 78;
        const x = CONTENT.left + i * 18;
        const w = CONTENT.right - CONTENT.left - i * 18;
        const tone =
          rung.tone === 'ok'
            ? palette.ok
            : rung.tone === 'accent'
              ? palette.accent
              : rung.tone === 'warn'
                ? palette.warn
                : palette.danger;
        return (
          <g key={rung.key} opacity={sunsetBeat(frame, rung.at)}>
            <rect
              x={x}
              y={y}
              width={w}
              height={68}
              rx={11}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            <rect x={x} y={y} width={5} height={68} rx={2} fill={tone} />
            <text
              x={x + 26}
              y={y + 44}
              fontSize={18}
              fontWeight={700}
              fill={palette.textMuted}
              style={{ fontFamily: MONO_STACK }}
            >
              {String(i + 1)}
            </text>
            {/* 30 characters at 20px before the note column. */}
            <Label x={x + 60} y={y + 30} size={20} weight={700} color={palette.text} anchor="start">
              {rung.name}
            </Label>
            <Label x={x + 60} y={y + 54} size={15} color={palette.textMuted} anchor="start">
              {rung.note}
            </Label>
            <Label x={x + w - 22} y={y + 42} size={17} weight={650} color={tone} anchor="end">
              {rung.chip}
            </Label>
          </g>
        );
      })}

      <SunsetBand readout={band.readout} note={band.note} tone={bandTone} top={512} height={74} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3
 * The three options for the accounts that never move.
 */
const OPTIONS = [
  {
    key: 'carry',
    name: 'Carry them',
    note: 'A frozen, read-only instance with a support level and a price. You have not sunset it; you have made it quieter.',
    tone: 'warn' as const,
  },
  {
    key: 'pay',
    name: 'Pay to move them',
    note: 'Fund the engineering on their side. For a large account this is cheaper than carrying the system.',
    tone: 'ok' as const,
  },
  {
    key: 'lose',
    name: 'Lose them',
    note: 'Sometimes the right trade. A priced decision with a name against it, taken in daylight.',
    tone: 'danger' as const,
  },
] as const;

function NeverScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'Some accounts will never move. Choose now, not on the night.'}
      </Label>

      {OPTIONS.map((option, i) => {
        const w = 374;
        const x = CONTENT.left + i * (w + 15);
        const tone =
          option.tone === 'ok' ? palette.ok : option.tone === 'warn' ? palette.warn : palette.danger;
        return (
          <g key={option.key}>
            <rect
              x={x}
              y={110}
              width={w}
              height={222}
              rx={12}
              fill={palette.surface}
              stroke={tone}
              strokeWidth={1.6}
            />
            <rect x={x} y={110} width={w} height={4} rx={2} fill={tone} />
            <Label x={x + w / 2} y={158} size={23} weight={700} color={tone}>
              {option.name}
            </Label>
            <Caption
              x={x + w / 2}
              y={196}
              lines={wrapAt(option.note, 34)}
              size={16}
              color={palette.textMuted}
              lineHeight={1.55}
            />
          </g>
        );
      })}

      <g opacity={sunsetBeat(frame, 5.6, 0.4)}>
        <rect
          x={CONTENT.left}
          y={352}
          width={CONTENT.right - CONTENT.left}
          height={132}
          rx={12}
          fill={palette.surface}
          stroke={palette.danger}
          strokeWidth={1.8}
        />
        <Label x={CONTENT.left + 24} y={390} size={20} weight={700} color={palette.danger} anchor="start">
          {'What is not an option'}
        </Label>
        <Caption
          x={CONTENT.left + 24}
          y={422}
          lines={[
            'Discovering on the last day that two accounts are still calling, and quietly',
            'extending by a quarter \u2014 which is what happens when none of the three was chosen,',
            'and when the person choosing is an engineer at eleven at night.',
          ]}
          size={16}
          anchor="start"
          color={palette.text}
          lineHeight={1.5}
        />
      </g>

      <SunsetBand
        readout={seconds < 5.6 ? 'three honest options' : 'who may lose revenue'}
        note={
          seconds < 5.6
            ? ['Every sunset ends with a handful of accounts', 'that did not move. Plan for them.']
            : ['The choice belongs to someone allowed to', 'lose revenue, and it is made in advance.']
        }
        tone={seconds < 5.6 ? palette.accent : palette.ok}
        top={500}
        height={78}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4
 * Off is reversible; deleted is not. And the obligations that outlive both.
 */
const ARCHIVE_QUESTIONS = [
  { key: 'what', q: 'What must be kept, and for how long?', note: 'Contract, regulation and policy will disagree.' },
  { key: 'form', q: 'In what form?', note: 'A format whose only reader is the thing you are deleting is not an archive.' },
  { key: 'read', q: 'Who can read it, and have they?', note: 'Restore it on new infrastructure before the old system goes.' },
  { key: 'delete', q: 'What must be deleted?', note: 'A copy kept forever can be a breach rather than a precaution.' },
] as const;

function ArchiveScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const questions = sunsetBeat(frame, 6.0, 0.4);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'Switching it off is reversible. Deleting the data is not.'}
      </Label>

      <rect
        x={CONTENT.left}
        y={110}
        width={556}
        height={130}
        rx={12}
        fill={palette.surface}
        stroke={palette.ok}
        strokeWidth={1.8}
      />
      <Label x={CONTENT.left + 24} y={148} size={21} weight={700} color={palette.ok} anchor="start">
        {'Service off'}
      </Label>
      <Caption
        x={CONTENT.left + 24}
        y={178}
        lines={['A service can be turned back on. Keep the data', 'and wait \u2014 a fortnight of silence after shutdown', 'costs only storage.']}
        size={15}
        anchor="start"
        color={palette.textMuted}
        lineHeight={1.45}
      />

      <text
        x={660}
        y={178}
        fontSize={15}
        fontWeight={700}
        textAnchor="middle"
        fill={palette.textMuted}
        style={{ fontFamily: MONO_STACK }}
      >
        {'months'}
      </text>

      <rect
        x={700}
        y={110}
        width={516}
        height={130}
        rx={12}
        fill={palette.surface}
        stroke={palette.danger}
        strokeWidth={1.8}
      />
      <Label x={724} y={148} size={21} weight={700} color={palette.danger} anchor="start">
        {'Data deleted'}
      </Label>
      <Caption
        x={724}
        y={178}
        lines={['The one step with no way back, and the one most', 'often done quietly as cleanup, weeks after', 'everybody stopped watching.']}
        size={15}
        anchor="start"
        color={palette.textMuted}
        lineHeight={1.45}
      />

      {ARCHIVE_QUESTIONS.map((item, i) => {
        const w = 277;
        const x = CONTENT.left + i * (w + 15);
        return (
          <g key={item.key} opacity={questions}>
            <rect
              x={x}
              y={258}
              width={w}
              height={168}
              rx={12}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            <rect x={x} y={258} width={w} height={4} rx={2} fill={palette.accent} />
            <Caption
              x={x + 18}
              y={296}
              lines={wrapAt(item.q, 24)}
              size={18}
              anchor="start"
              color={palette.text}
              lineHeight={1.35}
            />
            <Caption
              x={x + 18}
              y={358}
              lines={wrapAt(item.note, 30)}
              size={14}
              anchor="start"
              color={palette.textMuted}
              lineHeight={1.45}
            />
          </g>
        );
      })}

      <Label x={CONTENT.centreX} y={462} size={18} color={palette.warn}>
        {'An archive has a running cost and an owner for years, which never makes it into the original proposal.'}
      </Label>

      <SunsetBand
        readout={seconds < 6.0 ? 'separate them' : 'retention outlives it'}
        note={
          seconds < 6.0
            ? ['Switch the service off, keep the data, and', 'wait. It costs only storage.']
            : ['Periods are written against the data, not', 'the system, and run years past shutdown.']
        }
        tone={seconds < 6.0 ? palette.ok : palette.accent}
        top={486}
        height={88}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5 */
const PAGER_PHASES = [
  { key: 'migrate', label: 'Migration', who: 'Full team' },
  { key: 'trial', label: 'Trial shutdowns', who: 'Full team' },
  { key: 'readonly', label: 'Read-only', who: 'Reduced team' },
  { key: 'last', label: 'The last day', who: 'Named engineer' },
  { key: 'archive', label: 'After shutdown', who: 'A lasting home' },
] as const;

function PagerScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'The pager cannot shrink to zero before the system is off'}
      </Label>

      {PAGER_PHASES.map((phase, i) => {
        const w = 222;
        const x = CONTENT.left + i * (w + 10);
        const last = i >= 3;
        return (
          <g key={phase.key}>
            <rect
              x={x}
              y={110}
              width={w}
              height={104}
              rx={11}
              fill={palette.surface}
              stroke={last ? palette.warn : palette.border}
              strokeWidth={last ? 1.8 : 1.4}
            />
            <Label x={x + w / 2} y={146} size={17} weight={700} color={palette.text}>
              {phase.label}
            </Label>
            <Label x={x + w / 2} y={182} size={16} color={last ? palette.warn : palette.textMuted}>
              {phase.who}
            </Label>
          </g>
        );
      })}

      <Label x={CONTENT.centreX} y={248} size={17} color={palette.textMuted}>
        {'Plus: who may turn it back on, until when \u2014 and who owns the archive in five years.'}
      </Label>

      <Label x={CONTENT.centreX} y={318} size={FONT.heading} color={palette.textMuted}>
        {'Before a date is announced'}
      </Label>
      <Label x={CONTENT.centreX} y={374} size={34} weight={650} color={palette.text}>
        {'Who still calls this, and what breaks if it fails?'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={426}
        lines={[
          'Then: which of the three options have you chosen for the people',
          'who will not move, and who owns the archive two years after the',
          'servers are gone?',
        ]}
        size={21}
        color={palette.textMuted}
        lineHeight={1.45}
      />
      <rect
        x={CONTENT.centreX - 38}
        y={524}
        width={76}
        height={3}
        rx={2}
        fill={palette.accent}
        opacity={progress(frame, 12, 16, easeInOut)}
      />
    </Stage>
  );
}

export default function SunsetALegacySystem() {
  return (
    <LessonVideo title={title} eyebrow="Senior Capstones" cues={cues}>
      <Scene from={2.4} durationInSeconds={34} name="inventory">
        <InventoryScene />
      </Scene>

      <Scene from={36.4} durationInSeconds={23} name="ladder">
        <LadderScene />
      </Scene>

      <Scene from={59.4} durationInSeconds={11.6} name="never">
        <NeverScene />
      </Scene>

      <Scene from={71.0} durationInSeconds={14.4} name="archive">
        <ArchiveScene />
      </Scene>

      <Scene from={85.4} durationInSeconds={8.4} name="pager">
        <PagerScene />
      </Scene>
    </LessonVideo>
  );
}
