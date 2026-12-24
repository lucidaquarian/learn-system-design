import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  Client,
  FONT,
  Label,
  LoadBalancer,
  MONO_STACK,
  Packet,
  Region,
  Server,
  Stage,
  fadeIn,
  heldEmphasis,
  packetTravel,
  pulse,
  riseIn,
  stagger,
  usePalette,
  withAlpha,
  type Point,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CONTENT, FPS, HEIGHT, WIDTH } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Deploying Your First App';
export const durationInFrames = narrationDuration(cues);
export { cues };

/**
 * The layout this module's four videos share. The same client and the same app
 * instance sit at the same coordinates in every lesson; the gap on the right is
 * where the database and the cache arrive in lessons two and three.
 */
const ROW_Y = CONTENT.centreY;
const CLIENT_X = 175;
const APP_X = 500;

/** A numbered step in the deploy pipeline. Local to this lesson by design:
 *  diagram-kit stays generic, bespoke drawings live in the composition. */
function StepCard({
  x,
  y,
  index,
  name,
  note,
  opacity,
  accent,
}: {
  x: number;
  y: number;
  index: number;
  name: string;
  note: string;
  opacity: number;
  accent: string;
}) {
  const palette = usePalette();
  const w = 268;
  const h = 94;
  return (
    <g opacity={opacity}>
      <rect
        x={x - w / 2}
        y={y - h / 2}
        width={w}
        height={h}
        rx={12}
        fill={withAlpha(accent, 0.12)}
        stroke={accent}
        strokeWidth={2}
      />
      <text x={x - w / 2 + 16} y={y - h / 2 + 26} fontSize={13} fontWeight={700} fill={accent}>
        {`STEP ${index}`}
      </text>
      <Label x={x} y={y + 5} size={24} weight={700} color={palette.text}>
        {name}
      </Label>
      <Caption x={x} y={y + 32} lines={[note]} size={14} />
    </g>
  );
}

/** Scene 1 — the laptop. One process, one port, and nobody else can reach it. */
function LaptopScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const BLOCKED = 3.4 * FPS;
  const rowY = 284;
  const boxX = 360;
  const boxW = 620;
  const meX = 500;
  const appX = 820;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <g>
        <Region x={boxX} y={124} width={boxW} height={320} label="your laptop" />
      </g>

      <g opacity={fadeIn(frame, 6, 12)}>
        <Client x={meX} y={rowY} label="you" />
        <Server x={appX} y={rowY} width={140} label="your app" sublabel="listening on :3000" />
        <Arrow
          from={{ x: meX + 58, y: rowY }}
          to={{ x: appX - 78, y: rowY }}
          progress={fadeIn(frame, 16, 18)}
          color={palette.client}
          label="localhost:3000"
        />
      </g>

      {[174, 394].map((y, i) => {
        const appear = fadeIn(frame, BLOCKED + stagger(i, 8), 12);
        const tipY = y > rowY ? y - 24 : y + 24;
        return (
          <g key={y} opacity={appear}>
            <Client x={150} y={y} width={92} height={66} label="someone else" dimmed />
            <Arrow
              from={{ x: 200, y }}
              to={{ x: boxX - 26, y: tipY }}
              progress={appear}
              color={palette.danger}
              dashed
              head={false}
              opacity={0.8}
            />
            <g opacity={fadeIn(frame, BLOCKED + 12 + stagger(i, 8), 10)}>
              <path
                d={`M ${boxX - 32} ${tipY - 11} l 22 22 M ${boxX - 10} ${tipY - 11} l -22 22`}
                stroke={palette.danger}
                strokeWidth={3.5}
                strokeLinecap="round"
              />
            </g>
          </g>
        );
      })}

      <g opacity={fadeIn(frame, BLOCKED + 26, 14)}>
        <Caption
          x={WIDTH / 2}
          y={516}
          lines={['localhost means: this machine, the one asking.']}
          size={24}
          color={palette.textMuted}
        />
      </g>
    </Stage>
  );
}

/** Scene 2 — the five parts of a deploy, arriving one per narration cue. */
function DeployScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  // Local seconds, keyed to the cues this scene covers (12.0s onward).
  const BUILD = 5.5 * FPS;
  const ARTIFACT = 10.5 * FPS;
  const PROCESS = 15.5 * FPS;
  const PORT = 20.5 * FPS;
  const NAME = 25.5 * FPS;

  const cardY = 228;
  const buildX = 470;
  const artifactX = 940;
  const serverX = 760;
  const serverY = 496;
  const clientX = 250;

  const portGlow = frame >= PORT ? 0.55 + 0.45 * pulse(frame - PORT, 24) : 0;

  /*
   * All five steps are on screen from the first frame, because the heading
   * promises five. Gated on their own cues they arrived at 5.5, 10.5, 15.5,
   * 20.5 and 25.5 seconds, so this thirty-one-second scene opened on a line
   * reading "A deploy is five things" above an empty frame and stayed nearly
   * empty for nine of them. The arrows between them draw in the opening
   * second — a half-drawn arrow is wrong at rest in a way a dimmed one is not.
   */
  const step = (cue: number, fade = 14) => heldEmphasis(frame, cue, 0.4, fade);
  const linked = (order: number) => fadeIn(frame, order * 7, 16);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={WIDTH / 2} y={88} size={FONT.heading} color={palette.textMuted}>
        {'A deploy is five things'}
      </Label>

      {/* source -> build -> artifact */}
      <g opacity={step(BUILD)}>
        <rect
          x={96}
          y={cardY - 40}
          width={140}
          height={80}
          rx={10}
          fill={palette.surface}
          stroke={palette.border}
          strokeWidth={2}
        />
        <Label x={166} y={cardY - 8} size={16} color={palette.textMuted}>
          {'your source'}
        </Label>
        <Label x={166} y={cardY + 16} size={13} color={palette.textMuted} mono>
          {'commit a91f0c'}
        </Label>
        <Arrow
          from={{ x: 244, y: cardY }}
          to={{ x: buildX - 142, y: cardY }}
          progress={linked(0)}
          color={palette.border}
        />
      </g>

      <StepCard
        x={buildX}
        y={cardY}
        index={1}
        name="build"
        note="dependencies pinned, once"
        opacity={step(BUILD + 4)}
        accent={palette.compute}
      />

      <g opacity={step(ARTIFACT)}>
        <Arrow
          from={{ x: buildX + 142, y: cardY }}
          to={{ x: artifactX - 142, y: cardY }}
          progress={linked(1)}
          color={palette.border}
        />
      </g>
      <StepCard
        x={artifactX}
        y={cardY}
        index={2}
        name="artifact v1.4.0"
        note="one package, immutable"
        opacity={step(ARTIFACT + 4)}
        accent={palette.accent}
      />

      {/* the artifact becomes a running process */}
      <g opacity={step(PROCESS)}>
        <Arrow
          from={{ x: artifactX, y: cardY + 53 }}
          to={{ x: serverX + 24, y: serverY - 48 }}
          progress={linked(2)}
          color={palette.accent}
          dashed
          label="started and kept running"
          labelOffset={-16}
        />
        <Server
          x={serverX}
          y={serverY}
          width={148}
          label="one instance"
          sublabel="Step 3: a process"
        />
      </g>

      {/* the port it binds */}
      <g opacity={step(PORT)}>
        <rect
          x={serverX + 92}
          y={serverY - 20}
          width={104}
          height={40}
          rx={8}
          fill={withAlpha(palette.ok, 0.16)}
          stroke={palette.ok}
          strokeWidth={2}
          opacity={0.5 + 0.5 * portGlow}
        />
        <text
          x={serverX + 144}
          y={serverY + 7}
          textAnchor="middle"
          fontSize={22}
          fontWeight={700}
          fill={palette.ok}
          style={{ fontFamily: MONO_STACK }}
        >
          {':8080'}
        </text>
        <Caption
          x={serverX + 144}
          y={serverY + 42}
          lines={['Step 4: bound to 0.0.0.0,', 'not to localhost']}
          size={13}
        />
      </g>

      {/* and the name that points at it */}
      <g opacity={step(NAME)}>
        <Client x={clientX} y={serverY} label="a stranger" />
        <Arrow
          from={{ x: clientX + 58, y: serverY }}
          to={{ x: serverX - 84, y: serverY }}
          progress={linked(3)}
          color={palette.client}
          width={2.4}
          label="Step 5: links.example.com"
          labelOffset={-14}
        />
      </g>
    </Stage>
  );
}

/** Scene 3 — one artifact, two environments, and where secrets live. */
function ConfigScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const ENV = 3.2 * FPS;
  const SECRETS = 12 * FPS;

  const envs = [
    {
      label: 'staging',
      x: 110,
      cx: 345,
      lines: ['DATABASE_URL=...db.staging', 'LOG_LEVEL=debug'],
    },
    {
      label: 'production',
      x: 680,
      cx: 915,
      lines: ['DATABASE_URL=...db.prod', 'LOG_LEVEL=info'],
    },
  ];

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <StepCard
        x={WIDTH / 2}
        y={120}
        index={2}
        opacity={1}
        name="artifact v1.4.0"
        note="the exact bytes you tested"
        accent={palette.accent}
      />

      {envs.map((env, i) => {
        const appear = fadeIn(frame, ENV + stagger(i, 6), 14);
        return (
          <g key={env.label}>
            <Arrow
              from={{ x: WIDTH / 2 + (i === 0 ? -70 : 70), y: 168 }}
              to={{ x: env.cx, y: 230 }}
              progress={fadeIn(frame, ENV + stagger(i, 6), 14)}
              color={palette.accent}
              opacity={0.8}
            />
            <g opacity={appear}>
              <Region x={env.x} y={244} width={470} height={252} label={env.label} />
              <Server x={env.cx} y={330} width={144} label="same artifact" />
              {env.lines.map((line, j) => (
                <text
                  key={line}
                  x={env.cx}
                  y={424 + j * 30}
                  textAnchor="middle"
                  fontSize={19}
                  fill={palette.warn}
                  style={{ fontFamily: MONO_STACK }}
                  opacity={fadeIn(frame, ENV + 10 + stagger(j, 5), 12)}
                >
                  {line}
                </text>
              ))}
              <Caption x={env.cx} y={484} lines={['supplied at start-up']} size={13} />
            </g>
          </g>
        );
      })}

      <g opacity={fadeIn(frame, SECRETS, 14)}>
        <rect
          x={300}
          y={518}
          width={680}
          height={76}
          rx={12}
          fill={palette.surface}
          stroke={palette.danger}
          strokeWidth={2}
        />
        <text
          x={WIDTH / 2}
          y={552}
          textAnchor="middle"
          fontSize={22}
          fontWeight={700}
          fill={palette.danger}
          style={{ fontFamily: MONO_STACK }}
        >
          {'API_KEY never lives in the repo'}
        </text>
        <Caption
          x={WIDTH / 2}
          y={578}
          lines={['a clone is a copy, and deleting the line does not delete the history']}
          size={14}
        />
      </g>
    </Stage>
  );
}

/** Scene 4 — the router asks each instance whether it can serve. */
function HealthScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const PROBE = 0.8 * FPS;
  const VERDICT = 4.6 * FPS;

  const routerX = 330;
  const instances = [
    { y: 226, label: 'instance 1', healthy: true },
    { y: 462, label: 'instance 2', healthy: false },
  ];

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={WIDTH / 2} y={92} size={FONT.heading} color={palette.textMuted}>
        {'GET /healthz, every few seconds'}
      </Label>

      <g>
        <LoadBalancer x={routerX} y={344} label="router" />
      </g>

      {instances.map((instance, i) => {
        const failed = !instance.healthy && frame >= VERDICT;
        const path: Point[] = [
          { x: routerX + 70, y: 344 },
          { x: 620, y: instance.y },
          { x: 720, y: instance.y },
        ];
        const probe = packetTravel(frame, PROBE + stagger(i, 10), 26, path);
        return (
          <g key={instance.label} opacity={fadeIn(frame, stagger(i, 6), 12)}>
            <Arrow
              from={path[0] as Point}
              to={path[2] as Point}
              via={[path[1] as Point]}
              progress={1}
              color={failed ? palette.danger : palette.route}
              dashed={failed}
              opacity={failed ? 0.55 : 0.85}
            />
            {probe.visible ? (
              <Packet at={probe.point} size={15} color={palette.route} trail={16} />
            ) : null}
            <Server
              x={800}
              y={instance.y}
              width={148}
              label={instance.label}
              status={failed ? 'danger' : frame >= VERDICT ? 'ok' : 'idle'}
              dimmed={failed}
            />
            <g opacity={fadeIn(frame, VERDICT + stagger(i, 6), 12)}>
              <text
                x={906}
                y={instance.y + 7}
                fontSize={21}
                fontWeight={700}
                fill={instance.healthy ? palette.ok : palette.danger}
                style={{ fontFamily: MONO_STACK }}
              >
                {instance.healthy ? '200 OK' : 'no answer'}
              </text>
              <Caption
                x={906}
                y={instance.y + 34}
                lines={instance.healthy ? ['keeps its traffic'] : ['out of rotation']}
                size={15}
                anchor="start"
              />
            </g>
          </g>
        );
      })}

      <g opacity={fadeIn(frame, VERDICT + 20, 14)}>
        <Caption
          x={WIDTH / 2}
          y={572}
          lines={['liveness asks: is this process wedged?    readiness asks: can it serve now?']}
          size={19}
        />
      </g>
    </Stage>
  );
}

/** Scene 5 — what you have, and the hole the next lesson fills. */
function NowScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const { opacity, dy } = riseIn(frame, 0, 18, 14);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={WIDTH / 2} y={140} size={FONT.heading} color={palette.textMuted}>
        {'What you have now'}
      </Label>

      <g opacity={opacity} transform={`translate(0 ${dy})`}>
        <Client x={CLIENT_X} y={ROW_Y} label="client" />
        <Arrow
          from={{ x: CLIENT_X + 58, y: ROW_Y }}
          to={{ x: APP_X - 84, y: ROW_Y }}
          progress={fadeIn(frame, 6, 16)}
          color={palette.client}
          width={2.4}
          label="links.example.com"
        />
        <Server x={APP_X} y={ROW_Y} width={148} label="one instance" sublabel=":8080" />
      </g>

      <g opacity={fadeIn(frame, 20, 16)}>
        <Region x={700} y={224} width={470} height={208} label="state" color={palette.warn} />
        <Caption
          x={935}
          y={296}
          lines={[
            'every short link lives in this',
            "process's memory, so it lives",
            'exactly as long as the process',
          ]}
          size={20}
          color={palette.text}
          lineHeight={1.5}
        />
      </g>

      <Label
        x={WIDTH / 2}
        y={528}
        size={26}
        weight={700}
        color={palette.accent}
        opacity={fadeIn(frame, 44, 14)}
      >
        {'Next: move the state out'}
      </Label>
    </Stage>
  );
}

export default function DeployATinyApp() {
  return (
    <LessonVideo title={title} eyebrow="Your First System" cues={cues}>
      <Scene from={2.4} durationInSeconds={9.6} name="laptop">
        <LaptopScene />
      </Scene>

      <Scene from={12} durationInSeconds={31} name="deploy">
        <DeployScene />
      </Scene>

      <Scene from={43} durationInSeconds={18} name="config">
        <ConfigScene />
      </Scene>

      <Scene from={61} durationInSeconds={12} name="health">
        <HealthScene />
      </Scene>

      <Scene from={73} durationInSeconds={8.2} name="now">
        <NowScene />
      </Scene>
    </LessonVideo>
  );
}
