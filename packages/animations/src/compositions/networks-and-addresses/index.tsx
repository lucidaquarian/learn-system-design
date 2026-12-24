import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  Client,
  FONT,
  Label,
  LoadBalancer,
  MONO_STACK,
  Region,
  Server,
  Stage,
  fadeIn,
  heldEmphasis,
  interpolate,
  pulse,
  riseIn,
  stagger,
  usePalette,
  withAlpha,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { FPS, HEIGHT, WIDTH } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'How Machines Find Each Other';
export const durationInFrames = narrationDuration(cues);
export { cues };

const sec = (seconds: number) => Math.round(seconds * FPS);

/** Scene 1 — reachable from inside, refused from outside. */
function PuzzleScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const refused = fadeIn(frame, sec(2.6), 14);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <g>
        <Label x={WIDTH / 2} y={78} size={FONT.heading} color={palette.textMuted}>
          {'Works here. Not from there.'}
        </Label>
      </g>

      <Client
        x={210}
        y={340}
        width={128}
        height={96}
        label="your laptop"
        opacity={fadeIn(frame, 4, 12)}
      />

      <Region
        x={620}
        y={176}
        width={470}
        height={340}
        label="the server machine"
        color={palette.border}
        solid
        opacity={fadeIn(frame, 8, 14)}
      />
      {/* Caption above the node, so the loopback curve below it stays clear. */}
      <g opacity={fadeIn(frame, 12, 12)}>
        <Label x={856} y={238} size={FONT.label} weight={600} color={palette.compute}>
          {'your service'}
        </Label>
        <Label x={856} y={262} size={FONT.sublabel} color={palette.textMuted}>
          {':8080'}
        </Label>
        <Server x={856} y={344} width={184} height={108} />
      </g>

      {/* Talking to itself, successfully. */}
      <Arrow
        from={{ x: 798, y: 400 }}
        to={{ x: 914, y: 400 }}
        via={[
          { x: 772, y: 452 },
          { x: 940, y: 452 },
        ]}
        progress={interpolate(frame, [sec(0.8), sec(1.8)], [0, 1])}
        color={palette.ok}
        width={2.2}
      />
      <Label
        x={856}
        y={492}
        size={19}
        color={palette.ok}
        weight={700}
        opacity={fadeIn(frame, sec(1.4), 12)}
      >
        {'curl localhost:8080 -> 200 OK'}
      </Label>

      {/* And refusing everybody else. */}
      <Arrow
        from={{ x: 280, y: 340 }}
        to={{ x: 598, y: 340 }}
        progress={interpolate(frame, [sec(2.2), sec(3.0)], [0, 0.56])}
        color={palette.danger}
        width={2.4}
        dashed
      />
      <g opacity={refused}>
        <line
          x1={444}
          y1={326}
          x2={470}
          y2={354}
          stroke={palette.danger}
          strokeWidth={3.4}
          strokeLinecap="round"
        />
        <line
          x1={470}
          y1={326}
          x2={444}
          y2={354}
          stroke={palette.danger}
          strokeWidth={3.4}
          strokeLinecap="round"
        />
        <Label x={457} y={292} size={20} color={palette.danger} weight={700}>
          {'connection refused'}
        </Label>
      </g>

      <g opacity={fadeIn(frame, sec(5.0), 16)}>
        <Caption
          x={WIDTH / 2}
          y={566}
          lines={['Three causes. Every one of them is an address or a port.']}
          size={21}
          color={palette.accent}
        />
      </g>
    </Stage>
  );
}

/** Scene 2 — two numbers to arrive, and four to name a connection. */
const CONNECTIONS = [
  { src: '192.168.1.20:', port: '54122' },
  { src: '192.168.1.20:', port: '54123' },
  { src: '192.168.1.20:', port: '54124' },
];

function AddressScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  /*
   * The connection table is on screen from the first frame, held back rather
   * than withheld. Gated on its own cue it arrived nine seconds into a
   * seventeen-second scene, so for more than half the scene the lower half of
   * the frame was empty — the longest thin stretch in the course.
   */
  const tuple = heldEmphasis(frame, sec(9.0), 0.4, 16);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <g>
        <Label x={WIDTH / 2} y={74} size={FONT.heading} color={palette.textMuted}>
          {'Two numbers to arrive'}
        </Label>
      </g>

      <g opacity={fadeIn(frame, 8, 14)}>
        <text
          x={WIDTH / 2}
          y={190}
          textAnchor="middle"
          fontSize={52}
          fontWeight={700}
          style={{ fontFamily: MONO_STACK }}
        >
          <tspan fill={palette.client}>{'203.0.113.15'}</tspan>
          <tspan fill={palette.textMuted}>{' : '}</tspan>
          <tspan fill={palette.compute}>{'8080'}</tspan>
        </text>
      </g>

      <g opacity={fadeIn(frame, sec(1.2), 14)}>
        <rect x={344} y={210} width={376} height={3} rx={2} fill={palette.client} />
        <Label x={532} y={240} size={19} color={palette.client} weight={600}>
          {'which machine'}
        </Label>
      </g>
      <g opacity={fadeIn(frame, sec(3.4), 14)}>
        <rect x={806} y={210} width={130} height={3} rx={2} fill={palette.compute} />
        <Label x={871} y={240} size={19} color={palette.compute} weight={600}>
          {'which program'}
        </Label>
      </g>

      <g opacity={tuple}>
        <Label x={330} y={314} size={FONT.sublabel} anchor="start" color={palette.textMuted}>
          {'Source'}
        </Label>
        <Label x={760} y={314} size={FONT.sublabel} anchor="start" color={palette.textMuted}>
          {'Destination'}
        </Label>
        {CONNECTIONS.map((row, i) => {
          const y = 368 + i * 52;
          return (
            <g key={row.port} opacity={heldEmphasis(frame, sec(9.6) + stagger(i, 12), 0.55, 12)}>
              <text x={330} y={y} fontSize={24} style={{ fontFamily: MONO_STACK }}>
                <tspan fill={palette.textMuted}>{row.src}</tspan>
                <tspan fill={palette.accent} fontWeight={700}>
                  {row.port}
                </tspan>
              </text>
              <text
                x={686}
                y={y}
                fontSize={24}
                fill={palette.textMuted}
                style={{ fontFamily: MONO_STACK }}
              >
                {'->'}
              </text>
              <text
                x={760}
                y={y}
                fontSize={24}
                fill={palette.textMuted}
                style={{ fontFamily: MONO_STACK }}
              >
                {'203.0.113.15:443'}
              </text>
            </g>
          );
        })}
        <Caption
          x={WIDTH / 2}
          y={556}
          lines={['Three connections. One destination. Never confused.']}
          size={21}
          color={palette.accent}
          opacity={fadeIn(frame, sec(11.6), 14)}
        />
      </g>
    </Stage>
  );
}

/** Scene 3 — four layers, and what each one actually promises. */
const STACK = [
  {
    name: 'application',
    promise: 'what the bytes mean',
    proto: 'HTTP',
    at: 22.0,
    tone: 'edge' as const,
  },
  {
    name: 'transport',
    promise: 'numbered, acknowledged, resent - and ports',
    proto: 'TCP / UDP',
    at: 15.5,
    tone: 'compute' as const,
  },
  {
    name: 'network',
    promise: 'best effort: may lose, duplicate, reorder',
    proto: 'IP',
    at: 10.0,
    tone: 'route' as const,
  },
  {
    name: 'link',
    promise: 'next device on this wire',
    proto: 'Ethernet, Wi-Fi',
    at: 5.0,
    tone: 'queue' as const,
  },
];

function LayersScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <g>
        <Label x={WIDTH / 2} y={78} size={FONT.heading} color={palette.textMuted}>
          {'Each layer solves one problem, and trusts nothing beneath it'}
        </Label>
      </g>

      {STACK.map((layer, i) => {
        const y = 154 + i * 96;
        /*
         * The whole stack is on screen from the first frame. Risen in one
         * layer at a time, this scene opened on a heading over an otherwise
         * empty frame — the exact defect CLAUDE.md names — and a stack is the
         * clearest case for drawing the complete set: the point is that the
         * layers sit on each other, which you cannot see one at a time.
         */
        const opacity = heldEmphasis(frame, sec(layer.at), 0.4, 18);
        const tone = palette[layer.tone];
        return (
          <g key={layer.name} opacity={opacity}>
            <rect
              x={170}
              y={y}
              width={940}
              height={84}
              rx={12}
              fill={withAlpha(tone, 0.12)}
              stroke={tone}
              strokeWidth={1.8}
            />
            <Label x={202} y={y + 44} size={23} anchor="start" weight={700} color={tone}>
              {layer.name}
            </Label>
            <Label x={452} y={y + 44} size={19} anchor="start" color={palette.text}>
              {layer.promise}
            </Label>
            <text
              x={1082}
              y={y + 50}
              textAnchor="end"
              fontSize={17}
              fill={palette.textMuted}
              style={{ fontFamily: MONO_STACK }}
            >
              {layer.proto}
            </text>
          </g>
        );
      })}

      <g opacity={fadeIn(frame, sec(23.5), 16)}>
        <Caption
          x={WIDTH / 2}
          y={566}
          lines={['Failures announce themselves at the layer where they happen.']}
          size={21}
          color={palette.accent}
        />
      </g>
    </Stage>
  );
}

/** Scene 4 — private ranges, and the table that makes them work. */
const PRIVATE_RANGES = ['10.0.0.0/8', '172.16.0.0/12', '192.168.0.0/16'];

function NatScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const rewritten = frame >= sec(12.5);
  const inbound = fadeIn(frame, sec(18.5), 14);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <g>
        <Label x={WIDTH / 2} y={70} size={FONT.heading} color={palette.textMuted}>
          {'Most addresses cannot be reached from outside'}
        </Label>
      </g>

      {PRIVATE_RANGES.map((range, i) => (
        <g key={range} opacity={fadeIn(frame, sec(6.0) + stagger(i, 10), 12)}>
          <rect
            x={272 + i * 250}
            y={104}
            width={230}
            height={44}
            rx={9}
            fill={palette.surface}
            stroke={palette.route}
            strokeWidth={1.6}
          />
          <text
            x={387 + i * 250}
            y={133}
            textAnchor="middle"
            fontSize={20}
            fontWeight={700}
            fill={palette.route}
            style={{ fontFamily: MONO_STACK }}
          >
            {range}
          </text>
        </g>
      ))}

      <Region
        x={80}
        y={196}
        width={306}
        height={250}
        label="home network"
        color={palette.route}
        solid
        opacity={fadeIn(frame, 6, 14)}
      />
      <Client
        x={233}
        y={294}
        width={120}
        height={86}
        label="laptop"
        sublabel="192.168.1.20"
        opacity={fadeIn(frame, 10, 12)}
      />
      <Label
        x={233}
        y={418}
        size={15}
        color={palette.textMuted}
        opacity={fadeIn(frame, sec(7.0), 14)}
      >
        {'and so are a few million others'}
      </Label>

      <LoadBalancer
        x={604}
        y={294}
        width={148}
        height={100}
        label="router"
        sublabel="203.0.113.7"
        opacity={fadeIn(frame, 14, 12)}
      />

      <Region
        x={790}
        y={196}
        width={410}
        height={250}
        label="the public internet"
        color={palette.border}
        opacity={fadeIn(frame, 18, 14)}
      />
      <Server
        x={996}
        y={294}
        width={150}
        height={94}
        label="some server"
        opacity={fadeIn(frame, 22, 12)}
      />

      <Arrow
        from={{ x: 402, y: 258 }}
        to={{ x: 524, y: 258 }}
        progress={interpolate(frame, [sec(12.0), sec(12.6)], [0, 1])}
        color={palette.client}
        width={2.2}
        label="from 192.168.1.20"
      />
      <Arrow
        from={{ x: 684, y: 258 }}
        to={{ x: 912, y: 258 }}
        progress={interpolate(frame, [sec(12.9), sec(13.6)], [0, 1])}
        color={rewritten ? palette.ok : palette.client}
        width={2.2}
        label="from 203.0.113.7"
      />

      <g opacity={fadeIn(frame, sec(13.0), 14)}>
        <rect
          x={358}
          y={480}
          width={564}
          height={106}
          rx={12}
          fill={palette.surface}
          stroke={palette.ok}
          strokeWidth={1.8}
        />
        <Label x={640} y={508} size={FONT.sublabel} color={palette.ok}>
          {'Translation table'}
        </Label>
        <text
          x={640}
          y={554}
          textAnchor="middle"
          fontSize={21}
          fill={palette.text}
          style={{ fontFamily: MONO_STACK }}
        >
          {'192.168.1.20:54122  <->  203.0.113.7:41001'}
        </text>
      </g>

      <g opacity={inbound}>
        <Arrow
          from={{ x: 1160, y: 400 }}
          to={{ x: 700, y: 400 }}
          progress={interpolate(frame, [sec(18.5), sec(19.6)], [0, 1])}
          color={palette.danger}
          width={2.4}
          dashed
        />
        <line
          x1={676}
          y1={386}
          x2={702}
          y2={414}
          stroke={palette.danger}
          strokeWidth={3.4}
          strokeLinecap="round"
        />
        <line
          x1={702}
          y1={386}
          x2={676}
          y2={414}
          stroke={palette.danger}
          strokeWidth={3.4}
          strokeLinecap="round"
        />
        <Label
          x={930}
          y={468}
          size={19}
          color={palette.danger}
          weight={700}
          opacity={0.6 + 0.4 * pulse(frame, 40)}
        >
          {'unprompted: matches nothing, dropped'}
        </Label>
      </g>
    </Stage>
  );
}

/** Scene 5 — the three signatures, side by side. */
const CAUSES = [
  {
    cause: 'bound to 127.0.0.1',
    layer: 'transport',
    seen: 'refused, immediately',
    tone: 'danger' as const,
    at: 0.6,
  },
  {
    cause: 'a firewall drops the packets',
    layer: 'network',
    seen: 'silence, then a timeout',
    tone: 'warn' as const,
    at: 5.0,
  },
  {
    cause: 'a private address from outside',
    layer: 'network',
    seen: 'no route to host',
    tone: 'danger' as const,
    at: 10.0,
  },
];

function CausesScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <g>
        <Label x={WIDTH / 2} y={110} size={32} weight={700} color={palette.text}>
          {'Same symptom. Three causes.'}
        </Label>
      </g>

      {CAUSES.map((row, i) => {
        const y = 196 + i * 118;
        // The set is on screen from the first frame; the cue moves the
        // emphasis along it. See CLAUDE.md, "Composing a scene".
        const opacity = heldEmphasis(frame, sec(row.at), 0.4, 18);
        const tone = palette[row.tone];
        return (
          <g key={row.cause} opacity={opacity}>
            <rect
              x={120}
              y={y}
              width={1040}
              height={92}
              rx={13}
              fill={palette.surface}
              stroke={tone}
              strokeWidth={1.8}
            />
            <rect x={120} y={y} width={7} height={92} rx={3.5} fill={tone} />
            <Label x={158} y={y + 48} size={23} anchor="start" weight={700} color={palette.text}>
              {row.cause}
            </Label>
            <rect
              x={614}
              y={y + 24}
              width={162}
              height={44}
              rx={9}
              fill={palette.surfaceAlt}
              stroke={palette.border}
              strokeWidth={1.4}
            />
            <Label x={695} y={y + 47} size={17} color={palette.textMuted}>
              {row.layer}
            </Label>
            <Label x={1124} y={y + 48} size={20} anchor="end" weight={700} color={tone}>
              {row.seen}
            </Label>
          </g>
        );
      })}
    </Stage>
  );
}

/** Scene 6 — the habit that does the diagnosing. */
function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const { opacity, dy } = riseIn(frame, 2, 20, 18);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <g opacity={opacity} transform={`translate(0 ${dy})`}>
        <Label x={WIDTH / 2} y={236} size={FONT.heading} color={palette.accent}>
          {'What splits all three apart'}
        </Label>
        <Caption
          x={WIDTH / 2}
          y={304}
          lines={['How fast it failed,', 'and which layer said so.']}
          size={40}
          color={palette.text}
          lineHeight={1.4}
        />
        <rect
          x={WIDTH / 2 - 38}
          y={408}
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

export default function NetworksAndAddresses() {
  return (
    <LessonVideo title={title} eyebrow="How Software Runs" cues={cues}>
      <Scene from={2.4} durationInSeconds={10.6} name="the-puzzle">
        <PuzzleScene />
      </Scene>

      <Scene from={13} durationInSeconds={17} name="address-and-port">
        <AddressScene />
      </Scene>

      <Scene from={30} durationInSeconds={26.5} name="the-layers">
        <LayersScene />
      </Scene>

      <Scene from={56.5} durationInSeconds={24.5} name="private-and-nat">
        <NatScene />
      </Scene>

      <Scene from={81} durationInSeconds={15} name="three-causes">
        <CausesScene />
      </Scene>

      <Scene from={96} durationInSeconds={6.2} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
