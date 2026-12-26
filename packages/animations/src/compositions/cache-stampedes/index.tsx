import { AbsoluteFill, useCurrentFrame } from 'remotion';
import {
  Arrow,
  Cache,
  CacheStampede,
  Caption,
  Database,
  FONT,
  Label,
  MONO_STACK,
  Packet,
  STAMPEDE_BUCKETS,
  Stage,
  countUp,
  easeOutCubic,
  fadeIn,
  heldEmphasis,
  progress,
  riseIn,
  usePalette,
  withAlpha,
  type StampedeMode,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CAPTION_BAND_HEIGHT, CONTENT, FPS, HEIGHT, WIDTH } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Stampedes, Thundering Herds, and Request Coalescing';
export const durationInFrames = narrationDuration(cues);
export { cues };

/* ------------------------------------------------------------------ scene 1
 * The stampede itself, as one diagram across four beats. The ten paths to the
 * origin are outlined from frame 0 and fill in as the spike builds, so the
 * right half of the frame is occupied before anything travels down it — the
 * alternative opens on an empty two thirds while the narration describes it.
 */
const FAN = 10;
const REQ_X = 168;
const CACHE_X = 580;
const DB_X = 1020;
const fanY = (i: number) => 164 + i * 38;

function StampedeScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const EXPIRES = 6 * FPS;
  const SPIKE = 11.5 * FPS;
  const VERDICT = 17.6 * FPS;

  const expired = frame >= EXPIRES;
  const spike = progress(frame, SPIKE, 60, easeOutCubic);
  const lit = Math.round(spike * FAN);
  const originRate = expired ? countUp(frame, SPIKE, 60, 10000) : 2;
  const secondsLeft = Math.max(0, 4 - frame / FPS);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={62} size={FONT.heading} color={palette.textMuted}>
        {'One key, and the half second after it expires'}
      </Label>

      {Array.from({ length: FAN }, (_, i) => (
        <g key={`req-${i}`}>
          <Packet at={{ x: REQ_X, y: fanY(i) }} size={13} color={palette.client} />
          <Arrow
            from={{ x: REQ_X + 16, y: fanY(i) }}
            to={{ x: CACHE_X - 96, y: CONTENT.centreY }}
            color={palette.client}
            width={1.4}
            opacity={0.45}
            head={false}
          />
        </g>
      ))}
      <Label x={REQ_X} y={fanY(FAN - 1) + 40} size={15} color={palette.textMuted}>
        {'10,000 requests a second'}
      </Label>
      <Label x={REQ_X} y={fanY(FAN - 1) + 64} size={15} color={palette.textMuted}>
        {'all wanting product:42'}
      </Label>

      <Cache
        x={CACHE_X}
        y={CONTENT.centreY}
        width={184}
        height={120}
        label="Cache"
        status={expired ? 'danger' : 'ok'}
        highlight={expired ? 1 : 0}
      />
      <text
        x={CACHE_X}
        y={CONTENT.centreY + 114}
        textAnchor="middle"
        fontSize={19}
        fontWeight={700}
        fill={expired ? palette.danger : palette.ok}
        style={{ fontFamily: MONO_STACK }}
      >
        {expired ? 'product:42 expired' : `fresh, ${secondsLeft.toFixed(1)}s left`}
      </text>

      {/* Outlined from the first frame; each path lights as the spike builds. */}
      {Array.from({ length: FAN }, (_, i) => (
        <g key={`fan-${i}`}>
          <Arrow
            from={{ x: CACHE_X + 100, y: CONTENT.centreY }}
            to={{ x: 856, y: fanY(i) }}
            color={i < lit ? palette.danger : palette.border}
            width={i < lit ? 2.2 : 1.2}
            opacity={i < lit ? 0.95 : 0.3}
            head={false}
          />
          <Packet
            at={{ x: 868, y: fanY(i) }}
            size={12}
            color={i < lit ? palette.danger : palette.border}
          />
        </g>
      ))}
      <line
        x1={886}
        y1={fanY(0)}
        x2={886}
        y2={fanY(FAN - 1)}
        stroke={lit > 0 ? palette.danger : palette.border}
        strokeWidth={1.5}
        opacity={0.6}
      />
      <Arrow
        from={{ x: 886, y: CONTENT.centreY }}
        to={{ x: DB_X - 92, y: CONTENT.centreY }}
        color={lit > 0 ? palette.danger : palette.border}
        width={4}
        opacity={lit > 0 ? 1 : 0.35}
      />
      <Label x={886} y={fanY(0) - 22} size={14} color={palette.textMuted}>
        {'every miss fetches for itself'}
      </Label>

      <Database
        x={DB_X}
        y={CONTENT.centreY}
        width={168}
        height={150}
        label="Origin"
        status={lit > 3 ? 'danger' : 'idle'}
        highlight={lit > 3 ? 1 : 0}
      />
      <text
        x={DB_X}
        y={CONTENT.centreY + 132}
        textAnchor="middle"
        fontSize={30}
        fontWeight={700}
        fill={lit > 0 ? palette.danger : palette.textMuted}
        style={{ fontFamily: MONO_STACK }}
      >
        {`${Math.round(originRate).toLocaleString('en-GB')} /s`}
      </text>
      <Label x={DB_X} y={CONTENT.centreY + 158} size={14} color={palette.textMuted}>
        {'requests reaching the origin'}
      </Label>

      <g opacity={heldEmphasis(frame, VERDICT, 0.25, 18)}>
        <rect
          x={CONTENT.centreX - 340}
          y={540}
          width={680}
          height={58}
          rx={10}
          fill={withAlpha(palette.danger, 0.13)}
          stroke={palette.danger}
          strokeWidth={2}
        />
        <Label x={CONTENT.centreX} y={569} size={20} weight={700} color={palette.danger}>
          {'Nothing failed. An expiry somebody typed once did this'}
        </Label>
      </g>
      <Caption
        x={CONTENT.centreX}
        y={110}
        lines={[
          'Every request that misses before the first fetch returns goes to the origin itself',
        ]}
        size={FONT.caption}
        opacity={expired ? 1 : 0.5}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2
 * One chart, five mitigations. The axes, the readouts and the unmitigated peak
 * line are the same object throughout, so the modes are beats inside one scene
 * and a flattened chart is read against the spike it replaced.
 */
interface ModeBeat {
  at: number;
  until: number;
  mode: StampedeMode;
}

const MODE_BEATS: readonly ModeBeat[] = [
  { at: 0, until: 6.5, mode: 'none' },
  { at: 6.5, until: 19, mode: 'coalesce' },
  { at: 19, until: 25, mode: 'jitter' },
  { at: 25, until: 31, mode: 'both' },
  { at: 31, until: 37.5, mode: 'early' },
];

function MitigationScene() {
  const frame = useCurrentFrame();
  const seconds = frame / FPS;

  let index = 0;
  for (let i = 0; i < MODE_BEATS.length; i += 1) {
    if (seconds >= (MODE_BEATS[i] as ModeBeat).at) index = i;
  }
  const beat = MODE_BEATS[index] as ModeBeat;

  // The playhead crosses the whole 24 seconds of simulated time inside the
  // beat, however long that beat is.
  const sweepFrames = STAMPEDE_BUCKETS * 2;
  const beatFrames = Math.round((beat.until - beat.at) * FPS);
  const since = frame - Math.round(beat.at * FPS);
  const local = Math.min(sweepFrames, Math.round((since * sweepFrames) / beatFrames));

  return (
    <AbsoluteFill
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: 36,
        paddingBottom: CAPTION_BAND_HEIGHT,
      }}
    >
      <div style={{ width: 1010, height: 579 }}>
        <CacheStampede presentation staticFrame={local} mode={beat.mode} />
      </div>
    </AbsoluteFill>
  );
}

/* ------------------------------------------------------------------ scene 3
 * The cold start. The whole curve is drawn at frame 0 — it is a shape, and a
 * shape revealed left to right is a shape the viewer cannot see yet.
 */
const CH_LEFT = 96;
const CH_RIGHT = 1184;
const CH_TOP = 150;
const CH_BOTTOM = 348;
const RESTART_T = 0.28;

const hitRateAt = (t: number): number =>
  t < RESTART_T ? 0.95 : 0.95 * (1 - Math.exp(-(t - RESTART_T) * 7));

const REMEDIES = [
  {
    title: 'Warm it first',
    lines: [
      'Replay a key list, or let a new',
      'node fill from a peer instead of',
      'from the origin.',
    ],
    at: 13,
  },
  {
    title: 'Ramp it in',
    lines: [
      'Bring it into traffic gradually,',
      'so the origin sees a slope',
      'rather than a step.',
    ],
    at: 13,
  },
  {
    title: 'Bound the fetches',
    lines: [
      'Cap concurrent origin requests,',
      'so a wrong ramp queues and',
      'sheds instead of falling over.',
    ],
    at: 13,
  },
];

const REM_W = 348;
const REM_GAP = 32;
const REM_LEFT = (WIDTH - (REM_W * 3 + REM_GAP * 2)) / 2;
const REM_TOP = 400;
const REM_H = 148;

function ColdStartScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const x = (t: number) => CH_LEFT + t * (CH_RIGHT - CH_LEFT);
  const y = (v: number) => CH_BOTTOM - v * (CH_BOTTOM - CH_TOP);
  const samples = Array.from({ length: 121 }, (_, i) => i / 120);
  const hitLine = samples.map((t) => `${x(t)},${y(hitRateAt(t))}`).join(' ');
  const originLine = samples.map((t) => `${x(t)},${y(1 - hitRateAt(t))}`).join(' ');

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={62} size={FONT.heading} color={palette.textMuted}>
        {'The case none of that covers: a cache that starts empty'}
      </Label>

      <line
        x1={CH_LEFT}
        y1={CH_BOTTOM}
        x2={CH_RIGHT}
        y2={CH_BOTTOM}
        stroke={palette.border}
        strokeWidth={1.5}
      />
      <line
        x1={CH_LEFT}
        y1={CH_TOP}
        x2={CH_RIGHT}
        y2={CH_TOP}
        stroke={palette.border}
        strokeWidth={1}
        opacity={0.5}
      />
      <polyline points={hitLine} fill="none" stroke={palette.ok} strokeWidth={3} />
      <polyline points={originLine} fill="none" stroke={palette.danger} strokeWidth={3} />

      <line
        x1={x(RESTART_T)}
        y1={CH_TOP - 24}
        x2={x(RESTART_T)}
        y2={CH_BOTTOM}
        stroke={palette.textMuted}
        strokeWidth={1.5}
        strokeDasharray="6 6"
      />
      <Label x={x(RESTART_T)} y={CH_TOP - 38} size={FONT.caption} weight={700} color={palette.text}>
        {'the cache restarts'}
      </Label>

      <Label
        x={CH_LEFT + 16}
        y={y(0.95) - 18}
        size={16}
        weight={700}
        color={palette.ok}
        anchor="start"
      >
        {'hit rate'}
      </Label>
      {/* Sits in the open gap between the two curves, 30px clear of the
       * origin-share line it names. Near the top of the chart the rising
       * hit-rate curve runs straight through the glyphs. At 16px bold the
       * line is ~264px wide, so it must start left of x=900 to stay inside
       * the plot: about 34 characters is the ceiling here. */}
      <Label
        x={x(0.5)}
        y={y(1 - hitRateAt(0.5)) - 30}
        size={16}
        weight={700}
        color={palette.danger}
        anchor="start"
      >
        {'share of reads reaching the origin'}
      </Label>
      <Label
        x={CH_RIGHT}
        y={CH_BOTTOM + 22}
        size={FONT.sublabel}
        color={palette.textMuted}
        anchor="end"
      >
        {'time'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={372}
        lines={[
          'For a few minutes the origin is offered load it has never carried, because the cache has been carrying it',
        ]}
        size={FONT.caption}
        opacity={heldEmphasis(frame, 6.5 * FPS)}
      />

      {REMEDIES.map((remedy, i) => {
        const cx = REM_LEFT + i * (REM_W + REM_GAP);
        const emphasis = heldEmphasis(frame, remedy.at * FPS, 0.45, 16);
        return (
          <g key={remedy.title} opacity={emphasis}>
            <rect
              x={cx}
              y={REM_TOP}
              width={REM_W}
              height={REM_H}
              rx={10}
              fill={withAlpha(palette.ok, 0.07)}
              stroke={emphasis > 0.9 ? palette.ok : palette.border}
              strokeWidth={1.5}
            />
            <rect x={cx} y={REM_TOP + 16} width={3} height={REM_H - 32} rx={2} fill={palette.ok} />
            <Label
              x={cx + 24}
              y={REM_TOP + 38}
              size={20}
              weight={700}
              color={palette.text}
              anchor="start"
            >
              {remedy.title}
            </Label>
            <Caption x={cx + 24} y={REM_TOP + 72} lines={remedy.lines} size={15} anchor="start" />
          </g>
        );
      })}
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4 */
function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const { opacity, dy } = riseIn(frame, 2, 20, 18);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <g opacity={opacity} transform={`translate(0 ${dy})`}>
        <Label x={CONTENT.centreX} y={244} size={FONT.heading} color={palette.accent}>
          {'Of your hottest key, ask'}
        </Label>
        <Caption
          x={CONTENT.centreX}
          y={312}
          lines={['What happens in the half second', 'after it disappears?']}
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

export default function CacheStampedes() {
  return (
    <LessonVideo title={title} eyebrow="Caching" cues={cues}>
      <Scene from={2.4} durationInSeconds={23.6} name="the-spike">
        <StampedeScene />
      </Scene>

      <Scene from={26} durationInSeconds={37.5} name="mitigations">
        <MitigationScene />
      </Scene>

      <Scene from={63.5} durationInSeconds={19.5} name="cold-start">
        <ColdStartScene />
      </Scene>

      <Scene from={83} durationInSeconds={7.7} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
