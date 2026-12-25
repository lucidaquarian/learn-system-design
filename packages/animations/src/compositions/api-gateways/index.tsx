import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  Client,
  FONT,
  Label,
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

export const title = 'Reverse Proxies and API Gateways';
export const durationInFrames = narrationDuration(cues);
export { cues };

const beatAt = (frame: number, beats: readonly number[]): number => {
  let index = 0;
  for (let i = 0; i < beats.length; i += 1) {
    if (frame >= (beats[i] as number) * FPS) index = i;
  }
  return index;
};

function Mark({ at, ok, palette }: { at: Point; ok: boolean; palette: Palette }) {
  const colour = ok ? palette.ok : palette.danger;
  const s = 8;
  return (
    <g stroke={colour} strokeWidth={2.6} strokeLinecap="round" fill="none">
      {ok ? (
        <path d={`M ${at.x - s} ${at.y} L ${at.x - 1} ${at.y + s} L ${at.x + s} ${at.y - s}`} />
      ) : (
        <>
          <line x1={at.x - s} y1={at.y - s} x2={at.x + s} y2={at.y + s} />
          <line x1={at.x - s} y1={at.y + s} x2={at.x + s} y2={at.y - s} />
        </>
      )}
    </g>
  );
}

/* ------------------------------------------------------------------ scene 1 */

const MESH_BEATS = [0, 5.6, 11.6, 18.1] as const;

const CLIENTS = ['mobile app', 'web front end', 'partner', 'admin tool'];
const SERVICES = [
  'orders',
  'catalogue',
  'payments',
  'accounts',
  'search',
  'shipping',
  'reviews',
  'pricing',
];

/**
 * The mesh becomes a hub without the scene cutting: the direct lines fade down
 * as the proxy's lines draw, so the viewer watches one picture change.
 */
function MeshScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const beat = beatAt(frame, MESH_BEATS);
  const proxied = beat >= 2;

  const clientX = 148;
  const serviceX = 1052;
  const proxyAt: Point = { x: 628, y: CONTENT.centreY + 4 };
  const clientY = (i: number) => 164 + i * 112;
  const serviceY = (i: number) => 104 + i * 66;

  const handover = progress(frame, (MESH_BEATS[2] as number) * FPS, 22, easeOutCubic);
  const meshOpacity = proxied ? 1 - handover : beat === 1 ? 1 : 0.7;
  const hubOpacity = proxied ? handover : 0;

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={WIDTH / 2} y={CONTENT.top + 2} size={FONT.heading} color={palette.text}>
        {proxied ? 'One address in front of many' : 'Every client knows every address'}
      </Label>

      {/* Direct lines: four clients to eight services. */}
      <g opacity={meshOpacity}>
        {CLIENTS.map((client, c) =>
          SERVICES.map((service, s) => (
            <Arrow
              key={`${client}-${service}`}
              from={{ x: clientX + 54, y: clientY(c) }}
              to={{ x: serviceX - 54, y: serviceY(s) }}
              progress={1}
              color={beat === 1 ? palette.danger : palette.border}
              width={1}
              head={false}
              opacity={0.42}
            />
          )),
        )}
      </g>

      {/* Hub lines: four in, eight out. */}
      <g opacity={hubOpacity}>
        {CLIENTS.map((client, c) => (
          <Arrow
            key={`in-${client}`}
            from={{ x: clientX + 54, y: clientY(c) }}
            to={{ x: proxyAt.x - 74, y: proxyAt.y + (clientY(c) - proxyAt.y) * 0.14 }}
            progress={1}
            color={palette.client}
            width={2}
          />
        ))}
        {SERVICES.map((service, s) => (
          <Arrow
            key={`out-${service}`}
            from={{ x: proxyAt.x + 74, y: proxyAt.y + (serviceY(s) - proxyAt.y) * 0.14 }}
            to={{ x: serviceX - 54, y: serviceY(s) }}
            progress={1}
            color={palette.compute}
            width={1.8}
          />
        ))}
      </g>

      {CLIENTS.map((client, c) => (
        <Client key={client} x={clientX} y={clientY(c)} width={104} height={58} label={client} />
      ))}

      {SERVICES.map((service, s) => (
        <g key={service}>
          <Server x={serviceX} y={serviceY(s)} width={92} height={58} />
          <text
            x={serviceX + 58}
            y={serviceY(s) + 6}
            fontSize={FONT.caption}
            fontWeight={600}
            fill={palette.text}
          >
            {service}
          </text>
        </g>
      ))}

      {/* The proxy occupies its slot from the first frame, as an outline that
          fills in, so the middle of the frame is never empty. */}
      <g opacity={proxied ? 1 : 0.34}>
        <rect
          x={proxyAt.x - 74}
          y={proxyAt.y - 94}
          width={148}
          height={188}
          rx={14}
          fill={proxied ? withAlpha(palette.route, 0.16) : 'none'}
          stroke={palette.route}
          strokeWidth={proxied ? 2.4 : 1.6}
          strokeDasharray={proxied ? undefined : '7 7'}
        />
        <Label
          x={proxyAt.x}
          y={proxyAt.y - 10}
          size={FONT.label}
          weight={700}
          color={palette.route}
        >
          {'reverse proxy'}
        </Label>
        <Label x={proxyAt.x} y={proxyAt.y + 18} size={FONT.small} color={palette.textMuted}>
          {'api.example.com'}
        </Label>
      </g>

      <g transform={`translate(${WIDTH / 2} ${CONTENT.bottom - 34})`}>
        <text
          x={0}
          y={0}
          textAnchor="middle"
          fontSize={30}
          fontWeight={700}
          fill={proxied ? palette.ok : palette.danger}
          style={{ fontFamily: MONO_STACK }}
        >
          {proxied ? '1 address + 8 routes = 9' : '4 clients x 8 addresses = 32'}
        </text>
        <Caption
          x={0}
          y={28}
          lines={[
            beat >= 3
              ? 'Services move, split and get renamed, and no client ships anything.'
              : proxied
                ? 'and the routes change without a client release'
                : 'things that must all agree, including the app you cannot force anyone to update',
          ]}
          size={FONT.caption}
          color={beat >= 3 ? palette.text : palette.textMuted}
        />
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2 */

const ADD_BEATS = [0, 6.5, 13.0] as const;

const DUTIES = [
  {
    id: 'auth',
    name: 'Authenticate once',
    detail: 'validate the token here, pass the identity inward',
    beat: 1,
  },
  {
    id: 'rate',
    name: 'Rate limit per client',
    detail: 'the only place a client total is visible at all',
    beat: 1,
  },
  {
    id: 'route',
    name: 'Route and version',
    detail: '/v1/orders to the old one, /v2/orders to the new',
    beat: 2,
  },
  {
    id: 'shape',
    name: 'Shape the response',
    detail: 'add a correlation id; four internal calls, one reply',
    beat: 2,
  },
];

function GatewayScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const beat = beatAt(frame, ADD_BEATS);

  const gx = 630;
  const rowH = 78;
  const rowTop = stackTop(DUTIES.length, rowH, 12) + rowH / 2 + 18;
  const boxTop = rowTop - rowH / 2 - 26;
  const boxHeight = DUTIES.length * (rowH + 12) + 40;

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={WIDTH / 2} y={CONTENT.top + 2} size={FONT.heading} color={palette.text}>
        {'What a gateway adds'}
      </Label>

      {CLIENTS.slice(0, 3).map((client, c) => (
        <g key={client}>
          <Client x={132} y={200 + c * 140} width={108} height={58} label={client} />
          <Arrow
            from={{ x: 188, y: 200 + c * 140 }}
            to={{ x: gx - 262, y: CONTENT.centreY + (200 + c * 140 - CONTENT.centreY) * 0.2 }}
            progress={1}
            color={palette.client}
            width={2}
          />
        </g>
      ))}

      <rect
        x={gx - 258}
        y={boxTop}
        width={516}
        height={boxHeight}
        rx={14}
        fill={withAlpha(palette.route, 0.08)}
        stroke={palette.route}
        strokeWidth={2}
      />
      <Label x={gx} y={boxTop - 14} size={FONT.caption} weight={700} color={palette.route}>
        {'API gateway'}
      </Label>

      {DUTIES.map((duty, i) => {
        const y = rowTop + i * (rowH + 12);
        const live = beat === duty.beat;
        return (
          <g key={duty.id} opacity={heldEmphasis(frame, 4 + i * 4, 0.62, 12)}>
            <rect
              x={gx - 236}
              y={y - rowH / 2}
              width={472}
              height={rowH}
              rx={10}
              fill={live ? withAlpha(palette.accent, 0.14) : palette.surface}
              stroke={live ? palette.accent : palette.border}
              strokeWidth={live ? 2 : 1.1}
            />
            <Label
              x={gx - 212}
              y={y - 10}
              size={FONT.label}
              color={live ? palette.accent : palette.text}
              anchor="start"
            >
              {duty.name}
            </Label>
            <Label
              x={gx - 212}
              y={y + 16}
              size={FONT.small}
              color={palette.textMuted}
              anchor="start"
            >
              {duty.detail}
            </Label>
          </g>
        );
      })}

      {SERVICES.slice(0, 5).map((service, s) => (
        <g key={service}>
          <Arrow
            from={{ x: gx + 262, y: CONTENT.centreY + (150 + s * 100 - CONTENT.centreY) * 0.2 }}
            to={{ x: 1082, y: 150 + s * 100 }}
            progress={1}
            color={palette.compute}
            width={1.8}
          />
          <Server x={1138} y={150 + s * 100} width={110} height={58} label={service} />
        </g>
      ))}
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3 */

const TRADE_BEATS = [0, 6.5, 13.0] as const;

const SIDES = [
  {
    id: 'gateway',
    heading: 'In the gateway',
    x: 356,
    accent: 'route' as const,
    points: [
      { ok: true, text: 'one implementation, no drift' },
      { ok: true, text: 'a new service is covered on day one' },
      { ok: false, text: 'far from the code that relies on it' },
      { ok: false, text: 'every team queues behind one change' },
    ],
  },
  {
    id: 'service',
    heading: 'In each service',
    x: 924,
    accent: 'compute' as const,
    points: [
      { ok: true, text: 'beside the code, tested with it' },
      { ok: true, text: 'teams move independently' },
      { ok: false, text: 'eight implementations drift apart' },
      { ok: false, text: 'the eighth one handles it differently' },
    ],
  },
];

function TradeScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const beat = beatAt(frame, TRADE_BEATS);

  const rowY = (i: number) => 212 + i * 62;

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={WIDTH / 2} y={CONTENT.top + 2} size={FONT.heading} color={palette.text}>
        {'Where the shared concerns live'}
      </Label>

      {SIDES.map((side, s) => {
        const accent = palette[side.accent];
        const live = beat === s;
        return (
          <g key={side.id} opacity={heldEmphasis(frame, (TRADE_BEATS[s] as number) * FPS, 0.5, 14)}>
            <rect
              x={side.x - 270}
              y={158}
              width={540}
              height={302}
              rx={14}
              fill={withAlpha(accent, live ? 0.11 : 0.05)}
              stroke={accent}
              strokeWidth={live ? 2.2 : 1.3}
            />
            <Label x={side.x} y={190} size={FONT.label} weight={700} color={accent}>
              {side.heading}
            </Label>
            {side.points.map((point, i) => (
              <g key={point.text}>
                <Mark at={{ x: side.x - 236, y: rowY(i) }} ok={point.ok} palette={palette} />
                <Label
                  x={side.x - 212}
                  y={rowY(i) + 6}
                  size={FONT.caption}
                  color={point.ok ? palette.text : palette.textMuted}
                  anchor="start"
                >
                  {point.text}
                </Label>
              </g>
            ))}
          </g>
        );
      })}

      {/* The resolution is a split by kind, not a compromise. */}
      <g opacity={heldEmphasis(frame, (TRADE_BEATS[2] as number) * FPS, 0.38, 14)}>
        <rect
          x={CONTENT.left}
          y={CONTENT.bottom - 108}
          width={CONTENT.right - CONTENT.left}
          height={96}
          rx={13}
          fill={withAlpha(palette.accent, beat >= 2 ? 0.12 : 0.05)}
          stroke={palette.accent}
          strokeWidth={beat >= 2 ? 2 : 1.2}
        />
        <Label x={360} y={CONTENT.bottom - 74} size={FONT.label} weight={700} color={palette.route}>
          {'Authentication'}
        </Label>
        <Label x={360} y={CONTENT.bottom - 44} size={FONT.caption} color={palette.text}>
          {'is this a valid user? — one answer, so the gateway'}
        </Label>
        <Label
          x={924}
          y={CONTENT.bottom - 74}
          size={FONT.label}
          weight={700}
          color={palette.compute}
        >
          {'Authorisation'}
        </Label>
        <Label x={924} y={CONTENT.bottom - 44} size={FONT.caption} color={palette.text}>
          {'may they do this? — one per object, so the service'}
        </Label>
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4 */

const PATH_BEATS = [0, 6.5, 13.0] as const;

const TEAMS = ['orders team', 'search team', 'payments team', 'shipping team'];

function InThePathScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const beat = beatAt(frame, PATH_BEATS);
  const down = beat === 0;
  const owned = beat >= 2;

  const gx = 596;
  const gy = CONTENT.centreY + 10;
  const svcX = 1052;
  const svcY = (i: number) => 164 + i * 112;

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={WIDTH / 2} y={CONTENT.top + 2} size={FONT.heading} color={palette.text}>
        {down
          ? 'Everything passes through it'
          : owned
            ? 'Routes declared with the service that owns them'
            : 'And every team queues behind it'}
      </Label>

      {TEAMS.map((team, i) => (
        <g key={team} opacity={down ? 0.3 : 1}>
          <Client x={152} y={svcY(i)} width={126} height={58} label={team} />
          <Arrow
            from={{ x: 215, y: svcY(i) }}
            to={{ x: gx - 108, y: gy + (svcY(i) - gy) * 0.2 }}
            progress={1}
            color={down ? palette.border : owned ? palette.ok : palette.warn}
            width={down ? 1.2 : 2}
            opacity={down ? 0.5 : 1}
          />
        </g>
      ))}

      {!down && !owned ? (
        <g opacity={fadeIn(frame, (PATH_BEATS[1] as number) * FPS + 4, 14)}>
          <path
            d={`M ${gx - 150} ${svcY(0) - 24} L ${gx - 166} ${svcY(0) - 24} L ${gx - 166} ${svcY(3) + 24} L ${gx - 150} ${svcY(3) + 24}`}
            fill="none"
            stroke={palette.warn}
            strokeWidth={2}
          />
          <text
            x={gx - 176}
            y={gy + 6}
            textAnchor="end"
            fontSize={FONT.caption}
            fontWeight={700}
            fill={palette.warn}
          >
            {'one review queue'}
          </text>
        </g>
      ) : null}

      <rect
        x={gx - 104}
        y={gy - 136}
        width={208}
        height={272}
        rx={14}
        fill={withAlpha(down ? palette.danger : palette.route, 0.14)}
        stroke={down ? palette.danger : palette.route}
        strokeWidth={2.4}
      />
      <Label
        x={gx}
        y={gy - 10}
        size={FONT.label}
        weight={700}
        color={down ? palette.danger : palette.route}
      >
        {'API gateway'}
      </Label>
      <Label x={gx} y={gy + 18} size={FONT.small} color={palette.textMuted}>
        {down ? 'down' : owned ? 'runs the configuration' : 'owns the configuration'}
      </Label>
      {down ? (
        <g stroke={palette.danger} strokeWidth={4} strokeLinecap="round">
          <line x1={gx - 46} y1={gy - 90} x2={gx + 46} y2={gy - 44} />
          <line x1={gx - 46} y1={gy - 44} x2={gx + 46} y2={gy - 90} />
        </g>
      ) : null}

      {SERVICES.slice(0, 4).map((service, i) => (
        <g key={service}>
          <Arrow
            from={{ x: gx + 108, y: gy + (svcY(i) - gy) * 0.2 }}
            to={{ x: svcX - 68, y: svcY(i) }}
            progress={down ? 0.42 : 1}
            color={down ? palette.danger : palette.compute}
            width={2}
            opacity={down ? 0.7 : 1}
          />
          <Server
            x={svcX}
            y={svcY(i)}
            width={132}
            height={56}
            label={service}
            sublabel={down ? 'healthy' : owned ? 'ships its own routes' : undefined}
            status="ok"
          />
        </g>
      ))}

      <Caption
        x={WIDTH / 2}
        y={CONTENT.bottom - 22}
        lines={[
          down
            ? 'Four healthy services, and nobody can reach any of them. It is a capacity ceiling too.'
            : owned
              ? 'The gateway executes what the services declare, so no team is waiting on another to ship.'
              : 'Every new route is a gateway change, and velocity is now bounded by one queue.',
        ]}
        size={FONT.caption}
        color={down ? palette.danger : owned ? palette.ok : palette.warn}
      />
    </Stage>
  );
}

/* ---------------------------------------------------------------- closing */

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
            'Would every service want this —',
            'and could the gateway be replaced without anybody noticing?',
          ]}
          size={32}
          color={palette.text}
          lineHeight={1.45}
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

export default function ApiGateways() {
  return (
    <LessonVideo title={title} eyebrow="Networking and Delivery" cues={cues}>
      <Scene from={2.4} durationInSeconds={24.6} name="one-address">
        <MeshScene />
      </Scene>

      <Scene from={27} durationInSeconds={19.5} name="what-it-adds">
        <GatewayScene />
      </Scene>

      <Scene from={46.5} durationInSeconds={19.5} name="where-it-lives">
        <TradeScene />
      </Scene>

      <Scene from={66} durationInSeconds={19.5} name="in-the-path">
        <InThePathScene />
      </Scene>

      <Scene from={85.5} durationInSeconds={7.2} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
