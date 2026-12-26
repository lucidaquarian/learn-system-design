import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  Database,
  FONT,
  Label,
  MONO_STACK,
  Stage,
  failoverProfile,
  formatSeconds,
  heldEmphasis,
  interpolate,
  usePalette,
  withAlpha,
  type FailoverTopology,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CONTENT, FPS, HEIGHT, WIDTH, stackTop } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Backups, RPO, and RTO';
export const durationInFrames = narrationDuration(cues);
export { cues };

const beat = (frame: number, at: number, rest = 0.45, duration = 16) =>
  heldEmphasis(frame, at * FPS, rest, duration);

function ReadoutBand({
  cost,
  note,
  tone,
  top = 516,
}: {
  cost: string;
  note: readonly string[];
  tone: string;
  top?: number;
}) {
  const palette = usePalette();
  return (
    <g>
      <rect
        x={CONTENT.left}
        y={top}
        width={CONTENT.right - CONTENT.left}
        height={84}
        rx={10}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      {/* 26 characters at this size is the ceiling before the note's column. */}
      <text
        x={CONTENT.left + 26}
        y={top + 52}
        fontSize={25}
        fontWeight={700}
        fill={tone}
        style={{ fontFamily: MONO_STACK }}
      >
        {cost}
      </text>
      <Caption
        x={CONTENT.right - 26}
        y={top + 32}
        lines={[...note]}
        size={18}
        anchor="end"
        color={palette.text}
        lineHeight={1.5}
      />
    </g>
  );
}

/* ------------------------------------------------------------------ scene 1 */

/**
 * Scene 1 — the statement that replicated perfectly, and the two numbers.
 *
 * The primary, the three replicas and both axes are drawn from frame 0; the
 * beats propagate the damage and then light each number in turn.
 */
function TwoNumbersScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const AT = [0, 6.0, 12.0, 18.0, 24.0] as const;
  const active = AT.reduce<number>((best, at, i) => (seconds >= at ? i : best), 0);

  const primaryX = CONTENT.left + 210;
  const replicaX = CONTENT.left + 720;
  const replicaY = (i: number) => 134 + i * 94;
  const primaryY = replicaY(1);
  const damaged = active >= 1;

  const READOUT = [
    {
      cost: 'balance = 0',
      note: [
        'A migration at 03:14, without its WHERE clause.',
        'One statement, applied exactly as written.',
      ],
      tone: palette.danger,
    },
    {
      cost: '40 ms to all three',
      note: [
        'The replication worked. That is the problem:',
        'a DELETE arrives as faithfully as anything else.',
      ],
      tone: palette.danger,
    },
    {
      cost: 'RPO: 5 minutes',
      note: [
        'How much recent data the business accepts losing.',
        'It sets how often data is copied out of reach.',
      ],
      tone: palette.accent,
    },
    {
      cost: 'RTO: 1 hour',
      note: [
        'How long the business accepts being unable to serve.',
        'It sets how much standby exists, and how automatic the switch is.',
      ],
      tone: palette.ok,
    },
    {
      cost: 'both, per data set',
      note: [
        'Payment records, user content and a recommendation model',
        'have very different answers, and one strict answer is unbuildable.',
      ],
      tone: palette.warn,
    },
  ] as const;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'The replication worked'}
      </Label>

      {/* 31 characters of mono at 19px, left-anchored inside the margin. */}
      <text
        x={CONTENT.left}
        y={112}
        fontSize={19}
        fontWeight={700}
        fill={palette.danger}
        style={{ fontFamily: MONO_STACK }}
      >
        {'UPDATE accounts SET balance = 0'}
      </text>

      <Database
        x={primaryX}
        y={primaryY}
        width={176}
        height={74}
        label="primary"
        color={damaged ? palette.danger : palette.data}
      />

      {[0, 1, 2].map((i) => (
        <g key={i}>
          <Arrow
            from={{ x: primaryX + 96, y: primaryY }}
            to={{ x: replicaX - 96, y: replicaY(i) }}
            color={damaged ? palette.danger : palette.data}
            width={1.8}
          />
          <Database
            x={replicaX}
            y={replicaY(i)}
            width={176}
            height={74}
            color={damaged ? palette.danger : palette.data}
          />
          {/*
           * The replica labels sit to the right, not underneath.
           * `Database` puts its own label 61px below centre (half its height
           * plus the 24px focus-ring clearance), and the rows are 94px apart,
           * so an under-label lands on the next cylinder's top rim: it reads
           * struck through and appears to name the cylinder below it. The
           * column right of x=872 is empty for the whole scene, and a label
           * centred on its own row is unambiguous.
           */}
          <Label
            x={replicaX + 102}
            y={replicaY(i)}
            size={FONT.label}
            weight={600}
            color={palette.text}
            anchor="start"
          >
            {`replica ${i + 1}`}
          </Label>
        </g>
      ))}

      {/* The arrow label knocks out the line behind it rather than sitting on it. */}
      <rect
        x={(primaryX + replicaX) / 2 - 42}
        y={primaryY - 15}
        width={84}
        height={30}
        rx={6}
        fill={palette.bg}
      />
      <Label
        x={(primaryX + replicaX) / 2}
        y={primaryY}
        size={19}
        weight={650}
        color={damaged ? palette.danger : palette.textMuted}
      >
        {'40 ms'}
      </Label>

      {/* The two numbers, present from frame 0 and lit in turn. */}
      {[
        {
          short: 'RPO',
          long: 'recovery point',
          question: 'how much recent data may be lost?',
          sets: 'sets how often data is copied out of reach',
          at: 2,
          tone: palette.accent,
        },
        {
          short: 'RTO',
          long: 'recovery time',
          question: 'how long may you be unable to serve?',
          sets: 'sets how much standby runs, and how automatic',
          at: 3,
          tone: palette.ok,
        },
      ].map((number, i) => (
        <g key={number.short} opacity={active >= number.at ? 1 : 0.42}>
          <rect
            x={CONTENT.left + i * 588}
            y={402}
            width={564}
            height={100}
            rx={10}
            fill={withAlpha(number.tone, 0.08)}
            stroke={active === number.at ? number.tone : palette.border}
            strokeWidth={active === number.at ? 2.2 : 1.3}
          />
          <text
            x={CONTENT.left + i * 588 + 76}
            y={402 + 48}
            textAnchor="middle"
            fontSize={34}
            fontWeight={700}
            fill={number.tone}
            style={{ fontFamily: MONO_STACK }}
          >
            {number.short}
          </text>
          <Label
            x={CONTENT.left + i * 588 + 76}
            y={402 + 76}
            size={16}
            color={palette.textMuted}
          >
            {number.long}
          </Label>
          {/* 48 characters is the ceiling on these lines at 19px and 17px. */}
          <Caption
            x={CONTENT.left + i * 588 + 164}
            y={402 + 42}
            lines={[number.question]}
            size={19}
            anchor="start"
            color={palette.text}
          />
          <Caption
            x={CONTENT.left + i * 588 + 164}
            y={402 + 74}
            lines={[number.sets]}
            size={17}
            anchor="start"
            color={palette.textMuted}
          />
        </g>
      ))}

      <ReadoutBand {...READOUT[active]!} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2 */

const COPIES = [
  {
    name: 'Replica',
    what: ['a live copy, kept current', 'by streaming changes'],
    defends: ['a lost machine', 'a lost rack', 'a lost region'],
    fails: 'anything that is itself a write',
    tone: 'ok',
  },
  {
    name: 'Snapshot',
    what: ['a point-in-time image,', 'cheap and fast to restore'],
    defends: ['your own mistakes', 'a bad deploy', 'a bad migration'],
    fails: 'losing the place it is stored',
    tone: 'route',
  },
  {
    name: 'Backup',
    what: ['deliberately separated:', 'another account and key'],
    defends: ['deletion', 'corruption', 'a compromised identity'],
    fails: 'untested, it defends against nothing',
    tone: 'accent',
  },
];

/** Scene 2 — three words people use interchangeably, and what each defends. */
function ThreeCopiesScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const AT = [0, 12.0, 18.0] as const;
  const active = AT.reduce<number>((best, at, i) => (seconds >= at ? i : best), 0);

  const cardW = (CONTENT.right - CONTENT.left - 36) / 3;
  const cardTop = 112;
  const toneFor = (name: string) =>
    name === 'ok' ? palette.ok : name === 'route' ? palette.route : palette.accent;

  const READOUT = [
    {
      cost: 'availability only',
      note: [
        'A replica defends against losing where the data is.',
        'It defends against nothing you did to the data.',
      ],
      tone: palette.ok,
    },
    {
      cost: 'same account, usually',
      note: [
        'A snapshot undoes your own mistakes quickly,',
        'and goes with the account or region it lives in.',
      ],
      tone: palette.route,
    },
    {
      cost: 'separation is the point',
      note: [
        'A backup the application\u2019s credentials can delete is a',
        'convenience copy, and ransomware takes both at once.',
      ],
      tone: palette.accent,
    },
  ] as const;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'Three words, three disasters'}
      </Label>

      {COPIES.map((copy, i) => {
        const tone = toneFor(copy.tone);
        const lit = active === i ? 1 : 0.45;
        return (
          <g key={copy.name} opacity={lit}>
            <rect
              x={CONTENT.left + i * (cardW + 18)}
              y={cardTop}
              width={cardW}
              height={300}
              rx={10}
              fill={withAlpha(tone, 0.08)}
              stroke={active === i ? tone : palette.border}
              strokeWidth={active === i ? 2.2 : 1.3}
            />
            <Label
              x={CONTENT.left + i * (cardW + 18) + cardW / 2}
              y={cardTop + 42}
              size={28}
              weight={700}
              color={tone}
            >
              {copy.name}
            </Label>
            {/* 30 characters is the ceiling on these lines at 18px. */}
            <Caption
              x={CONTENT.left + i * (cardW + 18) + cardW / 2}
              y={cardTop + 80}
              lines={copy.what}
              size={18}
              color={palette.text}
              lineHeight={1.45}
            />
            <Label
              x={CONTENT.left + i * (cardW + 18) + 24}
              y={cardTop + 146}
              size={16}
              weight={650}
              color={palette.textMuted}
              anchor="start"
            >
              {'defends against'}
            </Label>
            {copy.defends.map((item, j) => (
              <g key={item}>
                <polyline
                  points={`${CONTENT.left + i * (cardW + 18) + 28},${cardTop + 172 + j * 32} ${CONTENT.left + i * (cardW + 18) + 35},${cardTop + 179 + j * 32} ${CONTENT.left + i * (cardW + 18) + 48},${cardTop + 162 + j * 32}`}
                  fill="none"
                  stroke={tone}
                  strokeWidth={2.6}
                  strokeLinecap="round"
                />
                <text
                  x={CONTENT.left + i * (cardW + 18) + 62}
                  y={cardTop + 178 + j * 32}
                  fontSize={18}
                  fill={palette.text}
                >
                  {item}
                </text>
              </g>
            ))}
            <g stroke={palette.danger} strokeWidth={2.6} strokeLinecap="round">
              <line
                x1={CONTENT.left + i * (cardW + 18) + 28}
                y1={cardTop + 262}
                x2={CONTENT.left + i * (cardW + 18) + 44}
                y2={cardTop + 278}
              />
              <line
                x1={CONTENT.left + i * (cardW + 18) + 44}
                y1={cardTop + 262}
                x2={CONTENT.left + i * (cardW + 18) + 28}
                y2={cardTop + 278}
              />
            </g>
            <Caption
              x={CONTENT.left + i * (cardW + 18) + 62}
              y={cardTop + 276}
              lines={[copy.fails]}
              size={17}
              anchor="start"
              color={palette.danger}
            />
          </g>
        );
      })}

      <Label x={CONTENT.centreX} y={444} size={19} weight={650} color={palette.text}>
        {'You want all three \u2014 plus point-in-time recovery, which restores to 03:13:59'}
      </Label>

      <ReadoutBand {...READOUT[active]!} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3 */

const RESTORE_FAILURES = [
  { what: 'the schema is there, its extensions are not', found: 'minute 4' },
  { what: 'encrypted with a key held in the system that is down', found: 'minute 9' },
  { what: 'the restore takes 11 hours, against an RTO of 2', found: 'hour 3' },
  { what: 'the job has been failing for 5 weeks, unalerted', found: 'minute 1' },
  { what: 'the rows restore; the files they point at were out of scope', found: 'minute 40' },
];

/** Scene 3 — the file you believe in. */
function RestoreScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const AT = [0, 6.0, 12.0] as const;
  const active = AT.reduce<number>((best, at, i) => (seconds >= at ? i : best), 0);

  // Explicit layout: five rows then the drill box must clear the band at 516.
  const rowH = 54;
  const top = 118;
  const drillTop = top + 5 * (rowH + 10) + 10;

  const READOUT = [
    {
      cost: 'a file you believe in',
      note: [
        'Backups are verified by restoring them, and by nothing else.',
        'Until then, the plan rests on an untested assumption.',
      ],
      tone: palette.warn,
    },
    {
      cost: 'all boring, all common',
      note: [
        'None of these is exotic, and every one of them',
        'is found the same way: by trying it in advance.',
      ],
      tone: palette.danger,
    },
    {
      cost: 'the drill is the number',
      note: [
        'Restore into a fresh environment, run the app against it,',
        'verify, and record the time. That time is your real RTO.',
      ],
      tone: palette.ok,
    },
  ] as const;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'A backup you have never restored'}
      </Label>

      {RESTORE_FAILURES.map((failure, i) => {
        const y = top + i * (rowH + 10);
        const lit = active === 0 ? 0.6 : active === 1 ? 1 : 0.4;
        return (
          <g key={failure.what} opacity={lit}>
            <rect
              x={CONTENT.left}
              y={y}
              width={CONTENT.right - CONTENT.left}
              height={rowH}
              rx={9}
              fill={withAlpha(palette.danger, 0.08)}
              stroke={active === 1 ? withAlpha(palette.danger, 0.65) : palette.border}
              strokeWidth={1.3}
            />
            {/* 60 characters is the ceiling on this line at 20px. */}
            <Caption
              x={CONTENT.left + 24}
              y={y + 34}
              lines={[failure.what]}
              size={20}
              anchor="start"
              color={palette.text}
            />
            <text
              x={CONTENT.right - 24}
              y={y + 35}
              textAnchor="end"
              fontSize={18}
              fontWeight={650}
              fill={palette.danger}
              style={{ fontFamily: MONO_STACK }}
            >
              {`found at ${failure.found}`}
            </text>
          </g>
        );
      })}

      {/* The drill itself, held from frame 0. */}
      <g opacity={active >= 2 ? 1 : 0.42}>
        <rect
          x={CONTENT.left}
          y={drillTop}
          width={CONTENT.right - CONTENT.left}
          height={64}
          rx={10}
          fill={withAlpha(palette.ok, 0.08)}
          stroke={active >= 2 ? palette.ok : palette.border}
          strokeWidth={1.4}
        />
        {['restore into a fresh copy', 'run the app against it', 'verify the data', 'record how long it took'].map(
          (step, i) => (
            <g key={step}>
              <text
                x={CONTENT.left + 30 + i * 288}
                y={drillTop + 40}
                fontSize={20}
                fontWeight={700}
                fill={palette.ok}
                style={{ fontFamily: MONO_STACK }}
              >
                {`${i + 1}`}
              </text>
              {/* 26 characters is the ceiling on this line at 17px. */}
              <Caption
                x={CONTENT.left + 52 + i * 288}
                y={drillTop + 40}
                lines={[step]}
                size={17}
                anchor="start"
                color={palette.text}
              />
            </g>
          ),
        )}
      </g>

      <ReadoutBand {...READOUT[active]!} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4 */

/** Scene 4 — the cost ladder, measured. */
function LadderScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const AT = [0, 6.0, 12.0] as const;
  const active = AT.reduce<number>((best, at, i) => (seconds >= at ? i : best), 0);

  const RUNGS: { id: FailoverTopology; name: string; sites: number; what: string; tone: string }[] = [
    { id: 'cold', name: 'Cold standby', sites: 2, what: 'backups and a plan; nothing is running', tone: 'danger' },
    { id: 'warm', name: 'Warm standby', sites: 2, what: 'a smaller copy running, replicating', tone: 'warn' },
    { id: 'active-active', name: 'Active-active', sites: 3, what: 'real traffic everywhere, nothing to promote', tone: 'ok' },
  ];

  const rowH = 118;
  const top = stackTop(3, rowH, 20) - 44;
  const toneFor = (name: string) =>
    name === 'danger' ? palette.danger : name === 'warn' ? palette.warn : palette.ok;

  const profiles = RUNGS.map((r) => failoverProfile(r.id, r.sites));

  const READOUT = [
    {
      cost: 'hours, and cheapest',
      note: [
        'A few percent of production spend, and an RTO of hours \u2014',
        'because provisioning and restore are both slow.',
      ],
      tone: palette.danger,
    },
    {
      cost: 'promote, scale, repoint',
      note: [
        'A third of a second environment, running all the time,',
        'for an RPO in seconds and an RTO in tens of minutes.',
      ],
      tone: palette.warn,
    },
    {
      cost: 'nothing to promote',
      note: [
        'Only that region\u2019s share of users is affected, and the cost',
        'the picture omits is that every region needs the data.',
      ],
      tone: palette.ok,
    },
  ] as const;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'The cost ladder'}
      </Label>

      {RUNGS.map((rung, i) => {
        const y = top + i * (rowH + 20);
        const profile = profiles[i]!;
        const tone = toneFor(rung.tone);
        const lit = active === i ? 1 : 0.45;
        const boxW = 86;
        return (
          <g key={rung.id} opacity={lit}>
            <rect
              x={CONTENT.left}
              y={y}
              width={CONTENT.right - CONTENT.left}
              height={rowH}
              rx={10}
              fill={withAlpha(tone, 0.07)}
              stroke={active === i ? tone : palette.border}
              strokeWidth={active === i ? 2.2 : 1.3}
            />
            <Label x={CONTENT.left + 24} y={y + 38} size={25} weight={700} color={tone} anchor="start">
              {rung.name}
            </Label>
            {/* 46 characters is the ceiling on this line at 18px. */}
            <Caption
              x={CONTENT.left + 24}
              y={y + 70}
              lines={[rung.what]}
              size={18}
              anchor="start"
              color={palette.textMuted}
            />

            {/* The sites, with the first one down. */}
            {Array.from({ length: rung.sites }, (_, site) => {
              const down = site === 0;
              const idle = rung.id === 'cold' && site === 1;
              return (
                <g key={site}>
                  <rect
                    x={CONTENT.left + 440 + site * (boxW + 12)}
                    y={y + 26}
                    width={boxW}
                    height={52}
                    rx={7}
                    fill={withAlpha(down ? palette.danger : palette.ok, idle ? 0.1 : 0.4)}
                    stroke={down ? palette.danger : palette.ok}
                    strokeWidth={1.4}
                    strokeDasharray={idle || rung.id === 'warm' ? '6 4' : undefined}
                  />
                  <Label
                    x={CONTENT.left + 440 + site * (boxW + 12) + boxW / 2}
                    y={y + 56}
                    size={15}
                    color={down ? palette.danger : palette.ok}
                  >
                    {down ? 'down' : rung.id === 'cold' ? 'nothing' : rung.id === 'warm' ? 'small' : 'serving'}
                  </Label>
                </g>
              );
            })}

            {/* The three figures the ladder is read for. */}
            {[
              { label: 'RPO', value: formatSeconds(profile.rpoSeconds) },
              { label: 'RTO', value: formatSeconds(profile.rtoSeconds) },
              { label: 'spare', value: `${Math.round(profile.spareShare * 100)}%` },
              { label: 'affected', value: `${Math.round(profile.affectedShare * 100)}%` },
            ].map((figure, j) => (
              <g key={figure.label}>
                <text
                  x={CONTENT.left + 762 + j * 98}
                  y={y + 48}
                  textAnchor="middle"
                  fontSize={21}
                  fontWeight={700}
                  fill={tone}
                  style={{ fontFamily: MONO_STACK }}
                >
                  {figure.value}
                </text>
                <Label
                  x={CONTENT.left + 762 + j * 98}
                  y={y + 70}
                  size={15}
                  color={palette.textMuted}
                >
                  {figure.label}
                </Label>
              </g>
            ))}
          </g>
        );
      })}

      <ReadoutBand {...READOUT[active]!} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5 */

const REGION_LIST = [
  {
    name: 'DNS',
    detail: 'resolvers cache for the whole TTL, and some ignore it',
    fix: 'lower the TTL in advance; too late once it is cached',
  },
  {
    name: 'Certificates',
    detail: 'the standby needs valid certs for the same names',
    fix: 'renewal that does not validate through the primary',
  },
  {
    name: 'Capacity',
    detail: 'the survivor must actually take the traffic',
    fix: 'idle headroom, or scaling inside the RTO',
  },
  {
    name: 'Data direction',
    detail: 'each side now has writes the other never saw',
    fix: 'decide and test the reconciliation, or never fail back',
  },
  {
    name: 'Not in the region',
    detail: 'identity, CI, secrets, the status page, the runbook',
    fix: 'the wiki hosting it may be in the region that is down',
  },
];

/** Scene 5 — the list the diagram does not have. */
function RegionLossScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const AT = [0, 6.0, 12.0, 18.0] as const;
  const active = AT.reduce<number>((best, at, i) => (seconds >= at ? i : best), 0);
  const lit = (i: number) =>
    active === 0 ? (i === 0 ? 1 : 0.5) : active === 1 ? (i === 1 ? 1 : 0.45) : active === 2 ? (i === 3 ? 1 : 0.45) : i === 4 ? 1 : 0.45;

  const rowH = 70;
  const top = stackTop(5, rowH, 12) - 20;

  const READOUT = [
    {
      cost: 'TTL 300 s = +5 min',
      note: [
        'The diagram has two boxes and an arrow; this is the list.',
        'Lower the TTL in advance \u2014 during the incident it is cached.',
      ],
      tone: palette.warn,
    },
    {
      cost: 'valid, for the same names',
      note: [
        'And renewable without the primary: an ACME client that',
        'validates through its load balancer is a hidden dependency.',
      ],
      tone: palette.warn,
    },
    {
      cost: 'and then failing back',
      note: [
        'The standby took writes while the primary was gone.',
        'Reconciling the two is the step that is always skipped.',
      ],
      tone: palette.danger,
    },
    {
      cost: 'on no diagram drawn',
      note: [
        'The only way to find this category is to run the failover,',
        'deliberately, which is the previous lesson\u2019s subject.',
      ],
      tone: palette.accent,
    },
  ] as const;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'What a region loss actually involves'}
      </Label>

      {REGION_LIST.map((item, i) => {
        const y = top + i * (rowH + 12);
        const tone = i === 3 ? palette.danger : i === 4 ? palette.accent : palette.warn;
        return (
          <g key={item.name} opacity={lit(i)}>
            <rect
              x={CONTENT.left}
              y={y}
              width={CONTENT.right - CONTENT.left}
              height={rowH}
              rx={9}
              fill={withAlpha(tone, 0.07)}
              stroke={lit(i) === 1 ? tone : palette.border}
              strokeWidth={lit(i) === 1 ? 2 : 1.3}
            />
            <Label x={CONTENT.left + 22} y={y + 30} size={22} weight={700} color={tone} anchor="start">
              {item.name}
            </Label>
            {/* 50 characters is the ceiling on this line at 17px. */}
            <Caption
              x={CONTENT.left + 22}
              y={y + 56}
              lines={[item.detail]}
              size={17}
              anchor="start"
              color={palette.textMuted}
            />
            {/* 54 characters is the ceiling on this line at 19px. */}
            <Caption
              x={CONTENT.left + 490}
              y={y + 43}
              lines={[item.fix]}
              size={19}
              anchor="start"
              color={palette.text}
            />
          </g>
        );
      })}

      <ReadoutBand {...READOUT[active]!} />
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
        {'Two numbers, then a price'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={312}
        lines={['And a backup you have never restored', 'is a file you believe in.']}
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

export default function DisasterRecovery() {
  void interpolate;

  return (
    <LessonVideo title={title} eyebrow="Reliability and Operations" cues={cues}>
      <Scene from={2.4} durationInSeconds={30} name="two-numbers">
        <TwoNumbersScene />
      </Scene>

      <Scene from={32.4} durationInSeconds={24} name="three-copies">
        <ThreeCopiesScene />
      </Scene>

      <Scene from={56.4} durationInSeconds={18} name="restore">
        <RestoreScene />
      </Scene>

      <Scene from={74.4} durationInSeconds={18} name="ladder">
        <LadderScene />
      </Scene>

      <Scene from={92.4} durationInSeconds={24} name="region-loss">
        <RegionLossScene />
      </Scene>

      <Scene from={116.4} durationInSeconds={8.2} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
