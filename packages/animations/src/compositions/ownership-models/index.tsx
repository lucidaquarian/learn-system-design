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

export const title = 'Ownership, On-Call, and Escalation';
export const durationInFrames = narrationDuration(cues);
export { cues };

/** Emphasis keyed to a scene-local cue in seconds. Held from the first frame. */
const ownerBeat = (frame: number, at: number, rest = 0.45, duration = 16) =>
  heldEmphasis(frame, at * FPS, rest, duration);

const ownerActive = (seconds: number, beats: readonly number[]): number =>
  beats.reduce<number>((best, at, i) => (seconds >= at ? i : best), 0);

/** The running commentary band, in the same place in every scene. */
function OwnerBand({
  readout,
  note,
  tone,
  top = 530,
  height = 66,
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
        fontSize={23}
        fontWeight={700}
        fill={tone}
        style={{ fontFamily: MONO_STACK }}
      >
        {readout}
      </text>
      <Caption
        x={CONTENT.right - 24}
        y={top + 24}
        lines={[...note]}
        size={17}
        anchor="end"
        color={palette.text}
        lineHeight={1.5}
      />
    </g>
  );
}

/** A line with a literal break in it, where there is no path. The meaning is
 *  carried by the label and the mark, never by a dash pattern (D-030). */
function BrokenLink({
  fromX,
  toX,
  y,
  tone,
}: {
  fromX: number;
  toX: number;
  y: number;
  tone: string;
}) {
  const mid = (fromX + toX) / 2;
  return (
    <g>
      <line x1={fromX} y1={y} x2={mid - 20} y2={y} stroke={tone} strokeWidth={2} />
      <line x1={mid + 20} y1={y} x2={toX} y2={y} stroke={tone} strokeWidth={2} />
      <g stroke={tone} strokeWidth={2.4} strokeLinecap="round">
        <line x1={mid - 8} y1={y - 8} x2={mid + 8} y2={y + 8} />
        <line x1={mid + 8} y1={y - 8} x2={mid - 8} y2={y + 8} />
      </g>
    </g>
  );
}

/* ------------------------------------------------------------------ scene 1
 * The two ends of the spectrum, both drawn complete at frame 0. The beats move
 * emphasis across the left panel's claims and then hand over to the right.
 */
const PAGER_BEATS = [0, 6.0, 12.0, 18.0] as const;

const PAGER_READOUT = [
  {
    readout: '02:14, three retries',
    note: ['The engineer who set the retry policy', 'is the one the policy wakes.'],
  },
  {
    readout: 'loop closed',
    note: ['Bad operational decisions become expensive', 'to the people making them.'],
  },
  {
    readout: 'a floor on team size',
    note: ['Twelve teams need twelve rotations, and', 'the floor binds where the org is smallest.'],
  },
  {
    readout: 'one rotation, loop open',
    note: ['The person woken cannot fix the cause.', 'The one who can reads about it on Thursday.'],
  },
] as const;

function PagerScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const active = ownerActive(seconds, PAGER_BEATS);
  const band = PAGER_READOUT[active] as (typeof PAGER_READOUT)[number];
  const buys = ownerBeat(frame, 6.0, 0.5);
  const costs = ownerBeat(frame, 12.0, 0.46);
  const central = ownerBeat(frame, 18.0, 0.5);

  const loop = [
    { label: 'Decision', x: 196, y: 196 },
    { label: 'Service', x: 440, y: 196 },
    { label: 'Page at 02:14', x: 318, y: 310 },
  ] as const;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'Where the pager sits, and what that costs'}
      </Label>

      {/* ---- you build it you run it ---- */}
      <rect
        x={CONTENT.left}
        y={106}
        width={556}
        height={400}
        rx={12}
        fill={palette.surface}
        stroke={palette.ok}
        strokeWidth={1.9}
      />
      <rect x={CONTENT.left} y={106} width={556} height={5} rx={2.5} fill={palette.ok} />
      <Label x={CONTENT.left + 24} y={146} size={24} weight={700} color={palette.ok} anchor="start">
        {'You build it, you run it'}
      </Label>

      {loop.map((node) => (
        <g key={node.label}>
          <rect
            x={node.x - 92}
            y={node.y - 26}
            width={184}
            height={52}
            rx={9}
            fill={withAlpha(palette.ok, 0.13)}
            stroke={palette.ok}
            strokeWidth={1.5}
          />
          {/* 16 characters at 17px is the ceiling in a node this wide. */}
          <Label x={node.x} y={node.y} size={17} color={palette.text}>
            {node.label}
          </Label>
        </g>
      ))}
      <Arrow
        from={{ x: 290, y: 196 }}
        to={{ x: 346, y: 196 }}
        progress={1}
        color={palette.ok}
        width={1.9}
      />
      <Arrow
        from={{ x: 440, y: 224 }}
        to={{ x: 412, y: 290 }}
        progress={1}
        color={palette.ok}
        width={1.9}
      />
      <Arrow
        from={{ x: 226, y: 290 }}
        to={{ x: 196, y: 224 }}
        progress={1}
        color={palette.ok}
        width={1.9}
      />

      <g opacity={buys}>
        <Label
          x={CONTENT.left + 24}
          y={378}
          size={16}
          weight={650}
          color={palette.ok}
          anchor="start"
        >
          {'Buys'}
        </Label>
        {/* 54 characters at 16px is the ceiling in this panel. */}
        <Label x={CONTENT.left + 24} y={402} size={16} color={palette.text} anchor="start">
          {'Feedback arrives where the decision was made'}
        </Label>
      </g>
      <g opacity={costs}>
        <Label
          x={CONTENT.left + 24}
          y={438}
          size={16}
          weight={650}
          color={palette.warn}
          anchor="start"
        >
          {'Costs'}
        </Label>
        <Label x={CONTENT.left + 24} y={462} size={16} color={palette.text} anchor="start">
          {'A rotation per team \u2014 six people is one week in six'}
        </Label>
        <Label x={CONTENT.left + 24} y={486} size={16} color={palette.text} anchor="start">
          {'and twelve standards of runbook unless something enforces one'}
        </Label>
      </g>

      {/* ---- one central operations function ---- */}
      <g opacity={central}>
        <rect
          x={660}
          y={106}
          width={556}
          height={400}
          rx={12}
          fill={palette.surface}
          stroke={palette.border}
          strokeWidth={1.6}
        />
        <rect x={660} y={106} width={556} height={5} rx={2.5} fill={palette.textMuted} />
        <Label x={684} y={146} size={24} weight={700} color={palette.text} anchor="start">
          {'A separate operations function'}
        </Label>

        {Array.from({ length: 6 }, (_, i) => (
          <rect
            key={i}
            x={690 + (i % 3) * 68}
            y={182 + Math.floor(i / 3) * 44}
            width={56}
            height={32}
            rx={6}
            fill={withAlpha(palette.compute, 0.14)}
            stroke={palette.compute}
            strokeWidth={1.2}
          />
        ))}
        <Label x={690} y={278} size={15} color={palette.textMuted} anchor="start">
          {'twelve teams'}
        </Label>
        <Arrow
          from={{ x: 900, y: 208 }}
          to={{ x: 956, y: 208 }}
          progress={1}
          color={palette.textMuted}
          width={1.9}
        />
        <rect
          x={960}
          y={178}
          width={226}
          height={60}
          rx={9}
          fill={withAlpha(palette.route, 0.14)}
          stroke={palette.route}
          strokeWidth={1.6}
        />
        <Label x={1073} y={208} size={17} color={palette.text}>
          {'One rotation'}
        </Label>
        {/* The return path, drawn with a literal break: what the teams never
            learn from the night their choices caused. */}
        <BrokenLink fromX={1073} toX={746} y={310} tone={palette.danger} />
        <Label x={910} y={336} size={15} color={palette.danger}>
          {'nothing travels back'}
        </Label>
        <line x1={1073} y1={240} x2={1073} y2={310} stroke={palette.danger} strokeWidth={2} />
        <line x1={746} y1={310} x2={746} y2={236} stroke={palette.danger} strokeWidth={2} />

        <Label x={684} y={378} size={16} weight={650} color={palette.ok} anchor="start">
          {'Buys'}
        </Label>
        <Label x={684} y={402} size={16} color={palette.text} anchor="start">
          {'One rotation, one standard, people good at being woken'}
        </Label>
        <Label x={684} y={438} size={16} weight={650} color={palette.warn} anchor="start">
          {'Costs'}
        </Label>
        <Label x={684} y={462} size={16} color={palette.text} anchor="start">
          {'It can act only on what has already broken once'}
        </Label>
        <Label x={684} y={486} size={16} color={palette.text} anchor="start">
          {'and it becomes where unowned systems go to live'}
        </Label>
      </g>

      <OwnerBand readout={band.readout} note={band.note} tone={palette.ok} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2
 * The arrangement most organisations actually run, with the two conditions
 * that decide whether it works. The day band and the chain are both complete
 * at frame 0.
 */
const BETWEEN_BEATS = [0, 6.0] as const;

const BETWEEN_READOUT = [
  {
    readout: 'triage, not repair',
    note: [
      'The night responder restores service with the',
      'documented actions, and escalates the rest.',
    ],
  },
  {
    readout: 'to a team, never a name',
    note: ['A person goes on holiday and leaves the company.', 'A rotation does neither.'],
  },
] as const;

function BetweenScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const active = ownerActive(seconds, BETWEEN_BEATS);
  const band = BETWEEN_READOUT[active] as (typeof BETWEEN_READOUT)[number];
  const conditions = ownerBeat(frame, 6.0, 0.45);

  const dayLeft = CONTENT.left;
  const dayWidth = 1152;
  const hour = (h: number) => dayLeft + (dayWidth * h) / 24;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'The arrangement in between'}
      </Label>

      {/* ---- one day, split by who holds the pager ---- */}
      <rect x={dayLeft} y={128} width={dayWidth} height={56} rx={10} fill={palette.surfaceAlt} />
      <rect
        x={hour(9)}
        y={128}
        width={hour(18) - hour(9)}
        height={56}
        rx={10}
        fill={withAlpha(palette.ok, 0.3)}
        stroke={palette.ok}
        strokeWidth={1.5}
      />
      <Label x={(hour(9) + hour(18)) / 2} y={156} size={17} color={palette.text}>
        {'Owning team holds its own alerts'}
      </Label>
      <Label x={hour(4.5)} y={156} size={17} color={palette.route}>
        {'Triage rotation'}
      </Label>
      <Label x={hour(21)} y={156} size={17} color={palette.route}>
        {'Triage rotation'}
      </Label>
      {[0, 6, 12, 18, 24].map((h) => (
        <Label key={h} x={hour(h)} y={204} size={14} color={palette.textMuted}>
          {`${String(h).padStart(2, '0')}:00`}
        </Label>
      ))}

      {/* ---- the chain ---- */}
      {[
        { label: 'Page fires', tone: 'route' as const },
        { label: 'Triage: documented actions only', tone: 'route' as const },
        { label: 'Escalate', tone: 'warn' as const },
        { label: 'Owning team', tone: 'ok' as const },
      ].map((step, i) => {
        const x = CONTENT.left + i * 294;
        const tone =
          step.tone === 'ok' ? palette.ok : step.tone === 'warn' ? palette.warn : palette.route;
        return (
          <g key={step.label}>
            <rect
              x={x}
              y={248}
              width={266}
              height={62}
              rx={10}
              fill={withAlpha(tone, 0.13)}
              stroke={tone}
              strokeWidth={1.6}
            />
            {/* 32 characters at 16px is the ceiling in a step this wide. */}
            <Label x={x + 133} y={279} size={16} color={palette.text}>
              {step.label}
            </Label>
            {i < 3 ? (
              <Arrow
                from={{ x: x + 268, y: 279 }}
                to={{ x: x + 292, y: 279 }}
                progress={1}
                color={tone}
                width={1.9}
              />
            ) : null}
          </g>
        );
      })}

      {/* ---- the two conditions ---- */}
      <g opacity={conditions}>
        {[
          {
            key: 'no-justify',
            heading: 'Escalation needs no justification',
            note: [
              'A responder who must argue for help',
              'will try one more thing instead,',
              'at three in the morning.',
            ],
          },
          {
            key: 'to-a-team',
            heading: 'Escalation goes to a team',
            note: [
              'Never to a named individual. The',
              'ownership record resolves a service',
              'to a rotation, not to a person.',
            ],
          },
        ].map((card, i) => {
          const x = CONTENT.left + i * 588;
          return (
            <g key={card.key}>
              <rect
                x={x}
                y={340}
                width={564}
                height={162}
                rx={11}
                fill={palette.surface}
                stroke={palette.border}
                strokeWidth={1.4}
              />
              <Label x={x + 22} y={374} size={20} weight={650} color={palette.text} anchor="start">
                {card.heading}
              </Label>
              {/* 38 characters at 16px is the ceiling in this card. */}
              <Caption
                x={x + 22}
                y={406}
                lines={[...card.note]}
                size={16}
                anchor="start"
                color={palette.textMuted}
                lineHeight={1.68}
              />
            </g>
          );
        })}
      </g>

      <OwnerBand readout={band.readout} note={band.note} tone={palette.route} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3
 * Two rotations with the same arithmetic and opposite outcomes, plus the rule
 * that decides which pages belong. All three regions drawn at frame 0.
 */
const ROTATION_BEATS = [0, 6.0, 12.0] as const;

const ROTATION_READOUT = [
  {
    readout: 'add people?',
    note: ['The instinct when a rotation hurts.', 'Usually it hurts because of what it gets.'],
  },
  {
    readout: '12 worse than 6',
    note: [
      'Enlarging a bad rotation spreads the damage',
      'and trains everybody to acknowledge blind.',
    ],
  },
  {
    readout: 'did the budget move?',
    note: ['An alert that fires while the error budget', 'holds measured nothing the user felt.'],
  },
] as const;

function RotationScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const active = ownerActive(seconds, ROTATION_BEATS);
  const band = ROTATION_READOUT[active] as (typeof ROTATION_READOUT)[number];
  const compare = ownerBeat(frame, 6.0, 0.5);
  const rule = ownerBeat(frame, 12.0, 0.42);

  const rota = (
    x: number,
    people: number,
    heading: string,
    pages: string,
    actionable: string,
    verdict: string,
    tone: string,
    opacity: number,
  ) => (
    <g opacity={opacity}>
      <rect
        x={x}
        y={110}
        width={408}
        height={286}
        rx={12}
        fill={palette.surface}
        stroke={tone}
        strokeWidth={1.8}
      />
      <rect x={x} y={110} width={408} height={5} rx={2.5} fill={tone} />
      <Label x={x + 22} y={148} size={21} weight={700} color={tone} anchor="start">
        {heading}
      </Label>
      {Array.from({ length: people }, (_, i) => (
        <circle
          key={i}
          cx={x + 32 + (i % 12) * 30}
          cy={186 + Math.floor(i / 12) * 32}
          r={11}
          fill={withAlpha(tone, 0.25)}
          stroke={tone}
          strokeWidth={1.4}
        />
      ))}
      <line
        x1={x + 22}
        y1={people > 12 ? 236 : 214}
        x2={x + 386}
        y2={people > 12 ? 236 : 214}
        stroke={palette.border}
        strokeWidth={1}
      />
      <Label x={x + 22} y={262} size={16} color={palette.textMuted} anchor="start">
        {'Pages a month'}
      </Label>
      <text
        x={x + 386}
        y={267}
        textAnchor="end"
        fontSize={20}
        fontWeight={700}
        fill={palette.text}
        style={{ fontFamily: MONO_STACK }}
      >
        {pages}
      </text>
      <Label x={x + 22} y={296} size={16} color={palette.textMuted} anchor="start">
        {'Led to an action'}
      </Label>
      <text
        x={x + 386}
        y={301}
        textAnchor="end"
        fontSize={20}
        fontWeight={700}
        fill={tone}
        style={{ fontFamily: MONO_STACK }}
      >
        {actionable}
      </text>
      {/* 44 characters at 16px is the ceiling in this panel. */}
      <Label x={x + 22} y={348} size={16} weight={600} color={tone} anchor="start">
        {verdict}
      </Label>
      <Label x={x + 22} y={372} size={15} color={palette.textMuted} anchor="start">
        {people > 6
          ? 'and nobody reads an alert before acknowledging'
          : 'one week in six, two interruptions'}
      </Label>
    </g>
  );

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'What makes a rotation sustainable'}
      </Label>

      {rota(CONTENT.left, 6, 'Six people', '2', '2', 'Sustainable', palette.ok, 1)}
      {rota(
        CONTENT.left + 432,
        12,
        'Twelve people',
        '40',
        '19',
        'Not sustainable',
        palette.danger,
        compare,
      )}

      <g opacity={rule}>
        <rect
          x={CONTENT.left + 864}
          y={110}
          width={288}
          height={286}
          rx={12}
          fill={withAlpha(palette.accent, 0.08)}
          stroke={palette.accent}
          strokeWidth={1.6}
        />
        <Label
          x={CONTENT.left + 886}
          y={148}
          size={20}
          weight={700}
          color={palette.accent}
          anchor="start"
        >
          {'Three checks'}
        </Label>
        {/* 30 characters at 15px is the ceiling in this column. */}
        <Caption
          x={CONTENT.left + 886}
          y={182}
          lines={[
            'Every page has a runbook',
            'entry',
            '\u00a0',
            'Every self-resolving page is',
            'deleted or fixed that week',
            '\u00a0',
            'Toil absorbed is counted,',
            'not absorbed quietly',
          ]}
          size={15}
          anchor="start"
          color={palette.text}
          lineHeight={1.58}
        />
      </g>

      <Label x={CONTENT.centreX} y={430} size={18} color={palette.text}>
        {'An alert should mean the error budget is burning, or a cliff is coming.'}
      </Label>
      <Label x={CONTENT.centreX} y={458} size={16} color={palette.textMuted}>
        {
          'Burn-rate alerting computes the first; saturation and expiry alerts cover the second.'
        }
      </Label>
      <Label x={CONTENT.centreX} y={492} size={16} color={palette.textMuted}>
        {
          'Track per person per quarter: nights actually disturbed, and the share of pages that led to an action.'
        }
      </Label>

      <OwnerBand readout={band.readout} note={band.note} tone={palette.danger} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4
 * Ownership as a checked-in record with a deploy gate, and the path case that
 * the record alone does not settle.
 */
const RECORD_LINES = [
  'service:    checkout-api',
  'owner:      team-storefront',
  'rotation:   storefront-primary',
  'escalates:  team-payments',
  'page_after: 5m unacknowledged',
] as const;

const RECORD_BEATS = [0, 6.0] as const;

const RECORD_READOUT = [
  {
    readout: 'a data structure',
    note: ['Beside the code, in version control,', 'read by the alerting pipeline at deploy.'],
  },
  {
    readout: 'no owner, no deploy',
    note: [
      'A mailing list, a leaver, a dissolved team \u2014',
      'all invisible until the night they matter.',
    ],
  },
] as const;

function RecordScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const active = ownerActive(seconds, RECORD_BEATS);
  const band = RECORD_READOUT[active] as (typeof RECORD_READOUT)[number];
  const gate = ownerBeat(frame, 6.0, 0.45);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'Every alert resolves to a rotation, or it does not ship'}
      </Label>

      {/* ---- the record ---- */}
      <rect
        x={CONTENT.left}
        y={112}
        width={462}
        height={214}
        rx={11}
        fill={palette.surfaceAlt}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      <Label x={CONTENT.left + 22} y={142} size={16} color={palette.textMuted} anchor="start">
        {'ownership.yaml, beside the code'}
      </Label>
      {RECORD_LINES.map((line, i) => (
        <text
          key={line}
          x={CONTENT.left + 22}
          y={178 + i * 28}
          fontSize={17}
          fill={i === 0 ? palette.text : palette.accent}
          style={{ fontFamily: MONO_STACK }}
        >
          {line}
        </text>
      ))}

      {/* ---- the gate ---- */}
      <g opacity={gate}>
        <Arrow
          from={{ x: 530, y: 220 }}
          to={{ x: 580, y: 220 }}
          progress={1}
          color={palette.textMuted}
          width={1.9}
        />
        <rect
          x={584}
          y={178}
          width={190}
          height={84}
          rx={10}
          fill={withAlpha(palette.route, 0.14)}
          stroke={palette.route}
          strokeWidth={1.7}
        />
        <Label x={679} y={210} size={17} color={palette.text}>
          {'Deploy gate'}
        </Label>
        <Label x={679} y={234} size={14} color={palette.textMuted}>
          {'owner resolves?'}
        </Label>
        <Arrow
          from={{ x: 776, y: 198 }}
          to={{ x: 832, y: 166 }}
          progress={1}
          color={palette.ok}
          width={1.8}
        />
        <Arrow
          from={{ x: 776, y: 242 }}
          to={{ x: 832, y: 258 }}
          progress={1}
          color={palette.danger}
          width={1.8}
        />
        <Label x={840} y={162} size={17} color={palette.ok} anchor="start">
          {'Alert ships'}
        </Label>
        <Label x={840} y={262} size={17} color={palette.danger} anchor="start">
          {'Refused: three ways alerts die'}
        </Label>
        {/* 40 characters at 15px is the ceiling in this column. */}
        <Caption
          x={840}
          y={288}
          lines={[
            'a mailing list nobody reads',
            'a person who left in March',
            'a team dissolved in the reorganisation',
          ]}
          size={15}
          anchor="start"
          color={palette.textMuted}
          lineHeight={1.62}
        />
      </g>

      {/* ---- the path case ---- */}
      <rect
        x={CONTENT.left}
        y={352}
        width={1152}
        height={158}
        rx={11}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      <Label
        x={CONTENT.left + 22}
        y={384}
        size={20}
        weight={650}
        color={palette.text}
        anchor="start"
      >
        {'The harder case: an alert on a path, not a service'}
      </Label>
      {['Web', 'Cart', 'Pricing', 'Payments'].map((node, i) => {
        const x = CONTENT.left + 24 + i * 168;
        const tones = [palette.compute, palette.compute, palette.data, palette.route];
        return (
          <g key={node}>
            <rect
              x={x}
              y={406}
              width={140}
              height={46}
              rx={8}
              fill={withAlpha(tones[i] as string, 0.14)}
              stroke={tones[i] as string}
              strokeWidth={1.5}
            />
            <Label x={x + 70} y={429} size={16} color={palette.text}>
              {node}
            </Label>
            {i < 3 ? (
              <Arrow
                from={{ x: x + 142, y: 429 }}
                to={{ x: x + 166, y: 429 }}
                progress={1}
                color={palette.textMuted}
                width={1.5}
              />
            ) : null}
          </g>
        );
      })}
      <Label x={CONTENT.left + 24} y={482} size={16} color={palette.textMuted} anchor="start">
        {'Four services, three teams. Naming all three is the shared-ownership failure.'}
      </Label>
      <Label x={CONTENT.left + 724} y={428} size={16} color={palette.ok} anchor="start">
        {'The path has an owner too: the entry-point team,'}
      </Label>
      <Label x={CONTENT.left + 724} y={452} size={16} color={palette.ok} anchor="start">
        {'whose job on that page is to find the fault and escalate'}
      </Label>
      {/* Starts at x=788 inside a panel ending at x=1216: ~55 characters at 15px
          is the ceiling here before the text crosses the panel border. */}
      <Label x={CONTENT.left + 724} y={482} size={15} color={palette.textMuted} anchor="start">
        {'Only fair if tracing shows them the whole path'}
      </Label>

      <OwnerBand readout={band.readout} note={band.note} tone={palette.accent} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5
 * The handover checklist beside the three arrangements for things nobody
 * wants. Both columns complete at frame 0; the ring moves between them.
 */
const HANDOVER_ITEMS = [
  'What it is for, in a paragraph, and who uses it',
  'A runbook for the alerts that actually fire',
  'Dashboards the new owner can read unaided',
  'The alert routing changed, in the record',
  'A deploy and a rollback performed by the new team',
  'The known broken parts, written down honestly',
  'An overlap with the old owner as secondary',
] as const;

const UNWANTED = [
  {
    key: 'largest',
    heading: 'Give it to its largest consumer',
    note: [
      'Others contribute, the owner reviews',
      'and decides. The only one that builds',
      'expertise \u2014 and it needs reserved capacity.',
    ],
    tone: 'ok' as const,
  },
  {
    key: 'rotate',
    heading: 'Rotating stewardship, fixed term',
    note: [
      'Two quarters, then the full handover',
      'checklist. Expertise never accumulates,',
      'and one skipped handover makes an orphan.',
    ],
    tone: 'warn' as const,
  },
  {
    key: 'retire',
    heading: 'Retire it',
    note: [
      'Often the honest answer. Ask what breaks',
      'if it stops; if nobody can say \u2014 including',
      'whoever receives the output \u2014 that is it.',
    ],
    tone: 'danger' as const,
  },
];

const HANDOVER_BEATS = [0, 6.0, 12.0] as const;

const HANDOVER_READOUT = [
  {
    readout: 'artefacts, not a meeting',
    note: [
      'The system does not move until these exist,',
      'and the overlap includes a real incident.',
    ],
  },
  {
    readout: 'the next incident',
    note: ['The test is whether the new team resolves it', 'without calling the old one.'],
  },
  {
    readout: 'diffuse benefit',
    note: [
      'The cost lands on one team, so nobody',
      'volunteering is rational, not a failure of spirit.',
    ],
  },
] as const;

function HandoverScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const active = ownerActive(seconds, HANDOVER_BEATS);
  const band = HANDOVER_READOUT[active] as (typeof HANDOVER_READOUT)[number];
  const left = active <= 1 ? 1 : 0.55;
  const right = active === 2 ? 1 : 0.5;
  const test = ownerBeat(frame, 6.0, 0.45);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'Moving ownership, and the things nobody wants'}
      </Label>

      {/* ---- the handover checklist ---- */}
      <g opacity={left}>
        <rect
          x={CONTENT.left}
          y={110}
          width={600}
          height={396}
          rx={12}
          fill={palette.surface}
          stroke={active <= 1 ? palette.accent : palette.border}
          strokeWidth={active <= 1 ? 2 : 1.3}
        />
        <Label
          x={CONTENT.left + 24}
          y={150}
          size={23}
          weight={700}
          color={palette.text}
          anchor="start"
        >
          {'Before a system can move'}
        </Label>
        {HANDOVER_ITEMS.map((item, i) => {
          const y = 186 + i * 38;
          return (
            <g key={item}>
              <polyline
                points={`${CONTENT.left + 28},${y} ${CONTENT.left + 34},${y + 7} ${CONTENT.left + 46},${y - 8}`}
                fill="none"
                stroke={palette.ok}
                strokeWidth={2.2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* 50 characters at 17px is the ceiling in this column. */}
              <Label x={CONTENT.left + 60} y={y + 2} size={17} color={palette.text} anchor="start">
                {item}
              </Label>
            </g>
          );
        })}
        <g opacity={test}>
          <line
            x1={CONTENT.left + 24}
            y1={454}
            x2={CONTENT.left + 576}
            y2={454}
            stroke={palette.border}
            strokeWidth={1}
          />
          <Label
            x={CONTENT.left + 24}
            y={482}
            size={17}
            weight={600}
            color={palette.accent}
            anchor="start"
          >
            {'The test: they resolve the next incident without calling you'}
          </Label>
        </g>
      </g>

      {/* ---- the unwanted things ---- */}
      <g opacity={right}>
        <Label x={696} y={150} size={23} weight={700} color={palette.text} anchor="start">
          {'The shared library, the quarterly job'}
        </Label>
        {UNWANTED.map((option, i) => {
          const y = 170 + i * 112;
          const tone =
            option.tone === 'ok'
              ? palette.ok
              : option.tone === 'warn'
                ? palette.warn
                : palette.danger;
          return (
            <g key={option.key}>
              <rect
                x={696}
                y={y}
                width={520}
                height={106}
                rx={10}
                fill={palette.surface}
                stroke={tone}
                strokeWidth={1.5}
              />
              <rect x={696} y={y} width={4} height={106} rx={2} fill={tone} />
              {/* 38 characters at 19px is the ceiling in this card. */}
              <Label x={716} y={y + 28} size={19} weight={650} color={tone} anchor="start">
                {option.heading}
              </Label>
              {/* 46 characters at 14px is the ceiling in this card. */}
              <Caption
                x={716}
                y={y + 50}
                lines={[...option.note]}
                size={14}
                anchor="start"
                color={palette.textMuted}
                lineHeight={1.5}
              />
            </g>
          );
        })}
      </g>

      <OwnerBand readout={band.readout} note={band.note} tone={palette.accent} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 6 */
function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={224} size={FONT.heading} color={palette.textMuted}>
        {'In the next planning cycle'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={282}
        lines={['Take the last ten pages.', 'Who answered, and could they act?']}
        size={36}
        color={palette.text}
        lineHeight={1.3}
      />
      <Caption
        x={CONTENT.centreX}
        y={392}
        lines={[
          'The pages nobody could act on are your ownership model,',
          'stated more honestly than any diagram will state it.',
        ]}
        size={23}
        color={palette.textMuted}
        lineHeight={1.5}
      />
      <rect
        x={CONTENT.centreX - 38}
        y={458}
        width={76}
        height={3}
        rx={2}
        fill={palette.accent}
        opacity={progress(frame, 12, 16, easeInOut)}
      />
    </Stage>
  );
}

export default function OwnershipModels() {
  return (
    <LessonVideo title={title} eyebrow="Organisational Design" cues={cues}>
      <Scene from={2.4} durationInSeconds={24} name="pager">
        <PagerScene />
      </Scene>

      <Scene from={26.4} durationInSeconds={12} name="between">
        <BetweenScene />
      </Scene>

      <Scene from={38.4} durationInSeconds={18} name="rotation">
        <RotationScene />
      </Scene>

      <Scene from={56.4} durationInSeconds={12} name="record">
        <RecordScene />
      </Scene>

      <Scene from={68.4} durationInSeconds={18} name="handover">
        <HandoverScene />
      </Scene>

      <Scene from={86.4} durationInSeconds={7.2} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
