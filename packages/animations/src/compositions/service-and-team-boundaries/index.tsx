import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  FONT,
  Label,
  MONO_STACK,
  Server,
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

export const title = 'Aligning Service and Team Boundaries';
export const durationInFrames = narrationDuration(cues);
export { cues };

/** Emphasis keyed to a scene-local cue in seconds. Held from the first frame. */
const boundaryBeat = (frame: number, at: number, rest = 0.45, duration = 16) =>
  heldEmphasis(frame, at * FPS, rest, duration);

const boundaryActive = (seconds: number, beats: readonly number[]): number =>
  beats.reduce<number>((best, at, i) => (seconds >= at ? i : best), 0);

/** The running commentary band, in the same place in every scene. */
function BoundaryBand({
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

/* ------------------------------------------------------------------ scene 1
 * One picture across four beats: a boundary between two services, the two
 * artefacts that make it real, and what each absence leaves behind. Both
 * plates and both failure cards are drawn at frame 0, held at reduced
 * emphasis, so no region of the frame is ever blank.
 */
const CONTRACT_ROWS = [
  'The interface and its version',
  'Which errors are retryable',
  'What latency a caller may assume',
] as const;
const ROTATION_ROWS = [
  'Named people, not a mailbox',
  'Paged when it breaks',
  'Able to decide what happens next',
] as const;

const ARTEFACT_BEATS = [0, 5.6, 11.2, 17.2] as const;

const ARTEFACT_READOUT = [
  {
    readout: 'name both, in a line',
    note: ['A line on a diagram is not a boundary.', 'Two artefacts are.'],
  },
  {
    readout: 'the contract',
    note: ['Without it, callers read the implementation', 'and depend on what you never promised.'],
  },
  {
    readout: 'the rotation',
    note: [
      'Without it, the requests still arrive and',
      'nobody is obliged to care that they failed.',
    ],
  },
  {
    readout: 'otherwise: decorative',
    note: [
      'If you cannot name both in one sentence,',
      'the deployment topology is not the boundary.',
    ],
  },
] as const;

function ArtefactPlate({
  x,
  y,
  plateTitle,
  rows,
  tone,
  opacity,
  missing,
}: {
  x: number;
  y: number;
  plateTitle: string;
  rows: readonly string[];
  tone: string;
  opacity: number;
  missing: string;
}) {
  const palette = usePalette();
  return (
    <g opacity={opacity}>
      <rect
        x={x}
        y={y}
        width={556}
        height={166}
        rx={11}
        fill={palette.surface}
        stroke={tone}
        strokeWidth={1.8}
      />
      <rect x={x} y={y} width={556} height={4} rx={2} fill={tone} />
      <Label x={x + 22} y={y + 34} size={22} weight={700} color={tone} anchor="start">
        {plateTitle}
      </Label>
      {/* 34 characters at 17px is the ceiling inside this plate. */}
      <Caption
        x={x + 22}
        y={y + 64}
        lines={[...rows]}
        size={17}
        anchor="start"
        color={palette.text}
        lineHeight={1.7}
      />
      <Label x={x + 534} y={y + 34} size={15} color={palette.textMuted} anchor="end">
        {missing}
      </Label>
    </g>
  );
}

function ArtefactScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const active = boundaryActive(seconds, ARTEFACT_BEATS);
  const band = ARTEFACT_READOUT[active] as (typeof ARTEFACT_READOUT)[number];
  const contract = boundaryBeat(frame, 5.6, 0.48);
  const rotation = boundaryBeat(frame, 11.2, 0.44);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'What makes a line on a diagram a boundary'}
      </Label>

      {/* ---- the boundary itself ---- */}
      <Server x={190} y={211} width={176} height={70} label="Orders" />
      <Server x={190} y={387} width={176} height={70} label="Billing" />
      <Arrow
        from={{ x: 190, y: 249 }}
        to={{ x: 190, y: 349 }}
        progress={1}
        color={palette.route}
        width={2.4}
      />
      <line
        x1={78}
        y1={299}
        x2={302}
        y2={299}
        stroke={palette.accent}
        strokeWidth={2.4}
        opacity={0.9}
      />
      {/* Left of the call, so the label does not sit on the arrow it crosses. */}
      <Label x={80} y={285} size={16} color={palette.accent} anchor="start">
        {'the boundary'}
      </Label>
      <Label x={190} y={462} size={16} color={palette.textMuted}>
        {'one call, two teams'}
      </Label>

      <ArtefactPlate
        x={352}
        y={120}
        plateTitle="A contract"
        rows={CONTRACT_ROWS}
        tone={palette.ok}
        opacity={contract}
        missing="or callers guess"
      />
      <ArtefactPlate
        x={352}
        y={312}
        plateTitle="A rotation"
        rows={ROTATION_ROWS}
        tone={palette.queue}
        opacity={rotation}
        missing="or work moved, not ownership"
      />

      {/* ---- the test, held at reduced emphasis from the first frame ---- */}
      <g opacity={boundaryBeat(frame, 17.2, 0.4)}>
        <rect
          x={932}
          y={120}
          width={284}
          height={358}
          rx={11}
          fill={withAlpha(palette.accent, 0.08)}
          stroke={palette.accent}
          strokeWidth={1.6}
        />
        <Label x={954} y={156} size={20} weight={700} color={palette.accent} anchor="start">
          {'The review test'}
        </Label>
        {/* 28 characters at 16px is the ceiling in this column. */}
        <Caption
          x={954}
          y={198}
          lines={[
            'For each boundary on the',
            'diagram, name the contract',
            'and name the rotation.',
            '\u00a0',
            'If you cannot do both in',
            'one sentence, the boundary',
            'is decorative \u2014 whatever',
            'the topology says.',
          ]}
          size={16}
          anchor="start"
          color={palette.text}
          lineHeight={1.72}
        />
      </g>

      <BoundaryBand readout={band.readout} note={band.note} tone={palette.accent} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2
 * The three kinds of load beside the services one team carries. The fourth
 * slot is an outline from the first frame, so the reveal fills a slot the
 * viewer is already looking at rather than conjuring a card.
 */
const LOAD_KINDS = [
  {
    key: 'intrinsic',
    name: 'Intrinsic',
    note: 'Settlement, chargebacks, scheme rules. Not removable.',
    share: 0.42,
  },
  {
    key: 'extraneous',
    name: 'Extraneous',
    note: 'Four pipelines, three log formats. A platform absorbs this.',
    share: 0.36,
  },
  {
    key: 'germane',
    name: 'Germane',
    note: 'Learning the thing you meant to learn. The only one to want more of.',
    share: 0.22,
  },
] as const;

const OWNED = [
  { name: 'Authorisation', quiet: false },
  { name: 'Settlement', quiet: false },
  { name: 'Chargeback report', quiet: true },
] as const;

const LOAD_BEATS = [0, 6.0, 11.6] as const;

const LOAD_READOUT = [
  {
    readout: '5 to 9 people',
    note: [
      'The limit is what a team can hold well enough',
      'to change something and be sure on Thursday.',
    ],
  },
  {
    readout: 'absorb the accidental',
    note: [
      'Only one of the three is worth having more of,',
      'and only one of them is anybody\u2019s to remove.',
    ],
  },
  {
    readout: 'the quietest one goes',
    note: [
      'A team at its limit takes a fourth service by',
      'dropping one \u2014 and it drops the quiet one.',
    ],
  },
] as const;

function LoadScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const active = boundaryActive(seconds, LOAD_BEATS);
  const band = LOAD_READOUT[active] as (typeof LOAD_READOUT)[number];
  const arriving = progress(frame, 11.6 * FPS, 20, easeInOut);
  const barLeft = CONTENT.left;
  const barWidth = 616;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'What a team can hold, and what fills it'}
      </Label>

      {/* ---- the three kinds of load ---- */}
      <Label x={barLeft} y={116} size={17} color={palette.textMuted} anchor="start">
        {'One team\u2019s attention'}
      </Label>
      {LOAD_KINDS.map((kind, i) => {
        const y = 146 + i * 122;
        const tone =
          kind.key === 'intrinsic'
            ? palette.data
            : kind.key === 'extraneous'
              ? palette.warn
              : palette.ok;
        const emphasis = i === 1 ? boundaryBeat(frame, 6.0, 0.5) : 1;
        return (
          <g key={kind.key} opacity={emphasis}>
            <Label x={barLeft} y={y} size={20} weight={650} color={tone} anchor="start">
              {kind.name}
            </Label>
            <rect
              x={barLeft}
              y={y + 16}
              width={barWidth}
              height={22}
              rx={11}
              fill={palette.surfaceAlt}
            />
            <rect
              x={barLeft}
              y={y + 16}
              width={barWidth * kind.share}
              height={22}
              rx={11}
              fill={tone}
            />
            {/* 64 characters at 16px is the ceiling across this bar. */}
            <Label x={barLeft} y={y + 62} size={16} color={palette.textMuted} anchor="start">
              {kind.note}
            </Label>
          </g>
        );
      })}

      {/* ---- what the team already owns, plus the slot for a fourth ---- */}
      <Label x={740} y={116} size={17} color={palette.textMuted} anchor="start">
        {'What it owns today'}
      </Label>
      {OWNED.map((service, i) => {
        const y = 140 + i * 86;
        const dimmed = service.quiet ? 1 - 0.55 * arriving : 1;
        return (
          <g key={service.name} opacity={dimmed}>
            <rect
              x={740}
              y={y}
              width={476}
              height={70}
              rx={10}
              fill={withAlpha(palette.compute, 0.12)}
              stroke={palette.compute}
              strokeWidth={1.6}
            />
            {/* 22 characters at 20px is the ceiling inside this card. */}
            <Label x={762} y={y + 30} size={20} weight={600} color={palette.text} anchor="start">
              {service.name}
            </Label>
            <Label x={762} y={y + 54} size={15} color={palette.textMuted} anchor="start">
              {'pager, upgrades, audit, on-call knowledge'}
            </Label>
            {service.quiet && arriving > 0.4 ? (
              <Label x={1194} y={y + 42} size={16} color={palette.danger} anchor="end">
                {'dropped quietly'}
              </Label>
            ) : null}
          </g>
        );
      })}
      {/* The slot the fourth service lands in, outlined from frame 0. */}
      <rect
        x={740}
        y={398}
        width={476}
        height={70}
        rx={10}
        fill={withAlpha(palette.compute, 0.12 * arriving)}
        stroke={palette.compute}
        strokeWidth={1.6}
        strokeDasharray={arriving > 0.9 ? undefined : '8 7'}
        opacity={0.45 + 0.55 * arriving}
      />
      <Label
        x={762}
        y={428}
        size={20}
        weight={600}
        color={palette.text}
        anchor="start"
        opacity={0.35 + 0.65 * arriving}
      >
        {'Refund orchestration'}
      </Label>
      <Label
        x={762}
        y={452}
        size={15}
        color={palette.textMuted}
        anchor="start"
        opacity={0.35 + 0.65 * arriving}
      >
        {arriving > 0.5
          ? 'the fourth service, and nothing was removed'
          : 'a fourth service is proposed'}
      </Label>

      <BoundaryBand
        readout={band.readout}
        note={band.note}
        tone={palette.warn}
        top={496}
        height={66}
      />
      <Label x={CONTENT.centreX} y={584} size={16} color={palette.textMuted}>
        {
          'No research fixes a number of services per team. The symptom is a team that can no longer say what one of them does.'
        }
      </Label>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3
 * Two pathologies side by side, complete at frame 0, with the shared verdict
 * held at reduced emphasis until the cue reaches it.
 */
const PATHOLOGIES = [
  {
    key: 'orphan',
    x: 64,
    heading: 'Nobody owns it',
    sub: 'the orphan service',
    rows: [
      'Alerts route to a rotation that did not write it',
      'Acknowledged and closed without investigation',
      'Dependencies unpatched; no one can say what it does',
      'First real incident costs days, not hours',
    ],
    at: 6.0,
  },
  {
    key: 'shared',
    x: 664,
    heading: 'Three teams own it',
    sub: 'collective ownership',
    rows: [
      'Every change is a three-way conversation',
      'Changes get smaller and more timid',
      'Nobody refactors: cost is yours, benefit is diffuse',
      'Each rotation knows a third of it',
    ],
    at: 12.0,
  },
] as const;

const PATHOLOGY_BEATS = [0, 6.0, 12.0, 18.4] as const;

const PATHOLOGY_READOUT = [
  {
    readout: 'mirror images',
    note: ['Two defects that look opposite,', 'and arrive at the same place.'],
  },
  {
    readout: 'a vacuum',
    note: ['It began as a side project, or was left', 'behind when a team was dissolved.'],
  },
  {
    readout: 'a diffusion',
    note: [
      'Shared ownership of code is fine. Shared',
      'ownership of a service is an open question.',
    ],
  },
  {
    readout: 'one name, with the pager',
    note: [
      'Other teams become callers with a contract.',
      'An arbitrary owner beats none; review in two quarters.',
    ],
  },
] as const;

function PathologyScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const active = boundaryActive(seconds, PATHOLOGY_BEATS);
  const band = PATHOLOGY_READOUT[active] as (typeof PATHOLOGY_READOUT)[number];
  const verdict = boundaryBeat(frame, 18.4, 0.4);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'Two ownership defects that fail the same way'}
      </Label>

      {PATHOLOGIES.map((panel) => {
        const emphasis = boundaryBeat(frame, panel.at, 0.46);
        return (
          <g key={panel.key} opacity={emphasis}>
            <rect
              x={panel.x}
              y={112}
              width={552}
              height={258}
              rx={12}
              fill={palette.surface}
              stroke={palette.danger}
              strokeWidth={1.8}
            />
            <rect x={panel.x} y={112} width={552} height={5} rx={2.5} fill={palette.danger} />
            <Label
              x={panel.x + 26}
              y={154}
              size={25}
              weight={700}
              color={palette.danger}
              anchor="start"
            >
              {panel.heading}
            </Label>
            <Label x={panel.x + 26} y={182} size={16} color={palette.textMuted} anchor="start">
              {panel.sub}
            </Label>
            {/* 50 characters at 17px is the ceiling inside this panel. */}
            <Caption
              x={panel.x + 26}
              y={218}
              lines={[...panel.rows]}
              size={17}
              anchor="start"
              color={palette.text}
              lineHeight={1.95}
            />
          </g>
        );
      })}

      {/* Both routes arrive here, and the arrows are on screen from frame 0. */}
      <Arrow
        from={{ x: 340, y: 376 }}
        to={{ x: 560, y: 424 }}
        progress={1}
        color={palette.textMuted}
        width={2}
        opacity={0.75}
      />
      <Arrow
        from={{ x: 940, y: 376 }}
        to={{ x: 720, y: 424 }}
        progress={1}
        color={palette.textMuted}
        width={2}
        opacity={0.75}
      />

      <g opacity={verdict}>
        <rect
          x={376}
          y={430}
          width={528}
          height={82}
          rx={12}
          fill={withAlpha(palette.ok, 0.1)}
          stroke={palette.ok}
          strokeWidth={2}
        />
        <Label x={640} y={464} size={24} weight={700} color={palette.ok}>
          {'One owning team, named, with the pager'}
        </Label>
        <Label x={640} y={492} size={16} color={palette.textMuted}>
          {'Unpopular, and the only thing that resolves either of them'}
        </Label>
      </g>

      <BoundaryBand readout={band.readout} note={band.note} tone={palette.danger} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4
 * Split, merge, and how strict the interface should be. Three columns, all
 * complete at frame 0; the cue moves a focus ring across them.
 */
const OPERATIONS = [
  {
    key: 'split',
    heading: 'Split',
    sub: 'when one service has two rhythms',
    rows: [
      'Checkout ships twice a day,',
      'chargeback reporting twice a',
      'quarter, and the team is already',
      'two groups who rarely review',
      'each other.',
      '\u00a0',
      'Check the data first: shared rows',
      'in one transaction means you are',
      'buying a distributed transaction.',
      '\u00a0',
      'Move code, data and pager together.',
    ],
  },
  {
    key: 'merge',
    heading: 'Merge',
    sub: 'when the boundary earns nothing',
    rows: [
      'Every change touches both sides.',
      'Every release is coordinated.',
      'The interface between them has no',
      'independent callers.',
      '\u00a0',
      'That is one capability with a',
      'network hop in the middle: the',
      'cost of a boundary, none of the',
      'benefit.',
      '\u00a0',
      'Common when the org that split it',
      'no longer exists.',
    ],
  },
] as const;

const STRICTNESS = [
  { distance: 'Inside one team', rule: 'A function and a conversation', tone: 'ok' as const },
  { distance: 'Weekly contact', rule: 'Versioned schema, weeks of notice', tone: 'warn' as const },
  { distance: 'Rarely speak', rule: 'Contract tests in both pipelines', tone: 'danger' as const },
];

const OPERATION_BEATS = [0, 6.0, 12.0] as const;

const OPERATION_READOUT = [
  {
    readout: 'two reasons to change',
    note: [
      'The informal split already happened.',
      'The service and the rotation have not caught up.',
    ],
  },
  {
    readout: 'no other callers',
    note: [
      'Unglamorous, frequently correct, and easiest',
      'to argue with a count of coordinated releases.',
    ],
  },
  {
    readout: 'strict as the distance',
    note: ['Not as strict as the system is important.', 'As strict as the relationship is thin.'],
  },
] as const;

function OperationScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;
  const active = boundaryActive(seconds, OPERATION_BEATS);
  const band = OPERATION_READOUT[active] as (typeof OPERATION_READOUT)[number];

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'Moving a boundary, and how strict to make it'}
      </Label>

      {OPERATIONS.map((operation, i) => {
        const x = CONTENT.left + i * 382;
        const ring = active === i;
        const lift = ring ? 1 : 0.52;
        return (
          <g key={operation.key}>
            <rect
              x={x}
              y={110}
              width={358}
              height={388}
              rx={12}
              fill={ring ? palette.surfaceAlt : palette.surface}
              stroke={ring ? palette.accent : palette.border}
              strokeWidth={ring ? 2 : 1.3}
            />
            <rect
              x={x}
              y={110}
              width={358}
              height={4}
              rx={2}
              fill={ring ? palette.accent : palette.border}
            />
            <Label
              x={x + 22}
              y={148}
              size={24}
              weight={700}
              color={ring ? palette.accent : palette.text}
              anchor="start"
              opacity={lift}
            >
              {operation.heading}
            </Label>
            <Label
              x={x + 22}
              y={176}
              size={15}
              color={palette.textMuted}
              anchor="start"
              opacity={lift}
            >
              {operation.sub}
            </Label>
            {/* 35 characters at 15px is the ceiling on a column this wide. */}
            <Caption
              x={x + 22}
              y={210}
              lines={[...operation.rows]}
              size={15}
              anchor="start"
              color={palette.text}
              lineHeight={1.62}
              opacity={lift}
            />
          </g>
        );
      })}

      {/* The strictness ladder is the third column, complete from frame 0. */}
      <g>
        <rect
          x={CONTENT.left + 764}
          y={110}
          width={358}
          height={388}
          rx={12}
          fill={active === 2 ? palette.surfaceAlt : palette.surface}
          stroke={active === 2 ? palette.accent : palette.border}
          strokeWidth={active === 2 ? 2 : 1.3}
        />
        <rect
          x={CONTENT.left + 764}
          y={110}
          width={358}
          height={4}
          rx={2}
          fill={active === 2 ? palette.accent : palette.border}
        />
        <Label
          x={CONTENT.left + 786}
          y={148}
          size={24}
          weight={700}
          color={active === 2 ? palette.accent : palette.text}
          anchor="start"
          opacity={active === 2 ? 1 : 0.52}
        >
          {'Strictness'}
        </Label>
        <Label
          x={CONTENT.left + 786}
          y={176}
          size={15}
          color={palette.textMuted}
          anchor="start"
          opacity={active === 2 ? 1 : 0.52}
        >
          {'set by distance between teams'}
        </Label>
        {STRICTNESS.map((rung, i) => {
          const y = 210 + i * 96;
          const tone =
            rung.tone === 'ok' ? palette.ok : rung.tone === 'warn' ? palette.warn : palette.danger;
          return (
            <g key={rung.distance} opacity={active === 2 ? 1 : 0.52}>
              <rect
                x={CONTENT.left + 786}
                y={y}
                width={314}
                height={78}
                rx={9}
                fill={withAlpha(tone, 0.1)}
                stroke={tone}
                strokeWidth={1.4}
              />
              {/* 24 characters at 18px is the ceiling in this rung. */}
              <Label
                x={CONTENT.left + 804}
                y={y + 28}
                size={18}
                weight={650}
                color={tone}
                anchor="start"
              >
                {rung.distance}
              </Label>
              {/* 36 characters at 15px is the ceiling in this rung. */}
              <Label
                x={CONTENT.left + 804}
                y={y + 54}
                size={15}
                color={palette.text}
                anchor="start"
              >
                {rung.rule}
              </Label>
            </g>
          );
        })}
      </g>

      <BoundaryBand
        readout={band.readout}
        note={band.note}
        tone={palette.accent}
        top={516}
        height={66}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5 */
function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={224} size={FONT.heading} color={palette.textMuted}>
        {'Of any boundary on the diagram'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={282}
        lines={['Who owns each side, and', 'when did they last speak?']}
        size={38}
        color={palette.text}
        lineHeight={1.3}
      />
      <Caption
        x={CONTENT.centreX}
        y={394}
        lines={[
          'Then ask whether the interface between them assumes',
          'more contact than those two teams actually have.',
        ]}
        size={23}
        color={palette.textMuted}
        lineHeight={1.5}
      />
      <rect
        x={CONTENT.centreX - 38}
        y={460}
        width={76}
        height={3}
        rx={2}
        fill={palette.accent}
        opacity={progress(frame, 12, 16, easeInOut)}
      />
    </Stage>
  );
}

export default function ServiceAndTeamBoundaries() {
  return (
    <LessonVideo title={title} eyebrow="Organisational Design" cues={cues}>
      <Scene from={2.4} durationInSeconds={23.2} name="artefacts">
        <ArtefactScene />
      </Scene>

      <Scene from={25.6} durationInSeconds={17.6} name="cognitive-load">
        <LoadScene />
      </Scene>

      <Scene from={43.2} durationInSeconds={24} name="pathologies">
        <PathologyScene />
      </Scene>

      <Scene from={67.2} durationInSeconds={18.4} name="operations">
        <OperationScene />
      </Scene>

      <Scene from={85.6} durationInSeconds={6.8} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
