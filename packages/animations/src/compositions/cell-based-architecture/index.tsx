import { useCurrentFrame } from 'remotion';
import {
  Caption,
  Database,
  FONT,
  Label,
  MONO_STACK,
  Server,
  Stage,
  failoverProfile,
  formatSeconds,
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

export const title = 'Cells, Blast Radius, and Shuffle Sharding';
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
 * Scene 1 — one deployment against nine cells, across four beats.
 *
 * Both arrangements are drawn in full from frame 0 so the comparison is
 * complete before the first cue; the beats light one side, then the other, and
 * finally the number the business has to choose.
 */
function BlastRadiusScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const AT = [0, 5.6, 12.0, 18.0] as const;
  const active = AT.reduce<number>((best, at, i) => (seconds >= at ? i : best), 0);

  const halfW = (CONTENT.right - CONTENT.left - 48) / 2;
  const gridTop = 170;
  const customers = 9_000;

  const READOUT = [
    {
      cost: '9 000 of 9 000',
      note: [
        'A bad migration at 14:02, every customer by 14:04,',
        'and two hours of rollback with all of them watching.',
      ],
      tone: palette.danger,
    },
    {
      cost: 'one place to run',
      note: [
        'Nothing in that sentence is about the migration.',
        'It is about there having been one place for it to run.',
      ],
      tone: palette.danger,
    },
    {
      cost: '1 000 of 9 000',
      note: [
        'Nine complete copies: own compute, own data, own cache.',
        'Nothing on the request path is shared between them.',
      ],
      tone: palette.ok,
    },
    {
      cost: '5% \u2192 20 cells',
      note: [
        '"How many customers may one failure take out?"',
        'is a question the business can answer. The rest follows.',
      ],
      tone: palette.accent,
    },
  ] as const;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'One place for it to run'}
      </Label>

      {/* ---- the monolith ---- */}
      <g opacity={active >= 2 ? 0.45 : 1}>
        <Label x={CONTENT.left + halfW / 2} y={136} size={21} weight={650} color={palette.text}>
          {'One deployment'}
        </Label>
        <rect
          x={CONTENT.left + 40}
          y={gridTop}
          width={halfW - 80}
          height={230}
          rx={12}
          fill={withAlpha(palette.danger, 0.3)}
          stroke={palette.danger}
          strokeWidth={2.4}
        />
        <Server
          x={CONTENT.left + halfW / 2}
          y={gridTop + 72}
          width={190}
          height={76}
          label="the service"
          status="danger"
          color={palette.danger}
        />
        <Database
          x={CONTENT.left + halfW / 2}
          y={gridTop + 172}
          width={160}
          height={64}
          label="the database"
          color={palette.data}
        />
        <text
          x={CONTENT.left + halfW / 2}
          y={gridTop + 274}
          textAnchor="middle"
          fontSize={30}
          fontWeight={700}
          fill={palette.danger}
          style={{ fontFamily: MONO_STACK }}
        >
          {'9 000 affected'}
        </text>
      </g>

      {/* ---- nine cells ---- */}
      <g opacity={active >= 2 ? 1 : 0.45}>
        <Label x={CONTENT.right - halfW / 2} y={136} size={21} weight={650} color={palette.text}>
          {'Nine cells'}
        </Label>
        {Array.from({ length: 9 }, (_, i) => {
          const col = i % 3;
          const row = Math.floor(i / 3);
          const cw = (halfW - 80) / 3 - 12;
          const ch = 66;
          const x = CONTENT.right - halfW + 40 + col * (cw + 18);
          const y = gridTop + row * (ch + 16);
          const hit = i === 4;
          return (
            <g key={i}>
              <rect
                x={x}
                y={y}
                width={cw}
                height={ch}
                rx={8}
                fill={withAlpha(hit ? palette.danger : palette.ok, 0.26)}
                stroke={hit ? palette.danger : palette.ok}
                strokeWidth={hit ? 2.4 : 1.4}
              />
              <text
                x={x + cw / 2}
                y={y + 28}
                textAnchor="middle"
                fontSize={16}
                fontWeight={650}
                fill={hit ? palette.danger : palette.ok}
                style={{ fontFamily: MONO_STACK }}
              >
                {`cell ${i + 1}`}
              </text>
              <text
                x={x + cw / 2}
                y={y + 50}
                textAnchor="middle"
                fontSize={15}
                fill={palette.textMuted}
                style={{ fontFamily: MONO_STACK }}
              >
                {`${customers / 9} tenants`}
              </text>
            </g>
          );
        })}
        <text
          x={CONTENT.right - halfW / 2}
          y={gridTop + 274}
          textAnchor="middle"
          fontSize={30}
          fontWeight={700}
          fill={palette.ok}
          style={{ fontFamily: MONO_STACK }}
        >
          {'1 000 affected'}
        </text>
      </g>

      <line
        x1={CONTENT.centreX}
        y1={124}
        x2={CONTENT.centreX}
        y2={gridTop + 290}
        stroke={palette.border}
        strokeWidth={1.3}
      />

      <Label
        x={CONTENT.centreX}
        y={gridTop + 324}
        size={19}
        weight={650}
        color={active >= 3 ? palette.accent : palette.textMuted}
        opacity={active >= 3 ? 1 : 0.5}
      >
        {'The acceptable share is the design parameter: 5% of customers means about twenty cells'}
      </Label>

      <ReadoutBand {...READOUT[active]!} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2 */

// Hand-wrapped: Caption does not wrap, and 36 characters at 17px is the
// ceiling inside one of these three cards.
const BOUNDARIES = [
  {
    name: 'By tenant',
    fits: ['business software, where the', 'customer is already the unit'],
    buys: ['one tenant\u2019s pathological query', 'cannot reach another cell'],
    costs: ['size variance, and anything', 'genuinely cross-tenant'],
    tone: 'ok',
  },
  {
    name: 'By region',
    fits: ['latency or data residency \u2014 usually', 'forced rather than chosen'],
    buys: ['a failure is contained to the', 'customers of one place'],
    costs: ['a coarse cell: everyone in the', 'region goes together'],
    tone: 'route',
  },
  {
    name: 'By workload class',
    fits: ['a mix of interactive traffic', 'and heavy batch or export work'],
    buys: ['a partner\u2019s analytics job cannot', 'starve their own users'],
    costs: ['the classes must be labelled,', 'and labelled correctly'],
    tone: 'cache',
  },
];

/** Scene 2 — the three boundaries, with the geographic one measured. */
function BoundaryScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const TWO = 5.6;
  const THREE = 12.0;
  const phase: 'all' | 'two' | 'three' =
    seconds >= THREE ? 'three' : seconds >= TWO ? 'two' : 'all';

  const warm = failoverProfile('warm', 2);
  const active3 = failoverProfile('active-active', 3);
  const active5 = failoverProfile('active-active', 5);

  const cardW = (CONTENT.right - CONTENT.left - 36) / 3;
  const cardTop = 110;
  const toneFor = (name: string) =>
    name === 'ok' ? palette.ok : name === 'route' ? palette.route : palette.cache;

  const READOUT: Record<typeof phase, { cost: string; note: string[]; tone: string }> = {
    all: {
      cost: 'three boundaries',
      note: [
        'They compose \u2014 cells in a region, classes inside a cell \u2014',
        'and each one multiplies the surface you have to operate.',
      ],
      tone: palette.textMuted,
    },
    two: {
      cost: `${Math.round(warm.affectedShare * 100)}% affected`,
      note: [
        `Two sites, one idle: everyone waits ${formatSeconds(warm.rtoSeconds)} for the switch,`,
        `and the standby carries ${Math.round(warm.spareShare * 100)}% spare capacity to be switched to.`,
      ],
      tone: palette.danger,
    },
    three: {
      cost: `${Math.round(active5.affectedShare * 100)}% at five sites`,
      note: [
        `All serving: a failure reaches ${Math.round(active3.affectedShare * 100)}% at three sites and ${Math.round(active5.affectedShare * 100)}% at five,`,
        `and the spare each must carry falls from ${Math.round(active3.spareShare * 100)}% to ${Math.round(active5.spareShare * 100)}%.`,
      ],
      tone: palette.ok,
    },
  };

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'Where the boundary goes'}
      </Label>

      {BOUNDARIES.map((boundary, i) => {
        const tone = toneFor(boundary.tone);
        const lit = phase === 'all' ? 1 : i === 1 ? 1 : 0.42;
        return (
          <g key={boundary.name} opacity={lit}>
            <rect
              x={CONTENT.left + i * (cardW + 18)}
              y={cardTop}
              width={cardW}
              height={206}
              rx={10}
              fill={withAlpha(tone, 0.08)}
              stroke={phase !== 'all' && i === 1 ? tone : palette.border}
              strokeWidth={phase !== 'all' && i === 1 ? 2.2 : 1.3}
            />
            <Label
              x={CONTENT.left + i * (cardW + 18) + cardW / 2}
              y={cardTop + 36}
              size={25}
              weight={700}
              color={tone}
            >
              {boundary.name}
            </Label>
            {/* 36 characters is the ceiling on these lines at 17px. */}
            <Caption
              x={CONTENT.left + i * (cardW + 18) + 20}
              y={cardTop + 70}
              lines={boundary.fits}
              size={17}
              anchor="start"
              color={palette.textMuted}
              lineHeight={1.4}
            />
            <Caption
              x={CONTENT.left + i * (cardW + 18) + 20}
              y={cardTop + 124}
              lines={boundary.buys}
              size={17}
              anchor="start"
              color={palette.text}
              lineHeight={1.4}
            />
            <Caption
              x={CONTENT.left + i * (cardW + 18) + 20}
              y={cardTop + 178}
              lines={boundary.costs}
              size={17}
              anchor="start"
              color={palette.warn}
              lineHeight={1.4}
            />
          </g>
        );
      })}

      {/* The geographic case, measured, drawn whole from frame 0. The two
          active-active rows share a beat so that the trend — more sites, less
          spare, smaller share affected — is one claim rather than three. */}
      {[
        { label: 'two sites, one on standby', profile: warm, sites: 2, at: 'two' },
        { label: 'three sites, all serving', profile: active3, sites: 3, at: 'three' },
        { label: 'five sites, all serving', profile: active5, sites: 5, at: 'three' },
      ].map((row, i) => {
        const y = 336 + i * 60;
        const lit = phase === row.at ? 1 : 0.42;
        const tone = i === 0 ? palette.danger : palette.ok;
        const boxW = 64;
        return (
          <g key={row.label} opacity={lit}>
            <Label x={CONTENT.left + 16} y={y + 28} size={19} weight={650} color={palette.text} anchor="start">
              {row.label}
            </Label>
            {Array.from({ length: row.sites }, (_, site) => {
              const down = site === 0;
              return (
                <rect
                  key={site}
                  x={360 + site * (boxW + 10)}
                  y={y + 4}
                  width={boxW}
                  height={42}
                  rx={6}
                  fill={withAlpha(down ? palette.danger : palette.ok, 0.4)}
                  stroke={down ? palette.danger : palette.ok}
                  strokeWidth={1.4}
                  strokeDasharray={i === 0 && site === 1 ? '6 4' : undefined}
                />
              );
            })}
            <text
              x={760}
              y={y + 32}
              fontSize={21}
              fontWeight={700}
              fill={tone}
              style={{ fontFamily: MONO_STACK }}
            >
              {`${Math.round(row.profile.affectedShare * 100)}% affected`}
            </text>
            <text
              x={CONTENT.right - 10}
              y={y + 32}
              textAnchor="end"
              fontSize={18}
              fill={palette.textMuted}
              style={{ fontFamily: MONO_STACK }}
            >
              {`${formatSeconds(row.profile.rtoSeconds)} \u00b7 ${Math.round(row.profile.spareShare * 100)}% spare`}
            </text>
          </g>
        );
      })}

      <ReadoutBand {...READOUT[phase]} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3 */

/** Scene 3 — the router, and everything else that is secretly shared. */
function RouterScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const AT = [0, 5.6, 12.0] as const;
  const active = AT.reduce<number>((best, at, i) => (seconds >= at ? i : best), 0);

  const SHARED = [
    'identity provider',
    'rate limiter',
    'feature flags',
    'TLS proxy',
    'the router itself',
  ];

  const RULES = [
    'a lookup on a stable key, in a table that changes only when a tenant moves',
    'cacheable and stale-tolerant, so a client that remembers still lands',
    'the cell in the address, so DNS routes it instead of code you wrote',
  ];

  const READOUT = [
    {
      cost: 'on every request',
      note: [
        'Something has to map a request to its cell.',
        'Whatever that is, its failure is a total outage.',
      ],
      tone: palette.danger,
    },
    {
      cost: 'simpler than the rest',
      note: [
        'No business logic, no joins, nothing that could be slow.',
        'It is the one component cells cannot protect you from.',
      ],
      tone: palette.accent,
    },
    {
      cost: 'audit the rest too',
      note: [
        'Each shared thing on the request path is a boundary violation,',
        'and each is found during an incident rather than a design.',
      ],
      tone: palette.warn,
    },
  ] as const;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'The part that can ruin it'}
      </Label>

      {/* Router above, cells below, drawn whole from frame 0. */}
      <rect
        x={CONTENT.centreX - 190}
        y={118}
        width={380}
        height={66}
        rx={10}
        fill={withAlpha(palette.route, active >= 1 ? 0.3 : 0.14)}
        stroke={palette.route}
        strokeWidth={active >= 1 ? 2.4 : 1.4}
      />
      <Label x={CONTENT.centreX} y={152} size={25} weight={700} color={palette.route}>
        {'cell router'}
      </Label>
      <Label x={CONTENT.centreX} y={176} size={16} color={palette.textMuted}>
        {'tenant id \u2192 cell id'}
      </Label>

      {Array.from({ length: 5 }, (_, i) => {
        const x = CONTENT.left + 90 + i * 212;
        return (
          <g key={i} opacity={0.8}>
            <line
              x1={CONTENT.centreX}
              y1={186}
              x2={x + 76}
              y2={226}
              stroke={palette.route}
              strokeWidth={1.4}
              strokeOpacity={0.6}
            />
            <rect
              x={x}
              y={226}
              width={152}
              height={56}
              rx={8}
              fill={withAlpha(palette.ok, 0.2)}
              stroke={palette.ok}
              strokeWidth={1.4}
            />
            <Label x={x + 76} y={260} size={18} weight={650} color={palette.ok}>
              {`cell ${i + 1}`}
            </Label>
          </g>
        );
      })}

      {/* The three rules, held at reduced emphasis until their beat. */}
      {RULES.map((rule, i) => (
        <g key={rule} opacity={active === 1 ? 1 : 0.45}>
          <rect
            x={CONTENT.left}
            y={304 + i * 48}
            width={726}
            height={40}
            rx={7}
            fill={withAlpha(palette.accent, 0.08)}
            stroke={active === 1 ? withAlpha(palette.accent, 0.7) : palette.border}
            strokeWidth={1.3}
          />
          {/* 70 characters is the ceiling on this line at 17px. */}
          <Caption
            x={CONTENT.left + 18}
            y={304 + i * 48 + 25}
            lines={[rule]}
            size={17}
            anchor="start"
            color={palette.text}
          />
        </g>
      ))}

      {/* And the audit, likewise. */}
      <g opacity={active >= 2 ? 1 : 0.45}>
        <rect
          x={766}
          y={304}
          width={CONTENT.right - 766}
          height={136}
          rx={10}
          fill={withAlpha(palette.warn, 0.08)}
          stroke={active >= 2 ? palette.warn : palette.border}
          strokeWidth={1.4}
        />
        <Label x={790} y={330} size={18} weight={650} color={palette.warn} anchor="start">
          {'also on every request path:'}
        </Label>
        {SHARED.map((item, i) => (
          <text
            key={item}
            x={790 + (i % 2) * 190}
            y={358 + Math.floor(i / 2) * 26}
            fontSize={16}
            fill={palette.textMuted}
            style={{ fontFamily: MONO_STACK }}
          >
            {item}
          </text>
        ))}
      </g>

      <ReadoutBand {...READOUT[active]!} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4 */

/** Scene 4 — deployment waves, and the bake time people get wrong. */
function WavesScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const WAVES = 5.6;
  const phase: 'all-at-once' | 'waves' = seconds >= WAVES ? 'waves' : 'all-at-once';

  const left = CONTENT.left + 150;
  const right = CONTENT.right - 40;
  const cellW = (right - left - 8 * 10) / 9;

  const BAKES = [
    { what: 'a crash', when: 'seconds', ok: true },
    { what: 'a memory leak', when: 'hours', ok: false },
    { what: 'lock contention at peak', when: 'a full traffic cycle', ok: false },
    { what: 'a migration corrupting data', when: 'longer than you wait', ok: false },
  ];

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'One cell, then a few, then the rest'}
      </Label>

      {(['all-at-once', 'waves'] as const).map((which, row) => {
        const y = 128 + row * 120;
        const lit = phase === which ? 1 : 0.42;
        const waveOf = (i: number) => (i === 0 ? 0 : i <= 2 ? 1 : 2);
        return (
          <g key={which} opacity={lit}>
            <Label x={left - 24} y={y + 34} size={20} weight={650} color={palette.text} anchor="end">
              {which === 'all-at-once' ? 'all at once' : 'in waves'}
            </Label>
            {Array.from({ length: 9 }, (_, i) => {
              const tone =
                which === 'all-at-once'
                  ? palette.danger
                  : [palette.danger, palette.warn, palette.ok][waveOf(i)]!;
              return (
                <g key={i}>
                  <rect
                    x={left + i * (cellW + 10)}
                    y={y}
                    width={cellW}
                    height={56}
                    rx={7}
                    fill={withAlpha(tone, 0.4)}
                    stroke={tone}
                    strokeWidth={1.4}
                  />
                  <text
                    x={left + i * (cellW + 10) + cellW / 2}
                    y={y + 35}
                    textAnchor="middle"
                    fontSize={16}
                    fontWeight={650}
                    fill={tone}
                    style={{ fontFamily: MONO_STACK }}
                  >
                    {which === 'all-at-once' ? 'new' : ['1st', '2nd', '3rd'][waveOf(i)]!}
                  </text>
                </g>
              );
            })}
            <Label
              x={left}
              y={y + 82}
              size={17}
              color={which === 'all-at-once' ? palette.danger : palette.ok}
              anchor="start"
            >
              {which === 'all-at-once'
                ? 'you paid for nine cells and kept one blast radius'
                : 'with a bake between waves, long enough to see the thing you fear'}
            </Label>
          </g>
        );
      })}

      {/* The bake times, drawn whole from frame 0. */}
      <Label x={CONTENT.left} y={386} size={19} weight={650} color={palette.text} anchor="start">
        {'How long the bake has to be, by what you are watching for'}
      </Label>
      {BAKES.map((bake, i) => (
        <g key={bake.what} opacity={phase === 'waves' ? 1 : 0.5}>
          <rect
            x={CONTENT.left + i * 288}
            y={402}
            width={272}
            height={84}
            rx={9}
            fill={withAlpha(bake.ok ? palette.ok : palette.warn, 0.1)}
            stroke={bake.ok ? palette.ok : palette.warn}
            strokeWidth={1.3}
          />
          {/* 30 characters is the ceiling on these lines at 17px. */}
          <Caption
            x={CONTENT.left + i * 288 + 136}
            y={402 + 32}
            lines={[bake.what]}
            size={17}
            color={palette.text}
          />
          {/* Mono at 19px in a 272px card: 22 characters is the ceiling, 20 is comfortable. */}
          <text
            x={CONTENT.left + i * 288 + 136}
            y={402 + 66}
            textAnchor="middle"
            fontSize={19}
            fontWeight={700}
            fill={bake.ok ? palette.ok : palette.warn}
            style={{ fontFamily: MONO_STACK }}
          >
            {bake.when}
          </text>
        </g>
      ))}

      <ReadoutBand
        cost={phase === 'all-at-once' ? 'one blast radius' : 'slower, on purpose'}
        note={
          phase === 'all-at-once'
            ? [
                'If a change reaches every cell within minutes,',
                'the cells were an expense and not a control.',
              ]
            : [
                'A thirty-second wait between waves is theatre.',
                'If a patch must be fast, say so for that class of change.',
              ]
        }
        tone={phase === 'all-at-once' ? palette.danger : palette.ok}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5 */

/** Scene 5 — shuffle sharding, when there is no tenant to pin to. */
function ShuffleScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const AT = [0, 5.6, 11.6] as const;
  const active = AT.reduce<number>((best, at, i) => (seconds >= at ? i : best), 0);

  const workers = 9;
  const workerW = 86;
  const workerLeft = CONTENT.centreX - (workers * (workerW + 10) - 10) / 2;
  const workerY = 130;

  // Four tenants, each on a pair. The first two share one worker, not both.
  const TENANTS = [
    { name: 'tenant A', pair: [2, 5], poisoned: true },
    { name: 'tenant B', pair: [2, 7], poisoned: false },
    { name: 'tenant C', pair: [0, 5], poisoned: false },
    { name: 'tenant D', pair: [2, 5], poisoned: true },
  ];
  const hit = new Set([2, 5]);

  const READOUT = [
    {
      cost: 'nothing to assign',
      note: [
        'Anonymous traffic, a shared job queue, a pool of handlers:',
        'no stable tenant, so plain cells have nothing to pin to.',
      ],
      tone: palette.textMuted,
    },
    {
      cost: '2 of 9 = 36 pairs',
      note: [
        'Give each customer a random combination instead of one cell.',
        'Three of twenty is 1 140, and almost no two overlap fully.',
      ],
      tone: palette.accent,
    },
    {
      cost: '\u22481 in 36 affected',
      note: [
        'Only the customers sharing that exact pair lose everything.',
        'A partial overlap survives, because a retry reaches the other.',
      ],
      tone: palette.ok,
    },
  ] as const;

  const rowH = 54;
  const rowTop = 268;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
        {'A combination, not a cell'}
      </Label>

      {Array.from({ length: workers }, (_, i) => {
        const poisoned = active >= 2 && hit.has(i);
        return (
          <g key={i}>
            <rect
              x={workerLeft + i * (workerW + 10)}
              y={workerY}
              width={workerW}
              height={62}
              rx={8}
              fill={withAlpha(poisoned ? palette.danger : palette.ok, 0.28)}
              stroke={poisoned ? palette.danger : palette.ok}
              strokeWidth={poisoned ? 2.4 : 1.4}
            />
            <text
              x={workerLeft + i * (workerW + 10) + workerW / 2}
              y={workerY + 38}
              textAnchor="middle"
              fontSize={18}
              fontWeight={650}
              fill={poisoned ? palette.danger : palette.ok}
              style={{ fontFamily: MONO_STACK }}
            >
              {`w${i + 1}`}
            </text>
          </g>
        );
      })}
      <Label x={CONTENT.centreX} y={workerY + 86} size={17} color={palette.textMuted}>
        {'nine workers, and every customer gets a random two of them'}
      </Label>

      {TENANTS.map((tenant, i) => {
        const y = rowTop + i * (rowH + 8);
        const dead = active >= 2 && tenant.poisoned;
        const lit = active === 0 ? 0.62 : 1;
        return (
          <g key={tenant.name} opacity={lit}>
            <Label
              x={workerLeft - 24}
              y={y + 32}
              size={19}
              weight={650}
              color={dead ? palette.danger : palette.text}
              anchor="end"
            >
              {tenant.name}
            </Label>
            {Array.from({ length: workers }, (_, w) => {
              const mine = tenant.pair.includes(w);
              const lost = mine && active >= 2 && hit.has(w);
              return (
                <rect
                  key={w}
                  x={workerLeft + w * (workerW + 10)}
                  y={y + 10}
                  width={workerW}
                  height={34}
                  rx={6}
                  fill={mine ? withAlpha(lost ? palette.danger : palette.route, 0.6) : 'none'}
                  stroke={mine ? (lost ? palette.danger : palette.route) : palette.border}
                  strokeWidth={1.2}
                  strokeOpacity={mine ? 1 : 0.3}
                />
              );
            })}
            <text
              x={CONTENT.right - 10}
              y={y + 34}
              textAnchor="end"
              fontSize={18}
              fontWeight={700}
              fill={dead ? palette.danger : active >= 2 ? palette.ok : palette.textMuted}
              style={{ fontFamily: MONO_STACK }}
            >
              {active < 2 ? `w${tenant.pair[0]! + 1}, w${tenant.pair[1]! + 1}` : dead ? 'down' : 'retries land'}
            </text>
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
        {'Who else is affected?'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={312}
        lines={['Cells exist to make that question', 'answerable while it still matters.']}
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

export default function CellBasedArchitecture() {
  void interpolate;

  return (
    <LessonVideo title={title} eyebrow="Reliability and Operations" cues={cues}>
      <Scene from={2.4} durationInSeconds={36} name="blast-radius">
        <BlastRadiusScene />
      </Scene>

      <Scene from={38.4} durationInSeconds={18} name="boundary">
        <BoundaryScene />
      </Scene>

      <Scene from={56.4} durationInSeconds={18} name="router">
        <RouterScene />
      </Scene>

      <Scene from={74.4} durationInSeconds={12} name="waves">
        <WavesScene />
      </Scene>

      <Scene from={86.4} durationInSeconds={18} name="shuffle">
        <ShuffleScene />
      </Scene>

      <Scene from={104.4} durationInSeconds={8.2} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
