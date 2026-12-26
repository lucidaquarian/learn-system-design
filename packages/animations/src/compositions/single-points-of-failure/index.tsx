import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Cache,
  Caption,
  Client,
  Database,
  Label,
  LoadBalancer,
  MONO_STACK,
  Region,
  Server,
  Stage,
  fadeIn,
  heldEmphasis,
  riseIn,
  usePalette,
  withAlpha,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CONTENT, FPS, HEIGHT, WIDTH, stackTop } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Finding the Single Point of Failure';
export const durationInFrames = narrationDuration(cues);
export { cues };

const at = (seconds: number) => Math.round(seconds * FPS);
const HEADING_Y = CONTENT.top + 30;

const SCENE = {
  thumb: 2.4,
  fullLoad: 27.5,
  shared: 44,
  notRedundant: 56.5,
  price: 75,
  closing: 82,
} as const;

const local = (sceneStart: number, cue: number) => at(cue - sceneStart);

/**
 * Laid out so the lowest sublabel clears the verdict strip at the foot of the
 * frame, and so the diagram uses the full content width.
 */
const NODES = {
  client: { x: 150, y: 306 },
  lb: { x: 390, y: 306 },
  app0: { x: 660, y: 180 },
  app1: { x: 660, y: 306 },
  app2: { x: 660, y: 432 },
  cache: { x: 980, y: 220 },
  db: { x: 980, y: 402 },
} as const;

interface Cover {
  node: keyof typeof NODES;
  cue: number;
  verdict: string;
  tone: 'danger' | 'ok' | 'warn';
}

const COVERS: Cover[] = [
  { node: 'lb', cue: 7.0, verdict: 'Nothing arrives at all.', tone: 'danger' },
  { node: 'app0', cue: 12.0, verdict: 'The other two carry it.', tone: 'ok' },
  {
    node: 'cache',
    cue: 17.0,
    verdict: 'Slower, still correct \u2014 if the database can take the load.',
    tone: 'warn',
  },
  { node: 'db', cue: 22.0, verdict: 'Every write in the system fails.', tone: 'danger' },
];

/**
 * Scene 1 — one diagram, covered box by box.
 *
 * The whole system is drawn from the first frame and never rebuilt; the only
 * thing that moves is which box is under the thumb and what the verdict strip
 * says, which is the technique the lesson is teaching.
 */
function ThumbScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  let active: Cover | null = null;
  for (const cover of COVERS) if (frame >= local(SCENE.thumb, cover.cue)) active = cover;

  const covered = (key: keyof typeof NODES) => active?.node === key;

  const thumb = (key: keyof typeof NODES) => {
    const node = NODES[key];
    const landed = active ? local(SCENE.thumb, active.cue) : 0;
    return (
      <g opacity={fadeIn(frame, landed, 8)}>
        <circle
          cx={node.x}
          cy={node.y}
          r={46}
          fill={withAlpha(palette.bg, 0.78)}
          stroke={palette.danger}
          strokeWidth={3}
        />
        <line
          x1={node.x - 22}
          y1={node.y - 22}
          x2={node.x + 22}
          y2={node.y + 22}
          stroke={palette.danger}
          strokeWidth={4}
        />
        <line
          x1={node.x + 22}
          y1={node.y - 22}
          x2={node.x - 22}
          y2={node.y + 22}
          stroke={palette.danger}
          strokeWidth={4}
        />
      </g>
    );
  };

  const edge = (from: { x: number; y: number }, to: { x: number; y: number }, dim: boolean) => (
    <Arrow
      from={from}
      to={to}
      color={dim ? palette.border : palette.route}
      width={2}
      opacity={dim ? 0.4 : 1}
    />
  );

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={HEADING_Y} size={24} color={palette.textMuted}>
        {'Cover one box at a time: what still works?'}
      </Label>

      {edge({ x: 202, y: 306 }, { x: 334, y: 306 }, covered('lb'))}
      {edge({ x: 446, y: 306 }, { x: 600, y: 186 }, covered('lb') || covered('app0'))}
      {edge({ x: 446, y: 306 }, { x: 600, y: 306 }, covered('lb'))}
      {edge({ x: 446, y: 306 }, { x: 600, y: 426 }, covered('lb'))}
      {edge({ x: 720, y: 288 }, { x: 918, y: 224 }, covered('cache'))}
      {edge({ x: 720, y: 324 }, { x: 918, y: 398 }, covered('db'))}

      <Client x={NODES.client.x} y={NODES.client.y} width={104} height={82} label="client" />
      <LoadBalancer
        x={NODES.lb.x}
        y={NODES.lb.y}
        width={112}
        height={82}
        label="balancer"
        sublabel="one"
        dimmed={covered('lb')}
      />
      {(['app0', 'app1', 'app2'] as const).map((key, i) => (
        <Server
          key={key}
          x={NODES[key].x}
          y={NODES[key].y}
          width={120}
          height={82}
          label="app"
          sublabel={`instance ${i + 1}`}
          dimmed={covered(key)}
        />
      ))}
      <Cache
        x={NODES.cache.x}
        y={NODES.cache.y}
        width={124}
        height={82}
        label="cache"
        dimmed={covered('cache')}
      />
      <Database
        x={NODES.db.x}
        y={NODES.db.y}
        width={124}
        height={88}
        label="primary"
        sublabel="all writes"
        dimmed={covered('db')}
      />

      {active ? thumb(active.node) : null}

      {/* The verdict strip is the same shape on every beat, so the frame never
          reflows underneath the viewer. */}
      <rect
        x={CONTENT.left}
        y={CONTENT.bottom - 76}
        width={CONTENT.right - CONTENT.left}
        height={72}
        rx={12}
        fill={active ? withAlpha(palette[active.tone], 0.12) : palette.surface}
        stroke={active ? palette[active.tone] : palette.border}
        strokeWidth={2}
        strokeDasharray={active ? undefined : '10 8'}
      />
      <Label
        x={CONTENT.centreX}
        y={CONTENT.bottom - 30}
        size={29}
        color={active ? palette[active.tone] : palette.textMuted}
      >
        {active?.verdict ?? 'If this disappeared right now, what would still work?'}
      </Label>
    </Stage>
  );
}

/** Scene 2 — redundancy you cannot afford to use, and the promotion nobody owns. */
function FullLoadScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const BUSY = local(SCENE.fullLoad, 33.0);
  const PROMOTE = local(SCENE.fullLoad, 38.5);

  const COL_W = 500;
  const leftX = CONTENT.left + 40;
  const rightX = CONTENT.right - COL_W - 40;
  const TOP = 152;

  const utilisation = (x: number, y: number, pct: number, over: boolean, label: string) => (
    <g>
      <rect
        x={x}
        y={y}
        width={COL_W}
        height={40}
        rx={8}
        fill={palette.surfaceAlt}
        stroke={palette.border}
        strokeWidth={1.5}
      />
      <rect
        x={x + 2}
        y={y + 2}
        width={Math.min(1, pct / 100) * (COL_W - 4)}
        height={36}
        rx={6}
        fill={over ? palette.danger : palette.ok}
        fillOpacity={0.8}
      />
      <Label x={x + 12} y={y + 27} size={21} anchor="start" color={palette.text}>
        {label}
      </Label>
      <text
        x={x + COL_W - 12}
        y={y + 28}
        textAnchor="end"
        fontSize={22}
        fontWeight={700}
        // Always the text colour: an over-capacity bar fills its whole width,
        // and a danger-red figure on a danger-red bar cannot be read.
        fill={palette.text}
        style={{ fontFamily: MONO_STACK }}
      >
        {`${pct}%`}
      </text>
    </g>
  );

  const column = (x: number, heading: string, before: number, after: number, over: boolean) => (
    <g>
      <Label x={x} y={TOP} size={27} anchor="start" color={palette.text}>
        {heading}
      </Label>
      {utilisation(x, TOP + 24, before, false, 'instance 1')}
      {utilisation(x, TOP + 76, before, false, 'instance 2')}
      <Label x={x + COL_W / 2} y={TOP + 158} size={23} color={palette.textMuted}>
        {'one of them is lost'}
      </Label>
      <g opacity={fadeIn(frame, BUSY, 16)}>
        {utilisation(x, TOP + 176, after, over, 'the survivor')}
        <Label x={x + COL_W / 2} y={TOP + 254} size={25} color={over ? palette.danger : palette.ok}>
          {over ? 'two single points of failure' : 'genuinely redundant'}
        </Label>
      </g>
    </g>
  );

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={HEADING_Y} size={24} color={palette.textMuted}>
        {'Ask it again at full load, not at idle'}
      </Label>

      {column(leftX, 'running at 40%', 40, 80, false)}
      {column(rightX, 'running at 80%', 80, 160, true)}

      {/* Outlined from the first frame: the promotion question occupies its
          slot before the narration reaches it. */}
      <rect
        x={CONTENT.left + 40}
        y={CONTENT.bottom - 110}
        width={CONTENT.right - CONTENT.left - 80}
        height={86}
        rx={12}
        fill={frame >= PROMOTE ? withAlpha(palette.warn, 0.1) : 'none'}
        stroke={frame >= PROMOTE ? palette.warn : palette.border}
        strokeWidth={1.5}
        strokeDasharray={frame >= PROMOTE ? undefined : '10 8'}
      />
      <Caption
        x={CONTENT.centreX}
        y={CONTENT.bottom - 76}
        lines={['A standby that nothing promotes is not redundancy.']}
        size={26}
        color={frame >= PROMOTE ? palette.warn : palette.textMuted}
      />
      <Caption
        x={CONTENT.centreX}
        y={CONTENT.bottom - 42}
        lines={['It is a second copy of the data and a runbook.']}
        size={24}
        color={palette.textMuted}
        opacity={fadeIn(frame, PROMOTE + 10, 14)}
      />
    </Stage>
  );
}

/** Things that sit underneath every instance without being drawn. */
const SHARED_THINGS = [
  'config store',
  'DNS record',
  'certificate',
  'deploy pipeline',
  'one engineer',
];

/** Scene 3 — the redundancy above, and the single thing underneath it. */
function SharedScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const NAME = local(SCENE.shared, 50.0);
  const SERVER_Y = 208;
  const BAR_Y = 384;
  const BAR_H = 76;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={HEADING_Y} size={24} color={palette.textMuted}>
        {'Three of everything, and one of the things underneath'}
      </Label>

      {[0, 1, 2].map((i) => {
        const x = CONTENT.centreX + (i - 1) * 300;
        return (
          <g key={i}>
            <Server x={x} y={SERVER_Y} width={150} height={88} label="app" sublabel="redundant" />
            <line
              x1={x}
              y1={SERVER_Y + 88}
              x2={x}
              y2={BAR_Y}
              stroke={palette.danger}
              strokeWidth={2.5}
              opacity={0.75}
            />
          </g>
        );
      })}

      <rect
        x={CONTENT.left}
        y={BAR_Y}
        width={CONTENT.right - CONTENT.left}
        height={BAR_H}
        rx={12}
        fill={withAlpha(palette.danger, 0.12)}
        stroke={palette.danger}
        strokeWidth={2}
      />
      <Label x={CONTENT.centreX} y={BAR_Y + 46} size={28} color={palette.danger}>
        {'shared by all three, and drawn by nobody'}
      </Label>

      {SHARED_THINGS.map((thing, i) => {
        const w = 206;
        const gap = 18;
        const firstX =
          CONTENT.centreX - (SHARED_THINGS.length * w + (SHARED_THINGS.length - 1) * gap) / 2;
        const x = firstX + i * (w + gap);
        return (
          <g key={thing} opacity={heldEmphasis(frame, NAME + i * 9, 0.5)}>
            <rect
              x={x}
              y={BAR_Y + BAR_H + 26}
              width={w}
              height={58}
              rx={10}
              fill={palette.surface}
              stroke={palette.danger}
              strokeWidth={1.5}
            />
            {/* 15 characters at size 22 is the ceiling in a 206px chip. */}
            <Label x={x + w / 2} y={BAR_Y + BAR_H + 62} size={22} color={palette.text}>
              {thing}
            </Label>
          </g>
        );
      })}

      <Caption
        x={CONTENT.centreX}
        y={CONTENT.bottom - 2}
        lines={['Redundancy does nothing about a thing all the copies share.']}
        size={27}
        color={palette.text}
        opacity={heldEmphasis(frame, NAME, 0.35)}
      />
    </Stage>
  );
}

const SHARED_LIST = [
  { label: 'the power feed', cue: 56.5 },
  { label: 'the top-of-rack switch', cue: 58.5 },
  { label: "the zone's network", cue: 60.5 },
  { label: 'the same build, and its bugs', cue: 63.0 },
  { label: 'the same configuration', cue: 65.5 },
  { label: 'the operator who deploys', cue: 67.5 },
];

/**
 * Scene 4 — three replicas, drawn inside everything they are inside.
 *
 * The nested boundaries are solid: a rack, a zone and a region are groupings
 * you cannot redraw, which is the distinction D-030 asks a solid Region to
 * carry.
 */
function NotRedundantScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const LIST_X = 756;
  const listTop = stackTop(SHARED_LIST.length, 48, 10) + 14;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={HEADING_Y} size={24} color={palette.textMuted}>
        {'Three replicas, and everything they are inside'}
      </Label>

      {/* Solid, per D-030: a rack, a zone and a region are boundaries you
          cannot redraw, not groupings anyone chose. */}
      <Region x={96} y={128} width={600} height={404} label="region" color={palette.route} solid />
      <Region x={136} y={184} width={520} height={318} label="zone" color={palette.edge} solid />
      <Region x={176} y={240} width={440} height={234} label="rack" color={palette.danger} solid />

      {/* Unlabelled: three per-cylinder labels crowd a stack this tight, and
          the count is what matters rather than which replica is which. */}
      {[0, 1, 2].map((i) => (
        <Database key={i} x={396} y={292 + i * 64} width={168} height={48} />
      ))}
      <Label x={396} y={458} size={22} color={palette.textMuted}>
        {'three replicas'}
      </Label>

      <Label x={LIST_X} y={listTop - 36} size={26} anchor="start" color={palette.danger}>
        {'what the three copies share'}
      </Label>
      {SHARED_LIST.map((item, i) => {
        const y = listTop + i * 58;
        const spoken = local(SCENE.notRedundant, item.cue);
        return (
          <g key={item.label} opacity={heldEmphasis(frame, spoken, 0.5)}>
            <rect
              x={LIST_X}
              y={y}
              width={CONTENT.right - LIST_X}
              height={48}
              rx={9}
              fill={frame >= spoken ? withAlpha(palette.danger, 0.1) : palette.surface}
              stroke={palette.border}
              strokeWidth={1.5}
            />
            <Label x={LIST_X + 18} y={y + 31} size={23} anchor="start" color={palette.text}>
              {item.label}
            </Label>
          </g>
        );
      })}

      <Caption
        x={CONTENT.centreX}
        y={CONTENT.bottom - 2}
        lines={['Stop counting copies. List what the copies have in common.']}
        size={27}
        color={palette.accent}
        opacity={heldEmphasis(frame, local(SCENE.notRedundant, 69.0), 0.35)}
      />
    </Stage>
  );
}

/** Scene 5 — the two sides of the decision, side by side. */
function PriceScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const CARD_W = 520;
  const CARD_H = 258;
  const cardY = stackTop(1, CARD_H) - 16;
  const leftX = CONTENT.centreX - CARD_W - 28;
  const rightX = CONTENT.centreX + 28;

  const card = (x: number, heading: string, lines: string[], colour: string) => (
    <g>
      <rect
        x={x}
        y={cardY}
        width={CARD_W}
        height={CARD_H}
        rx={14}
        fill={withAlpha(colour, 0.09)}
        stroke={colour}
        strokeWidth={2}
      />
      <Label x={x + CARD_W / 2} y={cardY + 48} size={27} color={colour}>
        {heading}
      </Label>
      <Caption
        x={x + CARD_W / 2}
        y={cardY + 108}
        lines={lines}
        size={23}
        color={palette.text}
        lineHeight={1.6}
      />
    </g>
  );

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={HEADING_Y} size={24} color={palette.textMuted}>
        {'Removing one is not automatically right'}
      </Label>

      {card(
        leftX,
        'what the outage costs',
        ['an hour down, times', 'how often you expect it', 'over three years'],
        palette.warn,
      )}
      {card(
        rightX,
        'what removing it costs',
        ['a failover to build,', 'to test, and to operate', '\u2014 and it can fail too'],
        palette.route,
      )}

      <Caption
        x={CONTENT.centreX}
        y={CONTENT.bottom - 44}
        lines={['An accepted single point of failure is a position.']}
        size={27}
        color={palette.textMuted}
        opacity={heldEmphasis(frame, 20, 0.4)}
      />
      <Caption
        x={CONTENT.centreX}
        y={CONTENT.bottom - 4}
        lines={['An undiscovered one is a surprise.']}
        size={27}
        color={palette.danger}
        opacity={fadeIn(frame, 40, 16)}
      />
    </Stage>
  );
}

/** Scene 6 — the question to take back to your own diagram. */
function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const { opacity, dy } = riseIn(frame, 2, 20, 18);
  const top = stackTop(1, 200);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <g opacity={opacity} transform={`translate(0 ${dy})`}>
        <Label x={CONTENT.centreX} y={top} size={26} color={palette.accent}>
          {'The question to ask'}
        </Label>
        <Caption
          x={CONTENT.centreX}
          y={top + 90}
          lines={['What does every copy of this share,', 'and who promotes the survivor?']}
          size={44}
          color={palette.text}
          lineHeight={1.4}
        />
        <rect
          x={CONTENT.centreX - 44}
          y={top + 218}
          width={88}
          height={4}
          rx={2}
          fill={palette.accent}
          opacity={fadeIn(frame, 16, 14)}
        />
      </g>
    </Stage>
  );
}

export default function SinglePointsOfFailure() {
  return (
    <LessonVideo title={title} eyebrow="Foundations of Scale" cues={cues}>
      <Scene from={SCENE.thumb} durationInSeconds={25.1} name="thumb-test">
        <ThumbScene />
      </Scene>
      <Scene from={SCENE.fullLoad} durationInSeconds={16.5} name="at-full-load">
        <FullLoadScene />
      </Scene>
      <Scene from={SCENE.shared} durationInSeconds={12.5} name="not-boxes">
        <SharedScene />
      </Scene>
      <Scene from={SCENE.notRedundant} durationInSeconds={18.5} name="shared-domains">
        <NotRedundantScene />
      </Scene>
      <Scene from={SCENE.price} durationInSeconds={7} name="price-it">
        <PriceScene />
      </Scene>
      <Scene from={SCENE.closing} durationInSeconds={7.7} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
