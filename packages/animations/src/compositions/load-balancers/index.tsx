import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Cache,
  Caption,
  Client,
  FONT,
  Label,
  LoadBalancer,
  MONO_STACK,
  Server,
  Stage,
  easeOutCubic,
  fadeIn,
  heldEmphasis,
  progress,
  riseIn,
  usePalette,
  withAlpha,
  type Palette,
  type Point,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CONTENT, FPS, WIDTH, stackTop } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Load Balancers: L4 vs L7';
export const durationInFrames = narrationDuration(cues);
export { cues };

const beatAt = (frame: number, beats: readonly number[]): number => {
  let index = 0;
  for (let i = 0; i < beats.length; i += 1) {
    if (frame >= (beats[i] as number) * FPS) index = i;
  }
  return index;
};

function Cross({ at, size = 14, color }: { at: Point; size?: number; color: string }) {
  return (
    <g stroke={color} strokeWidth={3} strokeLinecap="round">
      <line x1={at.x - size} y1={at.y - size} x2={at.x + size} y2={at.y + size} />
      <line x1={at.x - size} y1={at.y + size} x2={at.x + size} y2={at.y - size} />
    </g>
  );
}

/* ------------------------------------------------------------------ scene 1 */

const SEE_BEATS = [0, 5.6, 11.6, 17.6] as const;

/** The request, top to bottom, and which balancer can read each part. */
const LAYERS = [
  { id: 'http', name: 'HTTP', detail: 'GET /cart · cookie: sid=9f2 · accept', l4: false },
  { id: 'tls', name: 'TLS', detail: 'encrypted, unless something decrypts it', l4: false },
  { id: 'tcp', name: 'TCP', detail: 'source port 51204 · destination port 443', l4: true },
  { id: 'ip', name: 'IP', detail: '198.51.100.7 to 203.0.113.9', l4: true },
] as const;

const L4_CAN = ['forward packets fast', 'spread connections', 'see a refused connection'];
const L7_CAN = [
  'send /api and /images apart',
  'retry a 503 elsewhere',
  'add a request id, split traffic',
];

const LAYER_X = 470;
const LAYER_W = 348;
const LAYER_H = 64;
const layerY = (i: number) => stackTop(4, LAYER_H, 16) + LAYER_H / 2 + i * (LAYER_H + 16) + 10;

function VisibilityScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const beat = beatAt(frame, SEE_BEATS);

  const panels = [
    {
      id: 'l4',
      heading: 'Layer 4',
      sub: 'transport only',
      can: L4_CAN,
      accent: palette.route,
      x: 158,
      sees: (l4: boolean) => l4,
      beat: 1,
    },
    {
      id: 'l7',
      heading: 'Layer 7',
      sub: 'reads the request',
      can: L7_CAN,
      accent: palette.accent,
      x: 1048,
      sees: () => true,
      beat: 2,
    },
  ];

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={WIDTH / 2} y={CONTENT.top + 2} size={FONT.heading} color={palette.text}>
        {'What it can see is what it can decide'}
      </Label>

      {/* The request itself, complete from the first frame. */}
      {LAYERS.map((layer, i) => {
        const y = layerY(i);
        const litByL4 = beat === 1 && layer.l4;
        const litByL7 = beat >= 2;
        const accent = litByL4 ? palette.route : litByL7 ? palette.accent : palette.border;
        return (
          <g key={layer.id}>
            <rect
              x={LAYER_X - LAYER_W / 2}
              y={y - LAYER_H / 2}
              width={LAYER_W}
              height={LAYER_H}
              rx={10}
              fill={withAlpha(accent, litByL4 || litByL7 ? 0.14 : 0.05)}
              stroke={accent}
              strokeWidth={litByL4 || litByL7 ? 2.2 : 1.2}
            />
            <text
              x={LAYER_X - LAYER_W / 2 + 18}
              y={y - 6}
              fontSize={FONT.label}
              fontWeight={700}
              fill={palette.text}
              style={{ fontFamily: MONO_STACK }}
            >
              {layer.name}
            </text>
            <text
              x={LAYER_X - LAYER_W / 2 + 18}
              y={y + 16}
              fontSize={FONT.small}
              fill={palette.textMuted}
            >
              {layer.detail}
            </text>
          </g>
        );
      })}

      {panels.map((panel) => {
        const emphasis = heldEmphasis(frame, (SEE_BEATS[panel.beat] as number) * FPS, 0.5, 14);
        const live = beat === panel.beat;
        const visible = LAYERS.map((l, i) => ({ i, on: panel.sees(l.l4) })).filter((v) => v.on);
        const first = visible[0] as { i: number };
        const last = visible[visible.length - 1] as { i: number };
        const side = panel.id === 'l4' ? -1 : 1;
        const edgeX = LAYER_X + side * (LAYER_W / 2 + 16);

        return (
          <g key={panel.id} opacity={emphasis}>
            {/* The bracket says which part of the request this balancer reads. */}
            <path
              d={`M ${edgeX + side * 14} ${layerY(first.i) - LAYER_H / 2} L ${edgeX} ${layerY(first.i) - LAYER_H / 2} L ${edgeX} ${layerY(last.i) + LAYER_H / 2} L ${edgeX + side * 14} ${layerY(last.i) + LAYER_H / 2}`}
              fill="none"
              stroke={panel.accent}
              strokeWidth={2}
            />
            <LoadBalancer
              x={panel.x}
              y={layerY(0) - 34}
              width={124}
              height={76}
              label={panel.heading}
              sublabel={panel.sub}
              color={panel.accent}
              highlight={live ? 1 : 0}
            />
            <Caption
              x={panel.x}
              y={layerY(1) + 34}
              lines={[...panel.can]}
              size={FONT.small}
              lineHeight={2.1}
              color={live ? palette.text : palette.textMuted}
            />
          </g>
        );
      })}

      {/* Most systems run both, which is the resolution of the comparison
          above and holds the bottom of the frame on every beat. */}
      <g opacity={heldEmphasis(frame, (SEE_BEATS[3] as number) * FPS, 0.45, 14)}>
        {[
          { id: 'edge', label: 'L4 at the edge', x: 406, colour: palette.route },
          { id: 'inner', label: 'L7 behind it', x: 640, colour: palette.accent },
          { id: 'pool', label: 'the pool', x: 874, colour: palette.compute },
        ].map((stop, i, all) => (
          <g key={stop.id}>
            <rect
              x={stop.x - 96}
              y={508}
              width={192}
              height={44}
              rx={9}
              fill={withAlpha(stop.colour, 0.12)}
              stroke={stop.colour}
              strokeWidth={1.5}
            />
            <Label x={stop.x} y={530} size={FONT.caption} color={stop.colour}>
              {stop.label}
            </Label>
            {i < all.length - 1 ? (
              <Arrow
                from={{ x: stop.x + 98, y: 530 }}
                to={{ x: (all[i + 1] as { x: number }).x - 100, y: 530 }}
                progress={1}
                color={palette.border}
                width={1.8}
              />
            ) : null}
          </g>
        ))}
      </g>

      <Caption
        x={WIDTH / 2}
        y={CONTENT.bottom - 18}
        lines={[
          beat >= 3
            ? 'Layer 7 pays for the view: decryption and parsing per request, and certificates that expire.'
            : 'Layer 4 never decrypts anything, which is exactly why it is cheap and exactly why it is blind.',
        ]}
        size={FONT.caption}
        color={beat >= 3 ? palette.warn : palette.textMuted}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2 */

const ALGO_BEATS = [0, 6.0, 12.5] as const;

/** The same eight requests, two of them four times as expensive. */
const LOADS = [
  { id: 'rr', name: 'Round robin', loads: [6, 3, 5], note: 'even counts, uneven work' },
  { id: 'lc', name: 'Least connections', loads: [5, 4, 5], note: 'follows the actual load' },
  { id: 'hash', name: 'Hash the client', loads: [4, 8, 2], note: 'same client, same instance' },
] as const;

const POOL = ['app-1', 'app-2', 'app-3'];

function AlgorithmScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const beat = beatAt(frame, ALGO_BEATS);
  const grow = progress(frame, 6, 26, easeOutCubic);

  const colX = (i: number) => 280 + i * 360;
  const rowY = (i: number) => 236 + i * 94;
  const barW = 170;

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={WIDTH / 2} y={CONTENT.top + 2} size={FONT.heading} color={palette.text}>
        {'The same eight requests, placed three ways'}
      </Label>
      <Caption
        x={WIDTH / 2}
        y={CONTENT.top + 32}
        lines={[
          'Two of the eight cost four times what the others do, which is why the three disagree',
        ]}
        size={FONT.caption}
      />

      {LOADS.map((algorithm, a) => {
        const x = colX(a);
        const emphasis = heldEmphasis(frame, (ALGO_BEATS[a] as number) * FPS, 0.48, 12);
        const live = beat === a;
        const max = Math.max(...algorithm.loads);
        const spread = max - Math.min(...algorithm.loads);

        return (
          <g key={algorithm.id} opacity={emphasis}>
            <Label
              x={x}
              y={176}
              size={FONT.label}
              weight={700}
              color={live ? palette.accent : palette.text}
            >
              {algorithm.name}
            </Label>

            {POOL.map((instance, i) => {
              const y = rowY(i);
              const units = algorithm.loads[i] as number;
              const hottest = units === max && spread > 0;
              return (
                <g key={instance}>
                  <Server
                    x={x - 92}
                    y={y}
                    width={108}
                    height={58}
                    label={instance}
                    color={hottest ? palette.warn : palette.compute}
                  />
                  <rect
                    x={x - 32}
                    y={y - 13}
                    width={barW}
                    height={26}
                    rx={6}
                    fill={palette.surfaceAlt}
                    stroke={palette.border}
                    strokeWidth={1}
                  />
                  <rect
                    x={x - 32}
                    y={y - 13}
                    width={Math.max(3, (barW * units * grow) / 8)}
                    height={26}
                    rx={6}
                    fill={hottest ? palette.warn : palette.ok}
                    opacity={0.82}
                  />
                  <text
                    x={x + barW - 22}
                    y={y + 6}
                    textAnchor="end"
                    fontSize={FONT.sublabel}
                    fontWeight={700}
                    fill={palette.text}
                    style={{ fontFamily: MONO_STACK }}
                  >
                    {`${units}`}
                  </text>
                </g>
              );
            })}

            <text
              x={x + 24}
              y={rowY(2) + 78}
              textAnchor="middle"
              fontSize={22}
              fontWeight={700}
              fill={spread <= 1 ? palette.ok : palette.warn}
              style={{ fontFamily: MONO_STACK }}
            >
              {`spread ${spread}`}
            </text>
            <Caption x={x + 24} y={rowY(2) + 104} lines={[algorithm.note]} size={FONT.small} />
          </g>
        );
      })}
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3 */

const HEALTH_BEATS = [0, 6.0, 12.5] as const;

function HealthScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const beat = beatAt(frame, HEALTH_BEATS);
  const failed = beat >= 1;
  const gone = beat >= 2;

  const lbAt: Point = { x: 330, y: CONTENT.centreY + 10 };
  const instX = 760;
  // 130px pitch, not 118: a node's status sublabel reaches 82px below its
  // centre (38 box half-height + 24 label block + 17 sublabel + descender),
  // while a 118 pitch puts the next box top at 80 — which landed "passing"
  // and "failing 3 of 3 checks" on the top edge of the box below them. 130
  // leaves 10px of background between the two; the stack starts higher so
  // the extra height comes out of the empty band under the heading and the
  // bottom row stays clear of the caption beside it.
  const instY = (i: number) => 150 + i * 130;
  // In-flight requests on the removed instance, draining to zero.
  const inFlight = failed
    ? Math.max(
        0,
        Math.round(7 * (1 - progress(frame, (HEALTH_BEATS[1] as number) * FPS, 110, easeOutCubic))),
      )
    : 7;

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={WIDTH / 2} y={CONTENT.top + 2} size={FONT.heading} color={palette.text}>
        {gone
          ? 'Out of the pool — and what left with it'
          : failed
            ? 'Removed, then drained'
            : 'The pool, and the check that defines it'}
      </Label>

      <Client x={110} y={lbAt.y} width={96} height={68} label="Clients" />
      <Arrow
        from={{ x: 162, y: lbAt.y }}
        to={{ x: lbAt.x - 68, y: lbAt.y }}
        progress={1}
        color={palette.client}
        width={2.2}
      />

      <LoadBalancer
        x={lbAt.x}
        y={lbAt.y}
        width={126}
        height={88}
        label="Balancer"
        sublabel="checks every 5 s"
      />

      {POOL.map((instance, i) => {
        const y = instY(i);
        const isBad = i === 1 && failed;
        const health = i === 1 && failed ? 'failing 3 of 3 checks' : 'passing';
        return (
          <g key={instance}>
            <Arrow
              from={{ x: lbAt.x + 68, y: lbAt.y + (y - lbAt.y) * 0.16 }}
              to={{ x: instX - 76, y }}
              progress={isBad && gone ? 0.5 : 1}
              color={isBad ? palette.danger : palette.compute}
              width={2}
              opacity={isBad && gone ? 0.8 : 1}
            />
            {isBad && gone ? (
              <Cross
                at={{
                  x: lbAt.x + 68 + (instX - 76 - lbAt.x - 68) * 0.58,
                  y: lbAt.y + (y - lbAt.y) * 0.58,
                }}
                size={11}
                color={palette.danger}
              />
            ) : null}
            <Server
              x={instX}
              y={y}
              width={150}
              height={76}
              label={instance}
              sublabel={health}
              color={isBad ? palette.danger : palette.compute}
              {...(isBad ? { status: 'danger' as const } : { status: 'ok' as const })}
              dimmed={isBad && gone}
            />
            {i === 1 ? (
              <text
                x={instX + 110}
                y={y + 6}
                fontSize={FONT.caption}
                fontWeight={700}
                fill={failed ? (inFlight === 0 ? palette.ok : palette.warn) : palette.textMuted}
                style={{ fontFamily: MONO_STACK }}
              >
                {`${failed ? inFlight : 7} in flight`}
              </text>
            ) : null}
          </g>
        );
      })}

      {/* The state those users were relying on, which is the real lesson. */}
      <g opacity={heldEmphasis(frame, (HEALTH_BEATS[2] as number) * FPS, 0.4, 14)}>
        <Cache
          x={330}
          y={CONTENT.bottom - 70}
          width={224}
          height={56}
          label={gone ? 'Shared session store' : 'Where is the session?'}
          color={gone ? palette.ok : palette.cache}
        />
        <Caption
          x={860}
          y={CONTENT.bottom - 86}
          lines={
            gone
              ? [
                  'Pinned to the instance, the session went with it.',
                  'Shared, any instance serves the next request —',
                  'which is what makes the pool elastic at all.',
                ]
              : [
                  'Draining stops new requests to it and lets',
                  'the ones already running finish, up to a',
                  'timeout. Then it can be replaced.',
                ]
          }
          size={FONT.caption}
          color={gone ? palette.text : palette.textMuted}
          lineHeight={1.7}
        />
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4 */

const PAIR_BEATS = [0, 6.5, 13.0] as const;

function PairScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const beat = beatAt(frame, PAIR_BEATS);
  const paired = beat >= 1;

  const y = 300;
  const lbY = (i: number) => (paired ? y - 100 + i * 200 : y);

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={WIDTH / 2} y={CONTENT.top + 2} size={FONT.heading} color={palette.text}>
        {paired
          ? 'Two of them, and something above that moves traffic'
          : 'The balancer is a box in the path too'}
      </Label>

      <Client x={140} y={y} width={100} height={70} label="Clients" />

      <Server
        x={376}
        y={y}
        width={168}
        height={78}
        label={paired ? 'DNS or anycast' : 'one address'}
        sublabel={paired ? 'decides which one answers' : 'and one balancer behind it'}
        color={palette.route}
        highlight={beat === 1 ? 1 : 0}
      />
      <Arrow
        from={{ x: 194, y }}
        to={{ x: 286, y }}
        progress={1}
        color={palette.client}
        width={2.2}
      />

      {[0, 1].map((i) => {
        const shown = paired || i === 0;
        return (
          <g key={`lb-${i}`} opacity={shown ? 1 : 0}>
            <Arrow
              from={{ x: 462, y }}
              to={{ x: 644, y: lbY(i) }}
              progress={1}
              color={palette.route}
              width={2}
            />
            <LoadBalancer
              x={712}
              y={lbY(i)}
              width={126}
              height={84}
              label={paired ? `balancer ${i + 1}` : 'balancer'}
              status="ok"
              highlight={!paired ? 1 : 0}
            />
            <Arrow
              from={{ x: 778, y: lbY(i) }}
              to={{ x: 940, y: lbY(i) }}
              progress={1}
              color={palette.compute}
              width={2}
            />
            <Server
              x={1026}
              y={lbY(i) - 48}
              width={128}
              height={58}
              label={`app-${i * 2 + 1}`}
              status="ok"
            />
            <Server
              x={1026}
              y={lbY(i) + 48}
              width={128}
              height={58}
              label={`app-${i * 2 + 2}`}
              status="ok"
            />
          </g>
        );
      })}

      {!paired ? (
        <g opacity={fadeIn(frame, 10, 14)}>
          <Caption
            x={712}
            y={y + 86}
            lines={['and when this one dies?']}
            size={FONT.caption}
            color={palette.warn}
          />
        </g>
      ) : null}

      {/* The two reaction times, which are the thing to actually remember. */}
      <g opacity={heldEmphasis(frame, (PAIR_BEATS[2] as number) * FPS, 0.4, 14)}>
        {[
          { id: 'dns', name: 'By DNS', time: 'one TTL', tone: palette.warn, x: 380 },
          { id: 'anycast', name: 'By anycast', time: 'seconds', tone: palette.ok, x: 840 },
        ].map((entry) => (
          <g key={entry.id}>
            <Label
              x={entry.x}
              y={CONTENT.bottom - 76}
              size={FONT.caption}
              weight={700}
              color={palette.text}
            >
              {entry.name}
            </Label>
            <text
              x={entry.x}
              y={CONTENT.bottom - 40}
              textAnchor="middle"
              fontSize={28}
              fontWeight={700}
              fill={entry.tone}
              style={{ fontFamily: MONO_STACK }}
            >
              {entry.time}
            </text>
          </g>
        ))}
        <Caption
          x={WIDTH / 2}
          y={CONTENT.bottom - 10}
          lines={['Knowing which one your provider uses tells you your worst-case recovery time']}
          size={FONT.small}
        />
      </g>
    </Stage>
  );
}

/* ---------------------------------------------------------------- closing */

function ClosingScene() {
  const frame = useCurrentFrame();
  const palette: Palette = usePalette();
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
            'What can this balancer see when it decides,',
            'and who takes over when it stops?',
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

export default function LoadBalancers() {
  return (
    <LessonVideo title={title} eyebrow="Networking and Delivery" cues={cues}>
      <Scene from={2.4} durationInSeconds={23.6} name="what-it-sees">
        <VisibilityScene />
      </Scene>

      <Scene from={26} durationInSeconds={19} name="algorithms">
        <AlgorithmScene />
      </Scene>

      <Scene from={45} durationInSeconds={19} name="health-and-draining">
        <HealthScene />
      </Scene>

      <Scene from={64} durationInSeconds={19.5} name="the-balancer-itself">
        <PairScene />
      </Scene>

      <Scene from={83.5} durationInSeconds={7.2} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
