import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  Client,
  FONT,
  Label,
  LoadBalancer,
  MONO_STACK,
  Server,
  Stage,
  heldEmphasis,
  usePalette,
  withAlpha,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CONTENT, FPS, HEIGHT, WIDTH } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Service Discovery and Service Mesh';
export const durationInFrames = narrationDuration(cues);
export { cues };

const beat = (frame: number, at: number, rest = 0.45, duration = 15) =>
  heldEmphasis(frame, at * FPS, rest, duration);

interface BandProps {
  cost: string;
  note: readonly string[];
  tone: string;
  top?: number;
}

/** The standing readout along the bottom of each scene. The cost string is
 *  monospaced and must stay under about 24 characters at this size. */
function ReadoutBand({ cost, note, tone, top = 486 }: BandProps) {
  const palette = usePalette();
  return (
    <g>
      <rect
        x={CONTENT.left}
        y={top}
        width={CONTENT.right - CONTENT.left}
        height={96}
        rx={10}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      <text
        x={CONTENT.left + 28}
        y={top + 58}
        fontSize={24}
        fontWeight={700}
        fill={tone}
        style={{ fontFamily: MONO_STACK }}
      >
        {cost}
      </text>
      <Caption
        x={CONTENT.right - 28}
        y={top + 38}
        lines={[...note]}
        size={18}
        anchor="end"
        color={palette.text}
        lineHeight={1.5}
      />
    </g>
  );
}

/* ----------------------------------------------------------------- scene 1 */

const PRICING = [
  { address: '10.0.3.17', state: 'old' },
  { address: '10.0.3.41', state: 'live' },
  { address: '10.0.3.52', state: 'live' },
] as const;

/** An address in a file, and the instance it used to name. */
function StaleAddressScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const REPLACED = 5.4;
  const FAILS = 10.8;

  const phase: 'config' | 'replaced' | 'fails' =
    seconds >= FAILS ? 'fails' : seconds >= REPLACED ? 'replaced' : 'config';

  const replacedLit = beat(frame, REPLACED, 0.4, 16);
  const instanceY = (i: number) => 164 + i * 108;

  const READOUT: Record<typeof phase, BandProps> = {
    config: {
      cost: 'right when written',
      note: [
        'Checkout calls pricing at an address in a configuration file.',
        'It was correct on the day somebody put it there.',
      ],
      tone: palette.ok,
    },
    replaced: {
      cost: '02:00, replaced',
      note: [
        'The autoscaler removed that instance and started two others.',
        'Nothing asked the configuration file about it.',
      ],
      tone: palette.warn,
    },
    fails: {
      cost: 'connection refused',
      note: [
        'No deploy, no code change, nothing wrong in the repository.',
        'An address written down anywhere is a stale address waiting to happen.',
      ],
      tone: palette.danger,
    },
  };

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 22} size={FONT.heading} color={palette.textMuted}>
        {'An address is a fact with an expiry date'}
      </Label>

      <Client x={176} y={178} width={172} height={74} label="checkout" />

      <rect
        x={72}
        y={272}
        width={300}
        height={118}
        rx={10}
        fill={palette.surface}
        stroke={phase === 'fails' ? palette.danger : palette.border}
        strokeWidth={1.6}
      />
      <Label x={90} y={298} size={14} color={palette.textMuted} anchor="start">
        {'config/production.yml'}
      </Label>
      <text
        x={90}
        y={334}
        fontSize={19}
        fontWeight={700}
        fill={phase === 'fails' ? palette.danger : palette.text}
        style={{ fontFamily: MONO_STACK }}
      >
        {'pricing_host:'}
      </text>
      <text
        x={90}
        y={364}
        fontSize={19}
        fontWeight={700}
        fill={phase === 'fails' ? palette.danger : palette.text}
        style={{ fontFamily: MONO_STACK }}
      >
        {'  10.0.3.17:8080'}
      </text>
      <Arrow
        from={{ x: 222, y: 272 }}
        to={{ x: 222, y: 220 }}
        color={palette.textMuted}
        width={1.6}
        opacity={0.8}
      />

      {PRICING.map((instance, i) => {
        const gone = instance.state === 'old' && phase !== 'config';
        const fresh = instance.state === 'live';
        const tone = gone ? palette.danger : palette.compute;
        return (
          <g
            key={instance.address}
            opacity={fresh && phase === 'config' ? 0.45 + 0.55 * replacedLit : 1}
          >
            <Server
              x={880}
              y={instanceY(i)}
              width={196}
              height={70}
              label={gone ? 'terminated 02:00' : 'pricing'}
              color={tone}
            />
            <text
              x={1010}
              y={instanceY(i) + 6}
              fontSize={18}
              fontWeight={700}
              fill={tone}
              style={{ fontFamily: MONO_STACK }}
            >
              {instance.address}
            </text>
            {gone ? (
              <path
                d={`M 800 ${instanceY(i) - 26} l 160 52 M 960 ${instanceY(i) - 26} l -160 52`}
                stroke={palette.danger}
                strokeWidth={3}
                strokeLinecap="round"
                opacity={replacedLit}
              />
            ) : null}
          </g>
        );
      })}

      {/* The call is drawn short of its target: it does not arrive, and the
          mark beside it says so. */}
      <Arrow
        from={{ x: 268, y: 178 }}
        to={{ x: 776, y: instanceY(0) }}
        progress={phase === 'fails' ? 0.72 : 1}
        color={phase === 'fails' ? palette.danger : palette.client}
        width={2.6}
      />
      <g opacity={phase === 'fails' ? beat(frame, FAILS, 0, 14) : 0}>
        <path
          d={`M 614 ${instanceY(0) - 18} l 34 36 M 648 ${instanceY(0) - 18} l -34 36`}
          stroke={palette.danger}
          strokeWidth={3.4}
          strokeLinecap="round"
        />
        <Label x={631} y={instanceY(0) + 44} size={17} weight={650} color={palette.danger}>
          {'no route to host'}
        </Label>
      </g>

      {/* The middle of the frame is the timeline: outlined from the first
          frame, filled in as the beats land. */}
      <rect
        x={420}
        y={252}
        width={332}
        height={176}
        rx={10}
        fill="none"
        stroke={palette.border}
        strokeWidth={1.4}
        strokeDasharray="5 5"
      />
      {[
        { at: '11 wks', text: 'address written', from: 0, tone: palette.textMuted },
        { at: '02:00', text: 'instance replaced', from: REPLACED, tone: palette.warn },
        { at: '02:00', text: 'config unchanged', from: REPLACED, tone: palette.warn },
        { at: '09:14', text: 'first failed call', from: FAILS, tone: palette.danger },
      ].map((row, i) => (
        <g
          key={row.text}
          opacity={row.from === 0 ? 1 : seconds >= row.from ? beat(frame, row.from, 0, 14) : 0}
        >
          <circle cx={444} cy={286 + i * 38} r={5} fill={row.tone} />
          <text
            x={462}
            y={292 + i * 38}
            fontSize={15}
            fill={row.tone}
            style={{ fontFamily: MONO_STACK }}
          >
            {row.at}
          </text>
          <Label x={548} y={286 + i * 38} size={16} color={palette.text} anchor="start">
            {row.text}
          </Label>
        </g>
      ))}

      <ReadoutBand {...READOUT[phase]} />
    </Stage>
  );
}

/* ----------------------------------------------------------------- scene 2 */

const CHIPS = [
  { address: '10.0.3.41', healthy: true },
  { address: '10.0.3.52', healthy: true },
  { address: '10.0.3.17', healthy: false },
  { address: '10.0.3.64', healthy: true },
];

/** A registry with health behind it, and the two places the lookup can live. */
function RegistryScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const HEALTH = 6;
  const SERVER_SIDE = 12;
  const CLIENT_SIDE = 18;

  const phase: 'registry' | 'health' | 'server' | 'client' =
    seconds >= CLIENT_SIDE
      ? 'client'
      : seconds >= SERVER_SIDE
        ? 'server'
        : seconds >= HEALTH
          ? 'health'
          : 'registry';

  const leftLit = phase === 'server' ? 1 : phase === 'client' ? 0.45 : 0.7;
  const rightLit = phase === 'client' ? 1 : phase === 'server' ? 0.45 : 0.7;

  const READOUT: Record<typeof phase, BandProps> = {
    registry: {
      cost: 'a lookup, not a file',
      note: [
        'Instances register when they start and deregister when they stop.',
        'The caller asks for a name and gets whoever is serving it.',
      ],
      tone: palette.route,
    },
    health: {
      cost: 'answered 12 s ago',
      note: [
        'Check too rarely and traffic goes to dead instances.',
        'Check too eagerly and one slow collection empties the rotation.',
      ],
      tone: palette.ok,
    },
    server: {
      cost: 'no library needed',
      note: [
        'One stable address in front, holding the instance list.',
        'The caller makes an ordinary request and knows nothing.',
      ],
      tone: palette.route,
    },
    client: {
      cost: 'a library per language',
      note: [
        'The caller holds the list and picks — so it can prefer its own zone,',
        'or route by user so a cache stays warm.',
      ],
      tone: palette.client,
    },
  };

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 22} size={FONT.heading} color={palette.textMuted}>
        {'The registry, and who reads it'}
      </Label>

      <rect
        x={CONTENT.left}
        y={104}
        width={CONTENT.right - CONTENT.left}
        height={100}
        rx={10}
        fill={withAlpha(palette.route, 0.07)}
        stroke={palette.route}
        strokeWidth={1.8}
      />
      <Label x={CONTENT.left + 24} y={154} size={21} weight={650} color={palette.route} anchor="start">
        {'registry: pricing'}
      </Label>
      {CHIPS.map((chip, i) => {
        const tone = chip.healthy ? palette.ok : palette.danger;
        const lit = chip.healthy ? 1 : phase === 'registry' ? 0.45 : 1;
        return (
          <g key={chip.address} opacity={lit}>
            <rect
              x={360 + i * 210}
              y={128}
              width={190}
              height={52}
              rx={8}
              fill={withAlpha(tone, 0.12)}
              stroke={tone}
              strokeWidth={1.5}
            />
            <text
              x={378 + i * 210}
              y={152}
              fontSize={17}
              fontWeight={700}
              fill={palette.text}
              style={{ fontFamily: MONO_STACK }}
            >
              {chip.address}
            </text>
            <text
              x={378 + i * 210}
              y={171}
              fontSize={14}
              fill={tone}
              style={{ fontFamily: MONO_STACK }}
            >
              {chip.healthy ? 'healthy 12 s ago' : 'failed 3 checks'}
            </text>
          </g>
        );
      })}

      <line x1={640} y1={226} x2={640} y2={452} stroke={palette.border} strokeWidth={1.4} />

      <g opacity={leftLit}>
        <Label x={352} y={248} size={21} weight={650} color={palette.route}>
          {'Server-side discovery'}
        </Label>
        <Client x={136} y={336} width={120} height={62} label="caller" />
        <LoadBalancer x={338} y={336} width={116} height={76} label="one address" />
        <Server x={548} y={300} width={128} height={62} />
        <Server x={548} y={392} width={128} height={62} />
        <Arrow from={{ x: 200, y: 336 }} to={{ x: 276, y: 336 }} color={palette.client} width={2.2} />
        <Arrow from={{ x: 398, y: 322 }} to={{ x: 480, y: 300 }} color={palette.route} width={2} />
        <Arrow from={{ x: 398, y: 350 }} to={{ x: 480, y: 392 }} color={palette.route} width={2} />
        {/* Routed left of the heading: a straight line up from the balancer
            would cross 'Server-side discovery'. */}
        <Arrow
          from={{ x: 338, y: 300 }}
          to={{ x: 196, y: 212 }}
          via={[{ x: 196, y: 300 }]}
          color={palette.route}
          width={1.6}
          opacity={0.8}
        />
        <Caption x={352} y={438} lines={['the balancer holds the list']} size={16} color={palette.text} />
      </g>

      <g opacity={rightLit}>
        <Label x={928} y={248} size={21} weight={650} color={palette.client}>
          {'Client-side discovery'}
        </Label>
        <Client x={744} y={336} width={120} height={62} label="caller" />
        <Server x={1086} y={300} width={128} height={62} />
        <Server x={1086} y={392} width={128} height={62} />
        <Arrow
          from={{ x: 744, y: 300 }}
          to={{ x: 678, y: 212 }}
          via={[{ x: 678, y: 300 }]}
          color={palette.client}
          width={1.8}
        />
        <Arrow from={{ x: 808, y: 322 }} to={{ x: 1018, y: 300 }} color={palette.client} width={2.4} />
        <Arrow
          from={{ x: 808, y: 350 }}
          to={{ x: 1018, y: 392 }}
          color={palette.client}
          width={1.6}
          opacity={0.4}
        />
        <Caption x={928} y={438} lines={['the caller holds the list, and chooses']} size={16} color={palette.text} />
      </g>

      <ReadoutBand {...READOUT[phase]} top={468} />
    </Stage>
  );
}

/* ----------------------------------------------------------------- scene 3 */

const SERVICES = [
  { name: 'checkout', language: 'Go', library: 'v4.2', stale: false },
  { name: 'pricing', language: 'Java', library: 'v3.9', stale: false },
  { name: 'inventory', language: 'Python', library: 'v4.0', stale: false },
  { name: 'alerts', language: 'Node', library: 'v2.1', stale: true },
];

const CONCERNS = ['timeout', 'retry', 'mutual TLS', 'tracing'];
const CARD_W = 264;
const CARD_GAP = 32;
const cardX = (i: number) => CONTENT.left + i * (CARD_W + CARD_GAP);

/** The same four concerns, four times, at four versions. */
function LibraryDriftScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const DRIFT = 6;
  const OUTAGE = 12.5;

  const phase: 'same' | 'drift' | 'outage' =
    seconds >= OUTAGE ? 'outage' : seconds >= DRIFT ? 'drift' : 'same';

  const READOUT: Record<typeof phase, BandProps> = {
    same: {
      cost: 'four of everything',
      note: [
        'Discovery is one line of the call. A timeout, a retry policy,',
        'mutual TLS and a trace header are the rest of it.',
      ],
      tone: palette.textMuted,
    },
    drift: {
      cost: 'four versions',
      note: [
        'One library per language, each at its own version,',
        'each with its own defaults for all four.',
      ],
      tone: palette.warn,
    },
    outage: {
      cost: '5 retries, no jitter',
      note: [
        'The outage comes from the service nobody updated.',
        'The policy was never one policy; it was four copies of one.',
      ],
      tone: palette.danger,
    },
  };

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 22} size={FONT.heading} color={palette.textMuted}>
        {'The part discovery does not solve'}
      </Label>

      {SERVICES.map((service, i) => {
        const hot = service.stale && phase === 'outage';
        const tone = hot ? palette.danger : palette.compute;
        const cx = cardX(i) + CARD_W / 2;
        return (
          <g key={service.name} opacity={phase === 'same' || !service.stale ? 1 : 1}>
            <rect
              x={cardX(i)}
              y={116}
              width={CARD_W}
              height={330}
              rx={12}
              fill={withAlpha(tone, 0.06)}
              stroke={tone}
              strokeWidth={1.6}
            />
            {/* The language goes in the primitive's sublabel slot, not a
                hand-placed Label: the node's own label baseline is
                height / 2 + 24 below centre (227 here), and a second 15px
                string at y=232 ran straight through it. The slot draws at
                244 at FONT.sublabel, which is the spacing every other
                composition uses. The pill below moved from 248 to 256 to
                clear the descenders of the new line. */}
            <Server
              x={cx}
              y={172}
              width={176}
              height={62}
              label={service.name}
              sublabel={service.language}
              color={tone}
            />

            <rect
              x={cardX(i) + 26}
              y={256}
              width={CARD_W - 52}
              height={38}
              rx={7}
              fill={withAlpha(phase === 'same' ? palette.textMuted : tone, 0.16)}
              stroke={phase === 'same' ? palette.border : tone}
              strokeWidth={1.4}
            />
            <text
              x={cx}
              y={281}
              textAnchor="middle"
              fontSize={17}
              fontWeight={700}
              fill={phase === 'same' ? palette.text : tone}
              style={{ fontFamily: MONO_STACK }}
            >
              {phase === 'same' ? 'shared concerns' : `rpc-kit ${service.library}`}
            </text>

            {CONCERNS.map((concern, c) => (
              <g key={concern}>
                <circle
                  cx={cardX(i) + 44}
                  cy={316 + c * 32}
                  r={5}
                  fill={hot && c === 1 ? palette.danger : palette.textMuted}
                />
                <Label
                  x={cardX(i) + 60}
                  y={316 + c * 32}
                  size={16}
                  color={hot && c === 1 ? palette.danger : palette.text}
                  anchor="start"
                >
                  {concern}
                </Label>
              </g>
            ))}

            {hot ? (
              <Label x={cx + 48} y={348} size={15} weight={650} color={palette.danger} anchor="start">
                {'x5, no jitter'}
              </Label>
            ) : null}
          </g>
        );
      })}

      <ReadoutBand {...READOUT[phase]} top={462} />
    </Stage>
  );
}

/* ----------------------------------------------------------------- scene 4 */

const PAIRS = ['checkout', 'pricing', 'inventory', 'alerts'];
const pairX = (i: number) => 190 + i * 286;

/** A proxy beside every instance, and the thing that configures them all. */
function SidecarScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const PLANES = 6.5;
  const POLICY = 13;
  const COST = 19;

  const phase: 'proxies' | 'planes' | 'policy' | 'cost' =
    seconds >= COST ? 'cost' : seconds >= POLICY ? 'policy' : seconds >= PLANES ? 'planes' : 'proxies';

  const controlLit = phase === 'proxies' ? 0.5 : 1;

  const READOUT: Record<typeof phase, BandProps> = {
    proxies: {
      cost: 'a proxy each',
      note: [
        'All of an instance\u2019s traffic in and out goes through it.',
        'The application makes a plain request and knows nothing.',
      ],
      tone: palette.route,
    },
    planes: {
      cost: 'data plane, control plane',
      note: [
        'The proxies are the data plane; what configures them is the control plane.',
        'It watches the registry and pushes routing and policy to every proxy.',
      ],
      tone: palette.route,
    },
    policy: {
      cost: 'one policy, four languages',
      note: [
        'Stated once and applied identically everywhere —',
        'and changed without redeploying a single service.',
      ],
      tone: palette.ok,
    },
    cost: {
      cost: '+2 hops per call',
      note: [
        'One to three milliseconds added per call, more under load,',
        'plus a failure mode outside anyone\u2019s code and a system to operate.',
      ],
      tone: palette.danger,
    },
  };

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 22} size={FONT.heading} color={palette.textMuted}>
        {'A proxy beside every instance'}
      </Label>

      <g opacity={controlLit}>
        <rect
          x={CONTENT.centreX - 240}
          y={108}
          width={480}
          height={74}
          rx={10}
          fill={withAlpha(palette.route, 0.1)}
          stroke={palette.route}
          strokeWidth={2}
        />
        <Label x={CONTENT.centreX} y={136} size={21} weight={650} color={palette.route}>
          {'control plane'}
        </Label>
        <Label x={CONTENT.centreX} y={164} size={16} color={palette.text}>
          {phase === 'policy' ? 'retry: 2, jittered, idempotent only' : 'routing and policy for every proxy'}
        </Label>
      </g>

      {PAIRS.map((name, i) => (
        <g key={name}>
          <Arrow
            from={{ x: CONTENT.centreX - 180 + i * 120, y: 186 }}
            to={{ x: pairX(i) + 93, y: 292 }}
            color={palette.route}
            width={1.5}
            opacity={phase === 'proxies' ? 0.3 : 0.9}
          />
          <Server x={pairX(i) - 20} y={330} width={148} height={64} label={name} />
          <rect
            x={pairX(i) + 62}
            y={298}
            width={62}
            height={64}
            rx={8}
            fill={withAlpha(palette.route, 0.16)}
            stroke={palette.route}
            strokeWidth={1.8}
          />
          <Label x={pairX(i) + 93} y={330} size={15} weight={650} color={palette.route}>
            {'proxy'}
          </Label>
        </g>
      ))}

      <rect
        x={88}
        y={272}
        width={1096}
        height={120}
        rx={12}
        fill="none"
        stroke={palette.route}
        strokeWidth={1.4}
        opacity={phase === 'proxies' ? 0.25 : 0.8}
      />
      {/* Bottom-right of the band: the top-right corner is where the last
          control-plane arrow lands. */}
      <Label
        x={1170}
        y={382}
        size={15}
        weight={650}
        color={palette.route}
        anchor="end"
        opacity={phase === 'proxies' ? 0.25 : 1}
      >
        {'data plane'}
      </Label>

      {/* One call, spelled out hop by hop, so the two the mesh adds are
          visible rather than asserted. Held at low emphasis before its beat. */}
      {([
        { name: 'checkout', added: false },
        { name: 'its proxy', added: true },
        { name: 'network', added: false },
        { name: 'pricing proxy', added: true },
        { name: 'pricing', added: false },
      ] as const).map((hop, i) => {
        const lit = phase === 'cost' ? 1 : 0.42;
        const tone = hop.added ? palette.danger : palette.textMuted;
        return (
          <g key={hop.name} opacity={lit}>
            <rect
              x={205 + i * 180}
              y={404}
              width={150}
              height={hop.added ? 50 : 38}
              rx={8}
              fill={withAlpha(tone, 0.12)}
              stroke={tone}
              strokeWidth={1.4}
            />
            <Label x={280 + i * 180} y={hop.added ? 422 : 424} size={15} color={palette.text}>
              {hop.name}
            </Label>
            {hop.added ? (
              <Label x={280 + i * 180} y={442} size={14} weight={650} color={palette.danger}>
                {'+ under 1 ms'}
              </Label>
            ) : null}
            {i < 4 ? (
              <Arrow
                from={{ x: 355 + i * 180, y: 423 }}
                to={{ x: 385 + i * 180, y: 423 }}
                color={palette.textMuted}
                width={1.6}
              />
            ) : null}
          </g>
        );
      })}

      <ReadoutBand {...READOUT[phase]} top={476} />
    </Stage>
  );
}

/* ----------------------------------------------------------------- scene 5 */

const ROWS = [
  { name: 'Finding a healthy instance', library: true, mesh: true },
  { name: 'Timeouts and retries', library: true, mesh: true },
  { name: 'The same policy in every language', library: false, mesh: true },
  { name: 'Encryption on by default', library: false, mesh: true },
  { name: 'Changing a timeout without a deploy', library: false, mesh: true },
];

function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const QUESTION = 6;
  const question = beat(frame, QUESTION, 0, 18);
  const tableLit = seconds >= QUESTION ? 0.5 : 1;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 22} size={FONT.heading} color={palette.textMuted}>
        {'What the mesh adds that you did not have'}
      </Label>

      <g opacity={tableLit}>
        <Label x={772} y={124} size={17} weight={650} color={palette.textMuted}>
          {'library and balancer'}
        </Label>
        <Label x={1024} y={124} size={17} weight={650} color={palette.route}>
          {'mesh'}
        </Label>
        {ROWS.map((row, i) => {
          const y = 158 + i * 44;
          return (
            <g key={row.name}>
              <line
                x1={CONTENT.left}
                y1={y + 14}
                x2={1100}
                y2={y + 14}
                stroke={palette.grid}
                strokeWidth={1}
              />
              <Label x={CONTENT.left} y={y} size={18} color={palette.text} anchor="start">
                {row.name}
              </Label>
              <Label x={772} y={y} size={19} weight={700} color={row.library ? palette.ok : palette.textMuted}>
                {row.library ? 'yes' : 'no'}
              </Label>
              <Label x={1024} y={y} size={19} weight={700} color={palette.ok}>
                {'yes'}
              </Label>
            </g>
          );
        })}
        <Caption
          x={CONTENT.centreX}
          y={392}
          lines={['Under ten services in one language, the left column is most of the value.']}
          size={18}
          color={palette.text}
        />
      </g>

      <g opacity={0.3 + 0.7 * question}>
        <Label x={CONTENT.centreX} y={456} size={FONT.heading} color={palette.accent}>
          {'The question to ask'}
        </Label>
        <Caption
          x={CONTENT.centreX}
          y={512}
          lines={['Which of these does a library and', 'a balancer not already give us?']}
          size={32}
          color={palette.text}
          lineHeight={1.4}
        />
      </g>
    </Stage>
  );
}

export default function ServiceMesh() {
  return (
    <LessonVideo title={title} eyebrow="Scaling Compute" cues={cues}>
      <Scene from={2.4} durationInSeconds={17.1} name="stale-address">
        <StaleAddressScene />
      </Scene>

      <Scene from={19.5} durationInSeconds={24.5} name="registry">
        <RegistryScene />
      </Scene>

      <Scene from={44} durationInSeconds={18.5} name="library-drift">
        <LibraryDriftScene />
      </Scene>

      <Scene from={62.5} durationInSeconds={25} name="sidecar">
        <SidecarScene />
      </Scene>

      <Scene from={87.5} durationInSeconds={12.7} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
