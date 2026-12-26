import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  FONT,
  Label,
  MONO_STACK,
  Packet,
  Queue,
  Server,
  Stage,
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

export const title = 'Serving a Model: Batching, KV Cache, and GPU Scheduling';
export const durationInFrames = narrationDuration(cues);
export { cues };

const beat = (frame: number, at: number, rest = 0.45, duration = 16) =>
  heldEmphasis(frame, at * FPS, rest, duration);

/* ------------------------------------------------------------------ scene 1 */

/** Illustrative, and internally consistent: 80 total, 46 resident, 34 left,
 *  about 3.4 per long request, so ten slots. */
const MEM_ROWS = [
  { label: 'GPU memory', value: '80 GB', tone: 'text' as const },
  { label: 'model weights, resident', value: '\u2212 46 GB', tone: 'warn' as const },
  { label: 'left for requests', value: '= 34 GB', tone: 'ok' as const },
  { label: 'a long request holds', value: '\u00f7 3.4 GB', tone: 'data' as const },
  { label: 'concurrent requests', value: '= 10', tone: 'accent' as const },
];

const SLOTS = 10;

function MemoryIsCapacityScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const WEIGHTS = 6.1;
  const KV = 12.1;

  const weights = beat(frame, WEIGHTS, 0.4, 18);
  const kv = beat(frame, KV, 0.2, 18);
  const filled = interpolate(frame, [KV * FPS, (KV + 4.0) * FPS], [2, SLOTS + 1]);

  const BAR_X = 122;
  const BAR_W = 272;
  const BAR_TOP = 118;
  const BAR_BOTTOM = 568;
  const WEIGHT_TOP = 352;
  const slotH = (WEIGHT_TOP - BAR_TOP - 12) / SLOTS;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 16} size={FONT.heading} color={palette.textMuted}>
        {'The capacity is memory, and it is in bytes'}
      </Label>

      <rect
        x={BAR_X}
        y={BAR_TOP}
        width={BAR_W}
        height={BAR_BOTTOM - BAR_TOP}
        rx={12}
        fill="none"
        stroke={palette.border}
        strokeWidth={1.6}
      />

      {/* Weights: present from the first frame, because they always are. */}
      <rect
        x={BAR_X + 8}
        y={WEIGHT_TOP}
        width={BAR_W - 16}
        height={BAR_BOTTOM - WEIGHT_TOP - 8}
        rx={9}
        fill={withAlpha(palette.warn, 0.18 + 0.14 * weights)}
        stroke={palette.warn}
        strokeWidth={1.8}
      />
      <Label x={BAR_X + BAR_W / 2} y={WEIGHT_TOP + 56} size={20} weight={650} color={palette.warn}>
        {'model weights'}
      </Label>
      <Caption
        x={BAR_X + BAR_W / 2}
        y={WEIGHT_TOP + 92}
        lines={['loaded once, resident', 'for the life of the process']}
        size={16}
        lineHeight={1.5}
      />

      {/* Ten slots, outlined from the first frame, filling on the cue. */}
      {Array.from({ length: SLOTS }, (_, i) => {
        const y = WEIGHT_TOP - 12 - (i + 1) * slotH;
        const occupied = filled > i + 1;
        return (
          <rect
            key={i}
            x={BAR_X + 8}
            y={y + 2}
            width={BAR_W - 16}
            height={slotH - 4}
            rx={5}
            fill={occupied ? withAlpha(palette.data, 0.55) : 'none'}
            stroke={occupied ? palette.data : palette.border}
            strokeWidth={1.3}
            strokeDasharray={occupied ? undefined : '6 6'}
          />
        );
      })}
      <Label x={BAR_X + BAR_W / 2} y={BAR_TOP - 16} size={17} color={palette.data}>
        {'one key-value cache per request'}
      </Label>

      {/* The eleventh, which is the whole point of the cliff. It sits in the
          column beside the bar rather than above it, where the heading is. */}
      <g opacity={0.25 + 0.75 * Math.min(1, Math.max(0, filled - SLOTS))}>
        <rect
          x={440}
          y={166}
          width={192}
          height={54}
          rx={8}
          fill={withAlpha(palette.danger, 0.22)}
          stroke={palette.danger}
          strokeWidth={1.6}
        />
        <Label x={536} y={193} size={18} weight={650} color={palette.danger}>
          {'request 11'}
        </Label>
        <Arrow
          from={{ x: 440, y: 193 }}
          to={{ x: BAR_X + BAR_W + 10, y: 193 }}
          color={palette.danger}
          width={1.8}
        />
        <Caption
          x={536}
          y={250}
          lines={['queued, evicted,', 'or out of memory']}
          size={17}
          color={palette.danger}
          lineHeight={1.5}
        />
      </g>
      <Caption
        x={536}
        y={332}
        lines={[
          'The cliff is sharp.',
          'One more request than fits',
          'is not slightly slower —',
          'it does not run.',
        ]}
        size={17}
        color={palette.text}
        lineHeight={1.6}
      />

      {/* The arithmetic. */}
      <rect
        x={660}
        y={160}
        width={CONTENT.right - 660}
        height={300}
        rx={12}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      {MEM_ROWS.map((row, i) => {
        const y = 206 + i * 56;
        const lit = i <= 1 ? weights : kv;
        return (
          <g key={row.label} opacity={0.5 + 0.5 * lit}>
            <Label x={686} y={y} size={18} anchor="start" color={palette.textMuted}>
              {row.label}
            </Label>
            <text
              x={CONTENT.right - 26}
              y={y + 7}
              textAnchor="end"
              fontSize={23}
              fontWeight={700}
              fill={palette[row.tone]}
              style={{ fontFamily: MONO_STACK }}
            >
              {row.value}
            </text>
            {i === 3 ? (
              <line
                x1={686}
                y1={y + 26}
                x2={CONTENT.right - 26}
                y2={y + 26}
                stroke={palette.border}
                strokeWidth={1.2}
              />
            ) : null}
          </g>
        );
      })}
      <Caption
        x={660 + (CONTENT.right - 660) / 2}
        y={500}
        lines={[
          'A short request holds a fraction of that, a long one several times it \u2014',
          'so plan in tokens a second, never in requests a second.',
        ]}
        size={18}
        color={palette.text}
        opacity={0.35 + 0.65 * kv}
        lineHeight={1.5}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2 */

function meterBar(
  x: number,
  y: number,
  width: number,
  fill: number,
  tone: string,
  track: string,
  label: string,
  textColour: string,
) {
  return (
    <g>
      <Label x={x} y={y - 16} size={15} anchor="start" color={textColour}>
        {label}
      </Label>
      <rect x={x} y={y} width={width} height={16} rx={8} fill={track} />
      <rect x={x} y={y} width={width * fill} height={16} rx={8} fill={tone} />
    </g>
  );
}

function PrefillDecodeScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const PREFILL = 6.5;
  const DECODE = 13.0;

  const prefill = beat(frame, PREFILL, 0.45, 18);
  const decode = beat(frame, DECODE, 0.45, 18);
  const step = Math.floor(interpolate(frame, [DECODE * FPS, (DECODE + 5) * FPS], [0, 7]));

  const panel = (x: number, w: number, lit: number, title: string, tone: string) => (
    <g opacity={lit}>
      <rect
        x={x}
        y={128}
        width={w}
        height={340}
        rx={12}
        fill={palette.surface}
        stroke={tone}
        strokeWidth={1.6}
      />
      <Label x={x + w / 2} y={166} size={23} weight={650} color={tone}>
        {title}
      </Label>
    </g>
  );

  const halfW = (CONTENT.right - CONTENT.left - 36) / 2;
  const leftX = CONTENT.left;
  const rightX = CONTENT.left + halfW + 36;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 16} size={FONT.heading} color={palette.textMuted}>
        {'One request, two phases, two bottlenecks'}
      </Label>

      {panel(leftX, halfW, 0.55 + 0.45 * prefill, 'Prefill \u00b7 the whole prompt at once', palette.route)}
      {Array.from({ length: 24 }, (_, i) => (
        <rect
          key={i}
          x={leftX + 36 + (i % 12) * 38}
          y={200 + Math.floor(i / 12) * 34}
          width={30}
          height={26}
          rx={4}
          fill={withAlpha(palette.route, 0.75)}
          opacity={0.5 + 0.5 * prefill}
        />
      ))}
      <Arrow
        from={{ x: leftX + halfW / 2, y: 274 }}
        to={{ x: leftX + halfW / 2, y: 312 }}
        color={palette.route}
        width={2.2}
        opacity={0.5 + 0.5 * prefill}
      />
      <g opacity={0.5 + 0.5 * prefill}>
        {meterBar(leftX + 36, 352, halfW - 72, 0.94, palette.danger, palette.surfaceAlt, 'arithmetic units', palette.text)}
        {meterBar(leftX + 36, 406, halfW - 72, 0.3, palette.ok, palette.surfaceAlt, 'memory bandwidth', palette.text)}
        <Caption
          x={leftX + halfW / 2}
          y={448}
          lines={['compute-bound; cost grows with prompt length']}
          size={17}
          color={palette.route}
        />
      </g>

      {panel(rightX, halfW, 0.55 + 0.45 * decode, 'Decode \u00b7 one token at a time', palette.edge)}
      {Array.from({ length: 8 }, (_, i) => (
        <g key={i} opacity={0.5 + 0.5 * decode}>
          <rect
            x={rightX + 44 + i * 62}
            y={200}
            width={44}
            height={60}
            rx={5}
            fill={i <= step ? withAlpha(palette.edge, 0.7) : 'none'}
            stroke={palette.edge}
            strokeWidth={1.4}
            strokeDasharray={i <= step ? undefined : '6 6'}
          />
          {i <= step ? (
            <Arrow
              from={{ x: rightX + 66 + i * 62, y: 312 }}
              to={{ x: rightX + 66 + i * 62, y: 268 }}
              color={palette.textMuted}
              width={1.4}
              opacity={0.75}
            />
          ) : null}
        </g>
      ))}
      <g opacity={0.5 + 0.5 * decode}>
        <rect
          x={rightX + 36}
          y={312}
          width={halfW - 72}
          height={26}
          rx={5}
          fill={withAlpha(palette.warn, 0.3)}
          stroke={palette.warn}
          strokeWidth={1.4}
        />
        <Label x={rightX + halfW / 2} y={325} size={15} color={palette.text}>
          {'the whole weight matrix, read again every step'}
        </Label>
        {meterBar(rightX + 36, 376, halfW - 72, 0.26, palette.ok, palette.surfaceAlt, 'arithmetic units', palette.text)}
        {meterBar(rightX + 36, 424, halfW - 72, 0.96, palette.danger, palette.surfaceAlt, 'memory bandwidth', palette.text)}
      </g>
      <Caption
        x={rightX + halfW / 2}
        y={462}
        lines={['memory-bandwidth-bound; the arithmetic sits idle']}
        size={17}
        color={palette.edge}
        opacity={0.5 + 0.5 * decode}
      />

      <Caption
        x={CONTENT.centreX}
        y={524}
        lines={[
          'That asymmetry is the whole design: batching amortises the weight read across the batch,',
          'and one long prompt holds the arithmetic units while everyone else waits for a token.',
        ]}
        size={18}
        color={palette.text}
        lineHeight={1.5}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3 */

/** Eight requests through four slots, scheduled both ways. The makespans in
 *  the readouts are computed from these lengths, not asserted. */
const JOB_STEPS = [40, 8, 6, 9, 7, 40, 5, 8];
const BATCH_SLOTS = 4;

interface Run {
  slot: number;
  start: number;
  length: number;
  job: number;
}

const staticSchedule: Run[] = (() => {
  const runs: Run[] = [];
  let roundStart = 0;
  for (let r = 0; r * BATCH_SLOTS < JOB_STEPS.length; r += 1) {
    const round = JOB_STEPS.slice(r * BATCH_SLOTS, (r + 1) * BATCH_SLOTS);
    round.forEach((length, i) =>
      runs.push({ slot: i, start: roundStart, length, job: r * BATCH_SLOTS + i }),
    );
    roundStart += Math.max(...round);
  }
  return runs;
})();

const continuousSchedule: Run[] = (() => {
  const free = Array.from({ length: BATCH_SLOTS }, () => 0);
  return JOB_STEPS.map((length, job) => {
    let slot = 0;
    for (let i = 1; i < free.length; i += 1) if ((free[i] as number) < (free[slot] as number)) slot = i;
    const start = free[slot] as number;
    free[slot] = start + length;
    return { slot, start, length, job };
  });
})();

const makespan = (runs: Run[]) => Math.max(...runs.map((r) => r.start + r.length));

function BatchingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const STATIC = 6.5;
  const CONTINUOUS = 13.0;

  const staticLit = beat(frame, STATIC, 0.45, 18);
  const continuousLit = beat(frame, CONTINUOUS, 0.45, 18);

  const span = Math.max(makespan(staticSchedule), makespan(continuousSchedule));
  const X0 = CONTENT.left + 128;
  const X1 = CONTENT.right - 170;
  const atX = (t: number) => X0 + ((X1 - X0) * t) / span;

  const lane = (runs: Run[], top: number, tone: string, lit: number, heading: string) => (
    <g opacity={lit}>
      <Label x={CONTENT.left} y={top - 26} size={20} weight={650} anchor="start" color={tone}>
        {heading}
      </Label>
      {Array.from({ length: BATCH_SLOTS }, (_, s) => (
        <rect
          key={s}
          x={X0}
          y={top + s * 26}
          width={X1 - X0}
          height={22}
          rx={4}
          fill="none"
          stroke={palette.border}
          strokeWidth={1}
          strokeDasharray="5 5"
        />
      ))}
      {runs.map((run) => (
        <g key={run.job}>
          <rect
            x={atX(run.start)}
            y={top + run.slot * 26}
            width={Math.max(4, atX(run.start + run.length) - atX(run.start))}
            height={22}
            rx={4}
            fill={withAlpha(tone, 0.6)}
            stroke={tone}
            strokeWidth={1.2}
          />
        </g>
      ))}
      <line
        x1={atX(makespan(runs))}
        y1={top - 12}
        x2={atX(makespan(runs))}
        y2={top + BATCH_SLOTS * 26}
        stroke={palette.accent}
        strokeWidth={2}
      />
      <text
        x={atX(makespan(runs)) + 12}
        y={top + 46}
        fontSize={21}
        fontWeight={700}
        fill={palette.accent}
        style={{ fontFamily: MONO_STACK }}
      >
        {`${makespan(runs)} steps`}
      </text>
    </g>
  );

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 16} size={FONT.heading} color={palette.textMuted}>
        {'Eight requests, four slots, two schedulers'}
      </Label>

      {lane(staticSchedule, 180, palette.danger, 0.5 + 0.5 * staticLit, 'Static batching')}
      <Caption
        x={CONTENT.left}
        y={310}
        lines={['The batch returns when its slowest member does,', 'and nothing new starts until it drains.']}
        size={17}
        anchor="start"
        color={palette.textMuted}
        opacity={0.4 + 0.6 * staticLit}
        lineHeight={1.5}
      />

      {lane(continuousSchedule, 408, palette.ok, 0.5 + 0.5 * continuousLit, 'Continuous batching')}
      <Caption
        x={CONTENT.left}
        y={538}
        lines={[
          'A slot is freed the moment its request finishes, and the next waiting request takes it.',
          'Same hardware, same work, same eight replies \u2014 the schedule is the only difference.',
        ]}
        size={17}
        anchor="start"
        color={palette.textMuted}
        opacity={0.4 + 0.6 * continuousLit}
        lineHeight={1.5}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4 */

function AdmissionScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const BOUND = 6.0;
  const REFUSE = 12.0;

  const bound = beat(frame, BOUND, 0.4, 18);
  const refuse = beat(frame, REFUSE, 0.3, 18);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 16} size={FONT.heading} color={palette.textMuted}>
        {'Capacity that cannot burst'}
      </Label>

      <Label x={106} y={162} size={16} color={palette.textMuted}>
        {'arrivals'}
      </Label>
      {Array.from({ length: 4 }, (_, i) => (
        <Packet key={i} at={{ x: 106, y: 196 + i * 36 }} size={15} color={palette.client} />
      ))}
      <Arrow from={{ x: 142, y: 248 }} to={{ x: 208, y: 248 }} color={palette.textMuted} width={1.8} />

      <Queue x={318} y={248} width={176} height={74} slots={6} filled={5} label="bounded queue" />
      <Arrow from={{ x: 412, y: 248 }} to={{ x: 486, y: 248 }} color={palette.textMuted} width={1.8} />

      <Server x={592} y={248} width={160} height={110} label="model replica" sublabel="10 slots, hard-capped" />
      {Array.from({ length: 10 }, (_, i) => (
        <rect
          key={i}
          x={524 + (i % 5) * 28}
          y={224 + Math.floor(i / 5) * 24}
          width={22}
          height={18}
          rx={3}
          fill={withAlpha(palette.data, 0.75)}
        />
      ))}

      <g opacity={0.5 + 0.5 * bound}>
        <rect
          x={716}
          y={166}
          width={CONTENT.right - 716}
          height={92}
          rx={10}
          fill={palette.surface}
          stroke={palette.warn}
          strokeWidth={1.5}
        />
        <Label x={740} y={200} size={18} anchor="start" weight={650} color={palette.warn}>
          {'Adding a replica is not seconds'}
        </Label>
        <Caption
          x={740}
          y={226}
          lines={['Tens of gigabytes of weights to load before', 'it serves one token \u2014 minutes, if a GPU is free.']}
          size={16}
          anchor="start"
          lineHeight={1.5}
        />
      </g>

      {/* Shares a baseline with the replica's sublabel, which NodeFrame puts at
       *  248 + 110/2 + 24 + 17 = 344 and centres on 592, so that grey run starts
       *  at x=530. Centred on 300 and one word shorter, this ends near x=480 and
       *  the two no longer read as a single line. Keep it under 47 characters. */}
      <Label x={300} y={344} size={16} color={palette.warn} opacity={0.4 + 0.6 * bound}>
        {'bound it by predicted tokens, not request count'}
      </Label>

      {/* The two overload behaviours, side by side. */}
      {[
        {
          heading: 'Unbounded queue',
          lines: ['The request waits 30 seconds.', 'The client gave up at 10.', 'You spend capacity on a reply nobody reads.'],
          tone: palette.danger,
        },
        {
          heading: 'Admission control',
          lines: ['Refused at the door, immediately,', 'with how long to wait before retrying.', 'Capacity goes to requests still being waited on.'],
          tone: palette.ok,
        },
      ].map((card, i) => {
        const w = (CONTENT.right - CONTENT.left - 32) / 2;
        const x = CONTENT.left + i * (w + 32);
        return (
          <g key={card.heading} opacity={0.4 + 0.6 * refuse}>
            <rect
              x={x}
              y={396}
              width={w}
              height={168}
              rx={12}
              fill={refuse > 0.1 ? withAlpha(card.tone, 0.1) : 'none'}
              stroke={card.tone}
              strokeWidth={1.6}
              strokeDasharray={refuse > 0.9 ? undefined : '8 7'}
            />
            <Label x={x + w / 2} y={434} size={22} weight={650} color={card.tone}>
              {card.heading}
            </Label>
            <Caption x={x + w / 2} y={476} lines={[...card.lines]} size={17} color={palette.text} lineHeight={1.6} />
          </g>
        );
      })}
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5 */

function MultiModelScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const SHAPES = 6.0;
  const shapes = beat(frame, SHAPES, 0.4, 18);
  const swap = interpolate(frame, [20, 110], [0, 1]);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 16} size={FONT.heading} color={palette.textMuted}>
        {'Loading a second model is not a context switch'}
      </Label>

      <rect
        x={CONTENT.left}
        y={140}
        width={420}
        height={272}
        rx={12}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      <rect
        x={CONTENT.left + 24}
        y={266}
        width={372}
        height={124}
        rx={8}
        fill={withAlpha(palette.warn, 0.26)}
        stroke={palette.warn}
        strokeWidth={1.5}
      />
      <Label x={CONTENT.left + 210} y={328} size={19} weight={650} color={palette.warn}>
        {swap > 0.5 ? 'weights: model B' : 'weights: model A'}
      </Label>
      {Array.from({ length: 10 }, (_, i) => (
        <rect
          key={i}
          x={CONTENT.left + 24 + (i % 5) * 76}
          y={186 + Math.floor(i / 5) * 34}
          width={68}
          height={28}
          rx={4}
          fill={swap > 0.5 ? 'none' : withAlpha(palette.data, 0.6)}
          stroke={swap > 0.5 ? palette.danger : palette.data}
          strokeWidth={1.3}
          strokeDasharray={swap > 0.5 ? '5 5' : undefined}
        />
      ))}
      <Label x={CONTENT.left + 210} y={166} size={16} color={swap > 0.5 ? palette.danger : palette.data}>
        {swap > 0.5 ? 'every key-value cache: evicted' : 'ten requests in flight'}
      </Label>
      <Caption
        x={CONTENT.left + 210}
        y={444}
        lines={['Seconds to minutes to load,', 'and the requests in flight are gone.']}
        size={17}
        color={palette.danger}
        lineHeight={1.5}
      />

      {/* The two arrangements that do work. */}
      <g opacity={0.45 + 0.55 * shapes}>
        {[0, 1].map((i) => {
          const x = 560 + i * 336;
          return (
            <g key={i}>
              <rect
                x={x}
                y={140}
                width={312}
                height={272}
                rx={12}
                fill={palette.surface}
                stroke={i === 0 ? palette.compute : palette.accent}
                strokeWidth={1.6}
              />
              <Label x={x + 156} y={180} size={20} weight={650} color={i === 0 ? palette.compute : palette.accent}>
                {i === 0 ? 'A replica per model' : 'One base, many adapters'}
              </Label>
              {i === 0
                ? [0, 1, 2].map((k) => (
                    <g key={k}>
                      <rect
                        x={x + 28}
                        y={220 + k * 60}
                        width={256}
                        height={46}
                        rx={7}
                        fill={withAlpha(palette.compute, 0.2)}
                        stroke={palette.compute}
                        strokeWidth={1.3}
                      />
                      <Label x={x + 156} y={243 + k * 60} size={16}>
                        {`replica ${k + 1} \u00b7 model ${'ABC'[k] as string}`}
                      </Label>
                    </g>
                  ))
                : (
                    <g>
                      <rect
                        x={x + 28}
                        y={220}
                        width={256}
                        height={68}
                        rx={7}
                        fill={withAlpha(palette.warn, 0.24)}
                        stroke={palette.warn}
                        strokeWidth={1.4}
                      />
                      <Label x={x + 156} y={254} size={17}>
                        {'shared base weights'}
                      </Label>
                      {[0, 1, 2, 3].map((k) => (
                        <g key={k}>
                          <rect
                            x={x + 28 + k * 64}
                            y={312}
                            width={54}
                            height={44}
                            rx={6}
                            fill={withAlpha(palette.accent, 0.3)}
                            stroke={palette.accent}
                            strokeWidth={1.3}
                          />
                          <Label x={x + 55 + k * 64} y={334} size={14}>
                            {`a${k + 1}`}
                          </Label>
                        </g>
                      ))}
                      <Label x={x + 156} y={384} size={15} color={palette.textMuted}>
                        {'small per-customer tensors'}
                      </Label>
                    </g>
                  )}
            </g>
          );
        })}
        <Caption
          x={728 + 168}
          y={450}
          lines={[
            'The first is the default and costs idle capacity per model.',
            'The second only applies where the adapters share a base.',
          ]}
          size={17}
          color={palette.text}
          lineHeight={1.5}
        />
      </g>

      <rect
        x={CONTENT.left}
        y={514}
        width={CONTENT.right - CONTENT.left}
        height={62}
        rx={10}
        fill={withAlpha(palette.warn, 0.08)}
        stroke={palette.warn}
        strokeWidth={1.4}
      />
      <Label x={CONTENT.centreX} y={546} size={20} color={palette.text}>
        {'A model is not a process you can switch between. It is tens of gigabytes you can only replace.'}
      </Label>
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
        {'The capacity model, in one line'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={312}
        lines={['Tokens a second that fit in memory \u2014', 'and what happens to the one that does not.']}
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

export default function LlmServing() {
  return (
    <LessonVideo title={title} eyebrow="AI Infrastructure" cues={cues}>
      <Scene from={2.4} durationInSeconds={19.6} name="memory-is-capacity">
        <MemoryIsCapacityScene />
      </Scene>

      <Scene from={22} durationInSeconds={20} name="prefill-decode">
        <PrefillDecodeScene />
      </Scene>

      <Scene from={42} durationInSeconds={20} name="batching">
        <BatchingScene />
      </Scene>

      <Scene from={62} durationInSeconds={18} name="admission">
        <AdmissionScene />
      </Scene>

      <Scene from={80} durationInSeconds={12} name="multi-model">
        <MultiModelScene />
      </Scene>

      <Scene from={92} durationInSeconds={7.7} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
