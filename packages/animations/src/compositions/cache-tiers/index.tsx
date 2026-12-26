import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  FONT,
  Label,
  MONO_STACK,
  Stage,
  fadeIn,
  heldEmphasis,
  riseIn,
  usePalette,
  withAlpha,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CONTENT, FPS, HEIGHT, WIDTH } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Browser, CDN, App, and DB Cache Tiers';
export const durationInFrames = narrationDuration(cues);
export { cues };

/* ------------------------------------------------------------------- shared
 * The same five tiers, in the same order and the same colours, in scene 1 and
 * scene 3. The row geometry is shared so the two scenes agree about where a
 * tier lives even though they cut between them.
 */
interface Tier {
  name: string;
  holds: string[];
  ttl: string;
  reach: string;
  reachable: 'auto' | 'yes' | 'api' | 'no';
  colour: 'data' | 'cache' | 'route' | 'edge' | 'client';
}

const TIERS: readonly Tier[] = [
  {
    name: 'Buffer pool',
    holds: ['Disk pages, inside', 'the database'],
    ttl: 'never stale',
    reach: 'nothing to do',
    reachable: 'auto',
    colour: 'data',
  },
  {
    name: 'Application cache',
    holds: ['Your keys, in Redis', 'or Memcached'],
    ttl: '60s',
    reach: 'DEL product:42',
    reachable: 'yes',
    colour: 'cache',
  },
  {
    name: 'Gateway',
    holds: ['Whole responses,', 'keyed by URL'],
    ttl: '300s',
    reach: 'purge API',
    reachable: 'api',
    colour: 'route',
  },
  {
    name: 'CDN',
    holds: ['The same, in 300', 'places at once'],
    ttl: '600s',
    reach: 'purge API',
    reachable: 'api',
    colour: 'edge',
  },
  {
    name: 'Browser',
    holds: ['Cache-Control, on', "someone else's machine"],
    ttl: '86,400s',
    reach: 'nothing at all',
    reachable: 'no',
    colour: 'client',
  },
];

const CARD_W = 216;
const CARD_GAP = 18;
const cardX = (i: number) => CONTENT.left + i * (CARD_W + CARD_GAP);

/* ------------------------------------------------------------------ scene 1 */
const CARD_TOP = 196;
const CARD_H = 236;

function StackScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const reachColour = (tier: Tier) =>
    tier.reachable === 'no' ? palette.danger : tier.reachable === 'api' ? palette.warn : palette.ok;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={62} size={FONT.heading} color={palette.textMuted}>
        {'One object, five copies, four clocks'}
      </Label>

      {/* The axis the whole lesson turns on, held from frame 0. */}
      <g opacity={heldEmphasis(frame, 6.1 * FPS)}>
        <Arrow
          from={{ x: CONTENT.left + 20, y: 148 }}
          to={{ x: CONTENT.right - 20, y: 148 }}
          color={palette.border}
          width={2}
        />
        <Label
          x={CONTENT.left + 20}
          y={126}
          size={16}
          weight={700}
          color={palette.data}
          anchor="start"
        >
          {'nearer the data: slower, and yours to invalidate'}
        </Label>
        <Label
          x={CONTENT.right - 20}
          y={126}
          size={16}
          weight={700}
          color={palette.client}
          anchor="end"
        >
          {'nearer the user: faster, and out of reach'}
        </Label>
      </g>

      {TIERS.map((tier, i) => {
        const accent = palette[tier.colour];
        const emphasis = heldEmphasis(frame, (i < 2 ? 12.6 : 19.1) * FPS, 0.45, 16);
        const x = cardX(i);
        return (
          <g key={tier.name} opacity={emphasis}>
            <rect
              x={x}
              y={CARD_TOP}
              width={CARD_W}
              height={CARD_H}
              rx={12}
              fill={withAlpha(accent, 0.1)}
              stroke={emphasis > 0.9 ? accent : palette.border}
              strokeWidth={2}
            />
            <rect x={x} y={CARD_TOP} width={CARD_W} height={5} rx={2.5} fill={accent} />
            <Label x={x + CARD_W / 2} y={CARD_TOP + 42} size={20} weight={700} color={palette.text}>
              {tier.name}
            </Label>
            <Caption x={x + CARD_W / 2} y={CARD_TOP + 76} lines={tier.holds} size={14} />
            <rect
              x={x + 26}
              y={CARD_TOP + 126}
              width={CARD_W - 52}
              height={38}
              rx={8}
              fill={withAlpha(accent, 0.16)}
            />
            <text
              x={x + CARD_W / 2}
              y={CARD_TOP + 151}
              textAnchor="middle"
              fontSize={17}
              fontWeight={700}
              fill={accent}
              style={{ fontFamily: MONO_STACK }}
            >
              {tier.ttl}
            </text>
            <Label x={x + CARD_W / 2} y={CARD_TOP + 188} size={13} color={palette.textMuted}>
              {'to invalidate it'}
            </Label>
            <Label
              x={x + CARD_W / 2}
              y={CARD_TOP + 210}
              size={15}
              weight={700}
              color={reachColour(tier)}
            >
              {tier.reach}
            </Label>
          </g>
        );
      })}

      <Caption
        x={CONTENT.centreX}
        y={482}
        lines={['Each expiry measures the age of that copy, not the age of the data']}
        size={FONT.caption}
      />
      <g opacity={heldEmphasis(frame, 19.1 * FPS, 0.2, 16)}>
        <rect
          x={CONTENT.centreX - 318}
          y={524}
          width={636}
          height={54}
          rx={10}
          fill={withAlpha(palette.danger, 0.12)}
          stroke={palette.danger}
          strokeWidth={2}
        />
        <Label x={CONTENT.centreX} y={551} size={19} weight={700} color={palette.danger}>
          {'There is no purge API for a browser. There never was'}
        </Label>
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2
 * The ages adding up, drawn whole from frame 0: it is a shape, and a shape
 * revealed piece by piece is a shape the viewer cannot read yet. The cues move
 * the emphasis along it instead.
 */
const T_X0 = 214;
const T_X1 = 1180;
const T_MAX = 900;
const tAt = (seconds: number) => T_X0 + (seconds / T_MAX) * (T_X1 - T_X0);
const CDN_Y = 196;
const GW_Y = 292;
const LANE_H = 48;
const AXIS2_Y = 404;

function AgesAddScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const refill = heldEmphasis(frame, 6.5 * FPS, 0.3, 16);
  const verdict = heldEmphasis(frame, 13 * FPS, 0.2, 16);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={62} size={FONT.heading} color={palette.textMuted}>
        {'Why the ages add, instead of taking the longest'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={112}
        lines={['A 600-second edge refilling from a 300-second gateway at t = 290']}
        size={FONT.caption}
      />

      <Label
        x={CONTENT.left}
        y={CDN_Y + 30}
        size={17}
        weight={700}
        color={palette.edge}
        anchor="start"
      >
        {'CDN, 600s'}
      </Label>
      <Label
        x={CONTENT.left}
        y={GW_Y + 30}
        size={17}
        weight={700}
        color={palette.route}
        anchor="start"
      >
        {'Gateway, 300s'}
      </Label>

      {/* The edge node this lane follows holds nothing until t = 290, so its
       * first stretch is an outline: the slot the refill fills is on screen
       * from frame 0 rather than arriving with the refill. The gateway below
       * is holding the value computed at t = 0 throughout. */}
      <rect
        x={tAt(0)}
        y={CDN_Y}
        width={tAt(290) - tAt(0)}
        height={LANE_H}
        rx={6}
        fill="none"
        stroke={palette.border}
        strokeWidth={1.5}
        strokeDasharray="7 7"
      />
      <Label x={(tAt(0) + tAt(290)) / 2} y={CDN_Y + 30} size={15} color={palette.textMuted}>
        {'a node with no copy of its own'}
      </Label>
      <rect
        x={tAt(0)}
        y={GW_Y}
        width={tAt(300) - tAt(0)}
        height={LANE_H}
        rx={6}
        fill={withAlpha(palette.ok, 0.22)}
        stroke={palette.ok}
        strokeWidth={1.5}
      />
      <Label x={(tAt(0) + tAt(300)) / 2} y={GW_Y + 30} size={15} color={palette.text}>
        {'the value from t = 0'}
      </Label>

      {/* Second generation: the same bytes, re-dated. */}
      <g opacity={refill}>
        <rect
          x={tAt(290)}
          y={CDN_Y}
          width={tAt(890) - tAt(290)}
          height={LANE_H}
          rx={6}
          fill={withAlpha(palette.danger, 0.18)}
          stroke={palette.danger}
          strokeWidth={2}
        />
        <Label
          x={(tAt(290) + tAt(890)) / 2}
          y={CDN_Y + 30}
          size={15}
          weight={700}
          color={palette.danger}
        >
          {'the same bytes, marked fresh for 600 more'}
        </Label>
        <Arrow
          from={{ x: tAt(290) + 26, y: GW_Y - 4 }}
          to={{ x: tAt(290) + 26, y: CDN_Y + LANE_H + 6 }}
          color={palette.danger}
          width={2}
        />
      </g>
      <rect
        x={tAt(300)}
        y={GW_Y}
        width={tAt(T_MAX) - tAt(300)}
        height={LANE_H}
        rx={6}
        fill="none"
        stroke={palette.border}
        strokeWidth={1.5}
        strokeDasharray="7 7"
      />
      <Label x={(tAt(300) + tAt(T_MAX)) / 2} y={GW_Y + 30} size={15} color={palette.textMuted}>
        {'expired; it never hears about any of this'}
      </Label>

      <line
        x1={T_X0}
        y1={AXIS2_Y}
        x2={T_X1}
        y2={AXIS2_Y}
        stroke={palette.border}
        strokeWidth={1.5}
      />
      {[0, 150, 300, 450, 600, 750, 900].map((t) => (
        <g key={t}>
          <line
            x1={tAt(t)}
            y1={AXIS2_Y}
            x2={tAt(t)}
            y2={AXIS2_Y + 8}
            stroke={palette.border}
            strokeWidth={1.5}
          />
          <Label x={tAt(t)} y={AXIS2_Y + 28} size={FONT.sublabel} color={palette.textMuted}>
            {`${t}s`}
          </Label>
        </g>
      ))}
      <line
        x1={tAt(880)}
        y1={CDN_Y - 22}
        x2={tAt(880)}
        y2={AXIS2_Y}
        stroke={palette.danger}
        strokeWidth={1.5}
        strokeDasharray="6 6"
        opacity={verdict}
      />
      <Label
        x={tAt(880)}
        y={CDN_Y - 32}
        size={FONT.sublabel}
        weight={700}
        color={palette.danger}
        anchor="end"
      >
        {'a user reads here'}
      </Label>

      <g opacity={verdict}>
        <rect
          x={CONTENT.centreX - 380}
          y={458}
          width={760}
          height={58}
          rx={10}
          fill={withAlpha(palette.danger, 0.12)}
          stroke={palette.danger}
          strokeWidth={2}
        />
        <text
          x={CONTENT.centreX}
          y={495}
          textAnchor="middle"
          fontSize={22}
          fontWeight={700}
          fill={palette.danger}
          style={{ fontFamily: MONO_STACK }}
        >
          {'computed at t=0, served at t=880'}
        </text>
      </g>
      <Caption
        x={CONTENT.centreX}
        y={552}
        lines={[
          'The fix is an expiry that shortens as you move outward, or revalidation against the origin itself',
        ]}
        size={FONT.caption}
        opacity={heldEmphasis(frame, 19 * FPS)}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3 */
const CHIP_TOP = 170;
const CHIP_H = 126;

function ReachScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const version = heldEmphasis(frame, 6.5 * FPS, 0.3, 16);
  const html = heldEmphasis(frame, 13 * FPS, 0.25, 16);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={62} size={FONT.heading} color={palette.textMuted}>
        {'How far your invalidation reaches'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={112}
        lines={['Each hop outward gives up a little more control over the copy it is holding']}
        size={FONT.caption}
      />

      {TIERS.map((tier, i) => {
        const accent = tier.reachable === 'no' ? palette.danger : palette[tier.colour];
        const x = cardX(i);
        return (
          <g key={tier.name}>
            <rect
              x={x}
              y={CHIP_TOP}
              width={CARD_W}
              height={CHIP_H}
              rx={12}
              fill={withAlpha(accent, tier.reachable === 'no' ? 0.14 : 0.1)}
              stroke={accent}
              strokeWidth={tier.reachable === 'no' ? 2.5 : 1.5}
            />
            <Label x={x + CARD_W / 2} y={CHIP_TOP + 40} size={19} weight={700} color={palette.text}>
              {tier.name}
            </Label>
            <text
              x={x + CARD_W / 2}
              y={CHIP_TOP + 82}
              textAnchor="middle"
              fontSize={16}
              fontWeight={700}
              fill={
                tier.reachable === 'no'
                  ? palette.danger
                  : tier.reachable === 'api'
                    ? palette.warn
                    : palette.ok
              }
              style={{ fontFamily: MONO_STACK }}
            >
              {tier.reach}
            </text>
            <Label x={x + CARD_W / 2} y={CHIP_TOP + 108} size={13} color={palette.textMuted}>
              {tier.reachable === 'api' ? 'another system, which can fail' : ''}
            </Label>
          </g>
        );
      })}

      {/* How far a purge actually travels, and the wall it stops at. */}
      <rect
        x={CONTENT.left}
        y={CHIP_TOP + CHIP_H + 20}
        width={cardX(3) + CARD_W - CONTENT.left}
        height={10}
        rx={5}
        fill={withAlpha(palette.ok, 0.4)}
      />
      <Label
        x={CONTENT.left + 10}
        y={CHIP_TOP + CHIP_H + 54}
        size={15}
        weight={700}
        color={palette.ok}
        anchor="start"
      >
        {'a purge reaches this far'}
      </Label>
      <line
        x1={cardX(4) - CARD_GAP / 2}
        y1={CHIP_TOP - 12}
        x2={cardX(4) - CARD_GAP / 2}
        y2={CHIP_TOP + CHIP_H + 46}
        stroke={palette.danger}
        strokeWidth={3}
        strokeDasharray="10 7"
      />

      <g opacity={version}>
        <rect
          x={CONTENT.left}
          y={400}
          width={720}
          height={96}
          rx={12}
          fill={withAlpha(palette.ok, 0.08)}
          stroke={palette.ok}
          strokeWidth={1.5}
        />
        <Label
          x={CONTENT.left + 24}
          y={432}
          size={18}
          weight={700}
          color={palette.text}
          anchor="start"
        >
          {'What you cannot invalidate, you version'}
        </Label>
        <text
          x={CONTENT.left + 24}
          y={470}
          fontSize={19}
          fill={palette.textMuted}
          style={{ fontFamily: MONO_STACK }}
        >
          {'app.js'}
        </text>
        <Arrow
          from={{ x: CONTENT.left + 112, y: 464 }}
          to={{ x: CONTENT.left + 164, y: 464 }}
          color={palette.ok}
          width={2}
        />
        <text
          x={CONTENT.left + 180}
          y={470}
          fontSize={19}
          fontWeight={700}
          fill={palette.ok}
          style={{ fontFamily: MONO_STACK }}
        >
          {'app.3f9ac1.js'}
        </text>
        <Label x={CONTENT.left + 420} y={470} size={15} color={palette.textMuted} anchor="start">
          {'the old entry is unreachable, not wrong'}
        </Label>
      </g>

      <g opacity={html}>
        <rect
          x={CONTENT.left + 744}
          y={400}
          width={CONTENT.right - CONTENT.left - 744}
          height={96}
          rx={12}
          fill={withAlpha(palette.warn, 0.08)}
          stroke={palette.warn}
          strokeWidth={1.5}
        />
        <Label
          x={CONTENT.left + 768}
          y={432}
          size={18}
          weight={700}
          color={palette.text}
          anchor="start"
        >
          {'Except the one that names them'}
        </Label>
        <Caption
          x={CONTENT.left + 768}
          y={462}
          lines={['index.html stays short-lived, or', 'the deploy reaches nobody']}
          size={15}
          anchor="start"
        />
      </g>

      <Caption
        x={CONTENT.centreX}
        y={548}
        lines={[
          'Purge is a request to another system: eventually consistent, and worth an expiry behind it',
        ]}
        size={FONT.caption}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4 */
const PROBES = [
  {
    cmd: 'curl -I https://shop.example/p/42',
    headers: 'x-cache: HIT   age: 412',
    verdict: 'Stale, and 412 seconds old',
    note: 'Nothing behind the CDN can have produced this',
    tone: 'danger' as const,
  },
  {
    cmd: 'curl -I --resolve shop.example:443:<gateway>',
    headers: 'x-cache: MISS  age: 0',
    verdict: 'Correct',
    note: 'So the gateway, the app and the database are all fine',
    tone: 'ok' as const,
  },
  {
    cmd: 'the first hop that answers correctly',
    headers: 'sits just behind the stale copy',
    verdict: 'Found it',
    note: 'Purge that tier, then ask why the purge did not arrive',
    tone: 'accent' as const,
  },
];

const P_TOP = 164;
const P_H = 108;
const P_GAP = 18;

function DebugScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={62} size={FONT.heading} color={palette.textMuted}>
        {'Find the tier before you fix the data'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={112}
        lines={['Work from the outside in, and let each hop rule out everything behind it']}
        size={FONT.caption}
      />

      {PROBES.map((probe, i) => {
        const accent = palette[probe.tone];
        const y = P_TOP + i * (P_H + P_GAP);
        const emphasis = heldEmphasis(frame, i * 6.5 * FPS, 0.45, 16);
        return (
          <g key={probe.cmd} opacity={emphasis}>
            <rect
              x={CONTENT.left}
              y={y}
              width={CONTENT.right - CONTENT.left}
              height={P_H}
              rx={10}
              fill={withAlpha(accent, 0.07)}
              stroke={emphasis > 0.9 ? accent : palette.border}
              strokeWidth={1.5}
            />
            <rect x={CONTENT.left} y={y + 14} width={4} height={P_H - 28} rx={2} fill={accent} />
            <text
              x={CONTENT.left + 26}
              y={y + 44}
              fontSize={17}
              fill={palette.text}
              style={{ fontFamily: MONO_STACK }}
            >
              {probe.cmd}
            </text>
            <text
              x={CONTENT.left + 26}
              y={y + 78}
              fontSize={17}
              fontWeight={700}
              fill={accent}
              style={{ fontFamily: MONO_STACK }}
            >
              {probe.headers}
            </text>
            <Label
              x={CONTENT.right - 26}
              y={y + 44}
              size={19}
              weight={700}
              color={accent}
              anchor="end"
            >
              {probe.verdict}
            </Label>
            <Label
              x={CONTENT.right - 26}
              y={y + 76}
              size={15}
              color={palette.textMuted}
              anchor="end"
            >
              {probe.note}
            </Label>
          </g>
        );
      })}

      <g opacity={heldEmphasis(frame, 13 * FPS, 0.3, 16)}>
        <rect
          x={CONTENT.left}
          y={534}
          width={CONTENT.right - CONTENT.left}
          height={58}
          rx={10}
          fill={withAlpha(palette.accent, 0.1)}
          stroke={palette.accent}
          strokeWidth={1.5}
        />
        <Label x={CONTENT.centreX} y={562} size={18} weight={700} color={palette.accent}>
          {
            'Keep the cache and age headers on in production, and put the record version in the body'
          }
        </Label>
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5 */
function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const { opacity, dy } = riseIn(frame, 2, 20, 18);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <g opacity={opacity} transform={`translate(0 ${dy})`}>
        <Label x={CONTENT.centreX} y={244} size={FONT.heading} color={palette.accent}>
          {'For one object in your system'}
        </Label>
        <Caption
          x={CONTENT.centreX}
          y={312}
          lines={['How many copies exist, and', 'how old can the oldest be?']}
          size={40}
          color={palette.text}
          lineHeight={1.4}
        />
        <rect
          x={CONTENT.centreX - 38}
          y={424}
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

export default function CacheTiers() {
  return (
    <LessonVideo title={title} eyebrow="Caching" cues={cues}>
      <Scene from={2.4} durationInSeconds={25.6} name="the-stack">
        <StackScene />
      </Scene>

      <Scene from={28} durationInSeconds={25.5} name="ages-add">
        <AgesAddScene />
      </Scene>

      <Scene from={53.5} durationInSeconds={19.5} name="reach">
        <ReachScene />
      </Scene>

      <Scene from={73} durationInSeconds={19.5} name="debugging">
        <DebugScene />
      </Scene>

      <Scene from={92.5} durationInSeconds={7.7} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
