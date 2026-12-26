import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Cache,
  Caption,
  Client,
  Database,
  FONT,
  Label,
  LoadBalancer,
  Region,
  MONO_STACK,
  Server,
  Stage,
  clamp01,
  fadeIn,
  heldEmphasis,
  progress,
  easeOutCubic,
  riseIn,
  usePalette,
  withAlpha,
  type Point,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CONTENT, FPS, WIDTH, stackTop } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'DNS: How Names Become Addresses';
export const durationInFrames = narrationDuration(cues);
export { cues };

/** Which beat of a scene the scene-local `frame` is in. Beats are in seconds
 *  from the scene's own start, so they line up with the narration cues. */
const beatAt = (frame: number, beats: readonly number[]): number => {
  let index = 0;
  for (let i = 0; i < beats.length; i += 1) {
    if (frame >= (beats[i] as number) * FPS) index = i;
  }
  return index;
};

/** A small cross beside a line or a box. Line style carries no meaning
 *  (D-030), so a path that fails says so with this mark, not with a dash. */
function Cross({ at, size = 13, color }: { at: Point; size?: number; color: string }) {
  return (
    <g stroke={color} strokeWidth={3} strokeLinecap="round">
      <line x1={at.x - size} y1={at.y - size} x2={at.x + size} y2={at.y + size} />
      <line x1={at.x - size} y1={at.y + size} x2={at.x + size} y2={at.y - size} />
    </g>
  );
}

/* ------------------------------------------------------------------ scene 1 */

/**
 * The three questions the resolver asks. Character ceiling on the answer lines:
 * they start at x = 940 and the content area ends at 1216, which is about 38
 * characters at FONT.sublabel.
 */
const AUTHORITIES = [
  {
    id: 'root',
    label: 'Root',
    sublabel: 'the root zone',
    ask: 'who serves .com?',
    answer: ['referral', 'to the .com name servers'],
  },
  {
    id: 'tld',
    label: 'TLD',
    sublabel: '.com name servers',
    ask: 'who serves example.com?',
    answer: ['referral', 'to ns1.example.com'],
  },
  {
    id: 'auth',
    label: 'Authoritative',
    sublabel: 'the example.com zone',
    ask: 'shop.example.com?',
    answer: ['the answer at last', 'A 203.0.113.42, TTL 60'],
  },
] as const;

const AUTH_X = 840;
const AUTH_W = 164;
const AUTH_H = 72;
const authY = (i: number) => stackTop(3, AUTH_H, 68) + AUTH_H / 2 + i * (AUTH_H + 68);

const CHAIN_BEATS = [0, 5.1, 10.6, 16.1] as const;

/**
 * Scene 1 — the resolution chain, as one diagram across four beats.
 *
 * The whole set is on screen from frame 0, referral text included; the beat
 * moves the emphasis rather than adding a box. Gating each authority on its own
 * cue would leave two thirds of the frame empty for the first eleven seconds,
 * which is the defect CLAUDE.md names.
 */
function ChainScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const beat = beatAt(frame, CHAIN_BEATS);

  const clientAt: Point = { x: 148, y: CONTENT.centreY };
  const resolverAt: Point = { x: 430, y: CONTENT.centreY };

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={WIDTH / 2} y={CONTENT.top + 12} size={FONT.heading} color={palette.text}>
        {'The resolver does the walking'}
      </Label>
      <Caption
        x={WIDTH / 2}
        y={CONTENT.top + 42}
        lines={['Your machine asks once; the resolver asks three times']}
        size={FONT.caption}
      />

      <Client
        x={clientAt.x}
        y={clientAt.y}
        width={112}
        height={80}
        label="Your machine"
        highlight={beat === 0 ? 1 : 0}
      />

      <Arrow
        from={{ x: clientAt.x + 62, y: clientAt.y }}
        to={{ x: resolverAt.x - 82, y: resolverAt.y }}
        progress={progress(frame, 6, 18, easeOutCubic)}
        color={palette.client}
        label="shop.example.com?"
        width={2.2}
      />

      <Cache
        x={resolverAt.x}
        y={resolverAt.y}
        width={156}
        height={88}
        label="Resolver"
        sublabel="recursive, and caching"
        highlight={beat === 0 ? 1 : 0}
      />

      {AUTHORITIES.map((authority, i) => {
        const y = authY(i);
        const active = beat === i + 1;
        const asked = beat >= i + 1;
        // On screen from the first frame; the cue takes it to full.
        const emphasis = heldEmphasis(frame, (CHAIN_BEATS[i + 1] as number) * FPS, 0.42, 12);
        const colour = asked ? palette.route : palette.textMuted;

        return (
          <g key={authority.id}>
            <Arrow
              from={{ x: resolverAt.x + 82, y: resolverAt.y }}
              to={{ x: AUTH_X - AUTH_W / 2 - 10, y }}
              progress={1}
              color={colour}
              width={active ? 2.6 : 1.6}
              opacity={emphasis * (active ? 1 : 0.6)}
              labelOffset={i === 2 ? 22 : -20}
              {...(active ? { label: authority.ask } : {})}
            />
            <g opacity={emphasis}>
              <Server
                x={AUTH_X}
                y={y}
                width={AUTH_W}
                height={AUTH_H}
                label={authority.label}
                sublabel={authority.sublabel}
                color={palette.route}
                highlight={active ? 1 : 0}
              />
              <text
                x={AUTH_X + AUTH_W / 2 + 28}
                y={y - 6}
                fontSize={FONT.sublabel}
                fontWeight={600}
                fill={asked ? palette.text : palette.textMuted}
              >
                {authority.answer[0]}
              </text>
              <text
                x={AUTH_X + AUTH_W / 2 + 28}
                y={y + 14}
                fontSize={FONT.sublabel}
                fill={asked ? palette.accent : palette.textMuted}
                style={{ fontFamily: MONO_STACK }}
              >
                {authority.answer[1]}
              </text>
            </g>
          </g>
        );
      })}

      {/* The cost, counting the round trips as they happen. */}
      <g transform={`translate(${clientAt.x + 42} ${CONTENT.bottom - 54})`}>
        <text
          x={0}
          y={0}
          textAnchor="middle"
          fontSize={30}
          fontWeight={700}
          fill={beat === 3 ? palette.warn : palette.text}
          style={{ fontFamily: MONO_STACK }}
        >
          {`${beat + 1} round trip${beat === 0 ? '' : 's'}`}
        </text>
        <Caption
          x={0}
          y={26}
          lines={[
            beat === 3 ? 'and only now does the client have an address' : 'nothing cached yet',
          ]}
          size={FONT.small}
        />
      </g>

      {beat === 3 ? (
        <g opacity={fadeIn(frame, CHAIN_BEATS[3] * FPS + 8, 14)}>
          <rect
            x={clientAt.x - 96}
            y={clientAt.y + 70}
            width={192}
            height={38}
            rx={8}
            fill={withAlpha(palette.ok, 0.14)}
            stroke={palette.ok}
            strokeWidth={1.6}
          />
          <text
            x={clientAt.x}
            y={clientAt.y + 94}
            textAnchor="middle"
            fontSize={19}
            fontWeight={700}
            fill={palette.ok}
            style={{ fontFamily: MONO_STACK }}
          >
            {'203.0.113.42'}
          </text>
        </g>
      ) : null}
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2 */

/**
 * Each cache that holds the answer, and how long it is allowed to. `drain` is
 * the share of the drain window that cache needs to let go, so the three expire
 * at different moments and "the last one" is a thing you can point at.
 */
const LAYERS = [
  { id: 'resolver', label: 'Resolver', ttl: 60, drain: 0.5 },
  { id: 'os', label: 'Operating system', ttl: 60, drain: 0.74 },
  { id: 'browser', label: 'Browser', ttl: 60, drain: 1.0 },
] as const;

const TTL_BEATS = [0, 6.0, 12.0, 18.5] as const;
const OLD_ADDRESS = '203.0.113.42';
const NEW_ADDRESS = '198.51.100.77';

const CACHE_X = (i: number) => 690 + i * 212;
const CACHE_Y = 186;
const CACHE_W = 176;
/** Timeline axis: the edit at the left end, the last expiry at the right. */
const AXIS = { left: 150, right: 1150, y: 470 } as const;

/**
 * Scene 2 — the record is edited, and three caches go on serving the old one.
 *
 * Both halves of the frame are drawn from frame 0: the zone file on the left,
 * the chain of caches across the top, and the timeline underneath with its
 * ticks already placed. The edit changes one line and three colours; the clock
 * then walks the marker along an axis that was there all along.
 */
function TtlScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const beat = beatAt(frame, TTL_BEATS);
  const edited = beat >= 2;

  // The caches start draining when the record is edited, not when the scene is.
  const drainT = progress(frame, (TTL_BEATS[2] as number) * FPS, 200, easeOutCubic);
  const remainingOf = (drain: number) => clamp01(1 - drainT / drain);
  const axisAt = (fraction: number) => AXIS.left + (AXIS.right - AXIS.left) * fraction;

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={WIDTH / 2} y={CONTENT.top + 6} size={FONT.heading} color={palette.text}>
        {'Everyone who touched the answer kept it'}
      </Label>

      {/* The zone file, which is the only thing you actually edited. */}
      <g>
        <rect
          x={CONTENT.left}
          y={CACHE_Y - 86}
          width={436}
          height={168}
          rx={12}
          fill={palette.surface}
          stroke={edited ? palette.ok : palette.border}
          strokeWidth={edited ? 2 : 1.4}
        />
        <Label
          x={CONTENT.left + 26}
          y={CACHE_Y - 56}
          size={FONT.small}
          color={palette.textMuted}
          anchor="start"
        >
          {'The zone file on the authoritative server'}
        </Label>
        <text
          x={CONTENT.left + 26}
          y={CACHE_Y - 14}
          fontSize={25}
          fontWeight={700}
          fill={edited ? palette.ok : palette.text}
          style={{ fontFamily: MONO_STACK }}
        >
          {`shop  60  A  ${edited ? NEW_ADDRESS : OLD_ADDRESS}`}
        </text>
        <Caption
          x={CONTENT.left + 26}
          y={CACHE_Y + 18}
          anchor="start"
          lines={
            edited
              ? ['edited at 02:00 — one line, changed', 'the instant you pressed save']
              : ['one line, and three copies of it', 'that you do not control']
          }
          size={FONT.small}
        />
      </g>

      <Arrow
        from={{ x: CONTENT.left + 446, y: CACHE_Y }}
        to={{ x: CACHE_X(0) - CACHE_W / 2 - 12, y: CACHE_Y }}
        progress={1}
        color={palette.border}
        width={2}
      />

      {LAYERS.map((layer, i) => {
        const x = CACHE_X(i);
        const emphasis = heldEmphasis(frame, (TTL_BEATS[1] as number) * FPS + i * 9, 0.52, 12);
        const remaining = remainingOf(layer.drain);
        const stale = edited && remaining > 0.01;
        const next = LAYERS[i + 1];

        return (
          <g key={layer.id} opacity={emphasis}>
            {next ? (
              <Arrow
                from={{ x: x + CACHE_W / 2 + 6, y: CACHE_Y }}
                to={{ x: CACHE_X(i + 1) - CACHE_W / 2 - 6, y: CACHE_Y }}
                progress={1}
                color={palette.border}
                width={2}
                head={false}
              />
            ) : null}
            <Cache
              x={x}
              y={CACHE_Y}
              width={CACHE_W}
              height={78}
              label={layer.label}
              highlight={beat === 1 ? 1 : 0}
              {...(stale ? { status: 'danger' as const } : {})}
            />
            <text
              x={x}
              y={CACHE_Y + 90}
              textAnchor="middle"
              fontSize={20}
              fontWeight={700}
              fill={stale ? palette.danger : edited ? palette.ok : palette.text}
              style={{ fontFamily: MONO_STACK }}
            >
              {stale ? OLD_ADDRESS : edited ? NEW_ADDRESS : OLD_ADDRESS}
            </text>
            <rect
              x={x - CACHE_W / 2}
              y={CACHE_Y + 102}
              width={CACHE_W}
              height={12}
              rx={6}
              fill={palette.surfaceAlt}
              stroke={palette.border}
              strokeWidth={1}
            />
            <rect
              x={x - CACHE_W / 2}
              y={CACHE_Y + 102}
              width={Math.max(0, CACHE_W * remaining)}
              height={12}
              rx={6}
              fill={stale ? palette.danger : palette.accent}
              opacity={0.9}
            />
          </g>
        );
      })}

      {/* How long the change actually takes, as an axis rather than a claim. */}
      <g>
        <Label
          x={AXIS.left}
          y={AXIS.y - 54}
          size={FONT.caption}
          color={palette.textMuted}
          anchor="start"
        >
          {'How long the change takes'}
        </Label>
        <line
          x1={AXIS.left}
          y1={AXIS.y}
          x2={AXIS.right}
          y2={AXIS.y}
          stroke={palette.border}
          strokeWidth={2}
        />
        <line
          x1={AXIS.left}
          y1={AXIS.y - 16}
          x2={AXIS.left}
          y2={AXIS.y + 16}
          stroke={edited ? palette.ok : palette.textMuted}
          strokeWidth={3}
        />
        <text
          x={AXIS.left}
          y={AXIS.y - 24}
          textAnchor="middle"
          fontSize={FONT.sublabel}
          fontWeight={600}
          fill={edited ? palette.ok : palette.textMuted}
        >
          {'you press save'}
        </text>

        {LAYERS.map((layer, i) => {
          const at = axisAt(layer.drain);
          const gone = edited && remainingOf(layer.drain) <= 0.01;
          return (
            <g key={`tick-${layer.id}`}>
              <line
                x1={at}
                y1={AXIS.y - 11}
                x2={at}
                y2={AXIS.y + 11}
                stroke={gone ? palette.ok : palette.textMuted}
                strokeWidth={2}
              />
              <text
                x={at}
                y={AXIS.y + (i === 1 ? 54 : 32)}
                textAnchor="middle"
                fontSize={FONT.sublabel}
                fill={gone ? palette.ok : palette.textMuted}
              >
                {`${layer.label} lets go`}
              </text>
            </g>
          );
        })}

        {edited ? (
          <g>
            <line
              x1={axisAt(drainT)}
              y1={AXIS.y - 22}
              x2={axisAt(drainT)}
              y2={AXIS.y + 22}
              stroke={palette.warn}
              strokeWidth={3}
            />
            <text
              x={axisAt(drainT)}
              y={AXIS.y - 30}
              textAnchor="middle"
              fontSize={FONT.sublabel}
              fontWeight={700}
              fill={palette.warn}
            >
              {'now'}
            </text>
          </g>
        ) : null}
      </g>

      <g opacity={heldEmphasis(frame, (TTL_BEATS[3] as number) * FPS, 0.3, 14)}>
        <Caption
          x={WIDTH / 2}
          y={CONTENT.bottom - 26}
          lines={['Lower the TTL one old TTL before the change, not an hour before']}
          size={FONT.caption}
          color={palette.warn}
        />
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3 */

const REGIONS = [
  { id: 'eu', client: 'Lisbon', site: 'eu-west', address: '203.0.113.42' },
  { id: 'us', client: 'Chicago', site: 'us-east', address: '198.51.100.9' },
  { id: 'ap', client: 'Singapore', site: 'ap-south', address: '192.0.2.70' },
] as const;

const STEER_BEATS = [0, 6.0, 12.5, 19.0] as const;
const SITE_X = 980;
const SITE_W = 168;
const SITE_H = 72;
const regionY = (i: number) => stackTop(3, SITE_H, 76) + SITE_H / 2 + i * (SITE_H + 76);

/**
 * Scene 3 — one name, three answers, and the two things that spoil it.
 *
 * The full routing picture is drawn at frame 0. The beats change where one
 * arrow lands, which is a thing to watch rather than a scene to assemble.
 */
function SteeringScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const beat = beatAt(frame, STEER_BEATS);

  const policyAt: Point = { x: 560, y: CONTENT.centreY };
  const failed = beat >= 1 ? 2 : -1; // ap-south goes down on the second beat
  const misrouted = beat >= 3 ? 0 : -1; // Lisbon's resolver is on another continent

  const colourFor = (i: number) => [palette.edge, palette.client, palette.queue][i] as string;

  // Where each client's answer actually points, once failover and the
  // resolver-location problem have had their say.
  const targetOf = (i: number) => (i === failed || i === misrouted ? 1 : i);

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={WIDTH / 2} y={CONTENT.top + 6} size={FONT.heading} color={palette.text}>
        {'One name, three answers'}
      </Label>

      {REGIONS.map((region, i) => {
        const y = regionY(i);
        const target = targetOf(i);
        const swung = target !== i;
        const colour = colourFor(i);

        return (
          <g key={region.id}>
            <Client
              x={172}
              y={y}
              width={110}
              height={76}
              label={region.client}
              highlight={beat === 0 ? 1 : 0}
              color={colour}
            />
            <Arrow
              from={{ x: 232, y }}
              to={{ x: policyAt.x - 92, y: policyAt.y + (y - policyAt.y) * 0.18 }}
              progress={progress(frame, 4 + i * 3, 16, easeOutCubic)}
              color={colour}
              width={2}
              opacity={0.9}
            />
            {/* The answer leaves the policy at this client's own height and
                lands slightly off-centre, so two clients sent to one site are
                two arrows rather than one drawn twice. */}
            <Arrow
              from={{ x: policyAt.x + 92, y: policyAt.y + (y - policyAt.y) * 0.18 }}
              to={{
                x: SITE_X - SITE_W / 2 - 12,
                y: regionY(target) + (swung ? (i < target ? -15 : 15) : 0),
              }}
              progress={progress(frame, 10 + i * 3, 16, easeOutCubic)}
              color={colour}
              width={swung ? 2.8 : 2}
              opacity={0.95}
              {...(swung ? { label: i === failed ? 'failed over' : 'wrong continent' } : {})}
              labelOffset={i < target ? -16 : 24}
            />
          </g>
        );
      })}

      <LoadBalancer
        x={policyAt.x}
        y={policyAt.y}
        width={184}
        height={104}
        label="DNS policy"
        sublabel="health checked, latency based"
        highlight={beat === 1 ? 1 : 0}
      />

      {REGIONS.map((region, i) => {
        const y = regionY(i);
        const down = i === failed;
        return (
          <g key={`site-${region.id}`}>
            <Server
              x={SITE_X}
              y={y}
              width={SITE_W}
              height={SITE_H}
              label={region.site}
              sublabel={region.address}
              color={down ? palette.danger : colourFor(i)}
              {...(down ? { status: 'danger' as const } : { status: 'ok' as const })}
              dimmed={down}
            />
            {down ? <Cross at={{ x: SITE_X, y }} size={18} color={palette.danger} /> : null}
          </g>
        );
      })}

      {/* The floor on reaction time, which no policy gets under. */}
      <g
        opacity={heldEmphasis(frame, STEER_BEATS[2] * FPS, 0.3, 14)}
        transform={`translate(${WIDTH / 2} ${CONTENT.bottom - 46})`}
      >
        <text
          x={0}
          y={0}
          textAnchor="middle"
          fontSize={26}
          fontWeight={700}
          fill={palette.warn}
          style={{ fontFamily: MONO_STACK }}
        >
          {'failover time >= TTL'}
        </text>
        <Caption
          x={0}
          y={26}
          lines={[
            beat >= 3
              ? 'and the resolver that asked may be nowhere near the user who asked it'
              : 'the policy changes instantly; the cached answers do not',
          ]}
          size={FONT.small}
        />
      </g>

      {beat >= 3 ? (
        <g opacity={fadeIn(frame, STEER_BEATS[3] * FPS, 12)}>
          <Caption
            x={172}
            y={regionY(0) + 76}
            lines={['asking a public resolver', 'on another continent']}
            size={FONT.small}
            color={palette.warn}
          />
        </g>
      ) : null}
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4 */

const DRAWN_BEATS = [0, 6.5] as const;

/** The left-hand block, which holds the same region of the frame on both beats
 *  and changes what it says. Four lines at FONT.caption from x = 110 reach
 *  about x = 600, so each line has a ceiling of roughly 60 characters. */
const UNDRAWN_NOTES = [
  {
    heading: 'In front of every box on the right',
    lines: [
      'a name, which somebody has to answer for',
      'a resolver, which keeps the answer for a while',
      'an authoritative server, which is the only source',
    ],
  },
  {
    heading: 'What actually helps, and it is cheap',
    lines: [
      'two DNS providers, both sets of NS records published',
      'the domain locked, and the renewal somewhere visible',
      'TTLs you already know, because now they set the pace',
    ],
  },
] as const;

/** Scene 4 — the healthy stack behind a name nobody can resolve. */
function UndrawnScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const beat = beatAt(frame, DRAWN_BEATS);
  const broken = beat >= 1;
  const note = UNDRAWN_NOTES[beat] as (typeof UNDRAWN_NOTES)[number];

  const y = 286;
  const dnsAt: Point = { x: 420, y };

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={WIDTH / 2} y={CONTENT.top + 4} size={FONT.heading} color={palette.text}>
        {broken ? 'Healthy, and unreachable' : 'The box the diagram leaves out'}
      </Label>

      <Region
        x={656}
        y={160}
        width={CONTENT.right - 656}
        height={262}
        label="what the diagram shows"
        color={palette.border}
        opacity={broken ? 0.45 : 1}
      />

      <Client x={142} y={y} width={110} height={78} label="Client" />

      <Arrow
        from={{ x: 202, y }}
        to={{ x: dnsAt.x - 94, y }}
        progress={broken ? 0.52 : 1}
        color={broken ? palette.danger : palette.client}
        width={2.4}
        label={broken ? 'no answer' : 'shop.example.com?'}
        labelOffset={-20}
      />
      {broken ? <Cross at={{ x: 290, y: y + 2 }} size={12} color={palette.danger} /> : null}

      <Server
        x={dnsAt.x}
        y={dnsAt.y}
        width={180}
        height={100}
        label="DNS"
        sublabel={broken ? 'cannot be reached' : 'answers for the name'}
        color={broken ? palette.danger : palette.route}
        {...(broken ? { status: 'danger' as const } : {})}
        highlight={broken ? 1 : 0}
      />

      <Arrow
        from={{ x: dnsAt.x + 94, y }}
        to={{ x: 690, y }}
        progress={broken ? 0 : 1}
        color={palette.border}
        width={2}
        head={false}
      />

      <g opacity={broken ? 0.32 : 1}>
        <LoadBalancer x={760} y={y} width={132} height={86} label="Balancer" status="ok" />
        <Server x={946} y={y - 62} width={134} height={58} label="app-1" status="ok" />
        <Server x={946} y={y + 62} width={134} height={58} label="app-2" status="ok" />
        <Database x={1124} y={y} width={118} height={94} label="Postgres" status="ok" />
        <Arrow
          from={{ x: 826, y }}
          to={{ x: 876, y: y - 62 }}
          color={palette.compute}
          width={1.8}
        />
        <Arrow
          from={{ x: 826, y }}
          to={{ x: 876, y: y + 62 }}
          color={palette.compute}
          width={1.8}
        />
        <Arrow
          from={{ x: 1013, y: y - 62 }}
          to={{ x: 1062, y: y - 18 }}
          color={palette.data}
          width={1.8}
        />
        <Arrow
          from={{ x: 1013, y: y + 62 }}
          to={{ x: 1062, y: y + 18 }}
          color={palette.data}
          width={1.8}
        />
      </g>

      {/* Holds the lower band on both beats, so the frame never empties out. */}
      <g transform={`translate(110 ${CONTENT.bottom - 118})`}>
        <rect
          x={-24}
          y={-34}
          width={3}
          height={118}
          rx={1.5}
          fill={broken ? palette.danger : palette.accent}
        />
        <Label
          x={0}
          y={-12}
          size={FONT.caption}
          weight={700}
          color={broken ? palette.danger : palette.text}
          anchor="start"
        >
          {note.heading}
        </Label>
        <Caption x={0} y={18} anchor="start" lines={[...note.lines]} size={FONT.caption} />
      </g>

      <Caption
        x={936}
        y={CONTENT.bottom - 76}
        lines={
          broken
            ? ['every one of these is passing', 'its own health check']
            : ['the part of the picture', 'everybody draws']
        }
        size={FONT.caption}
        color={broken ? palette.danger : palette.textMuted}
      />
    </Stage>
  );
}

/* ---------------------------------------------------------------- scene 5 */

function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const { opacity, dy } = riseIn(frame, 2, 20, 18);

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <g opacity={opacity} transform={`translate(0 ${dy})`}>
        <Label x={WIDTH / 2} y={246} size={FONT.heading} color={palette.accent}>
          {'The question to ask'}
        </Label>
        <Caption
          x={WIDTH / 2}
          y={308}
          lines={[
            'Who answers when somebody asks for this name,',
            'and what happens when they cannot?',
          ]}
          size={38}
          color={palette.text}
          lineHeight={1.4}
        />
        <rect
          x={WIDTH / 2 - 38}
          y={402}
          width={76}
          height={3}
          rx={2}
          fill={palette.accent}
          opacity={fadeIn(frame, 16, 14)}
        />
      </g>
    </Stage>
  );
}

export default function Dns() {
  return (
    <LessonVideo title={title} eyebrow="Networking and Delivery" cues={cues}>
      <Scene from={2.4} durationInSeconds={22.1} name="the-chain">
        <ChainScene />
      </Scene>

      <Scene from={24.5} durationInSeconds={24.5} name="time-to-live">
        <TtlScene />
      </Scene>

      <Scene from={49} durationInSeconds={25} name="steering">
        <SteeringScene />
      </Scene>

      <Scene from={74} durationInSeconds={13} name="the-undrawn-box">
        <UndrawnScene />
      </Scene>

      <Scene from={87} durationInSeconds={7.2} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
