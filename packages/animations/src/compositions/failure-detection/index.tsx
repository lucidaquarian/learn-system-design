import { useCurrentFrame } from 'remotion';
import {
  Caption,
  FONT,
  Label,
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

export const title = 'Heartbeats, Gossip, and Knowing a Node Is Dead';
export const durationInFrames = narrationDuration(cues);
export { cues };

const beat = (frame: number, atSeconds: number, rest = 0.42, duration = 16) =>
  heldEmphasis(frame, atSeconds * FPS, rest, duration);

function beatIndex(frame: number, starts: readonly number[]) {
  const seconds = frame / FPS;
  let index = 0;
  for (let i = 0; i < starts.length; i += 1) {
    if (seconds >= (starts[i] as number)) index = i;
  }
  return index;
}

/* ------------------------------------------------------------------ scene 1 */

/** Two worlds that produce identical evidence. */
function AmbiguityScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const worlds = beat(frame, 5.6, 0.4, 16);
  const verdict = beat(frame, 11.6, 0.3, 16);

  const colW = 500;
  const gap = 48;
  const x0 = (WIDTH - (2 * colW + gap)) / 2;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 6} size={FONT.heading} color={palette.textMuted}>
        {'Node 3 has not answered for four seconds'}
      </Label>

      {[0, 1, 2, 3].map((i) => {
        const silent = i === 2;
        return (
          <Server
            key={i}
            x={340 + i * 200}
            y={176}
            width={164}
            height={82}
            label={`node ${i + 1}`}
            status={silent ? 'danger' : undefined}
            dimmed={silent}
          />
        );
      })}
      {/* A second line under node 3's own caption, not on top of it. The node
          caption baseline is y + height / 2 + 24 = 241 (see NodeFrame), so 242
          stacked the two strings on the same baseline and the glyphs
          interleaved. 263 clears the caption by 10px and the cards below
          (y = 296) by 32. */}
      <Label x={740} y={263} size={16} weight={650} color={palette.danger}>
        {'silent'}
      </Label>

      {[
        {
          i: 0,
          heading: 'It crashed',
          lines: ['The process is gone. It will', 'never answer again.'],
          tone: palette.danger,
        },
        {
          i: 1,
          heading: 'It paused',
          lines: ['Garbage collection. It answers', 'in another two seconds.'],
          tone: palette.warn,
        },
      ].map((world) => {
        const x = x0 + world.i * (colW + gap);
        return (
          <g key={world.heading} opacity={0.42 + 0.58 * worlds}>
            <rect
              x={x}
              y={296}
              width={colW}
              height={196}
              rx={13}
              fill={palette.surface}
              stroke={world.tone}
              strokeWidth={1.8}
            />
            <Label x={x + colW / 2} y={336} size={25} weight={700} color={world.tone}>
              {world.heading}
            </Label>
            <Caption
              x={x + colW / 2}
              y={378}
              lines={world.lines}
              size={19}
              color={palette.text}
              lineHeight={1.55}
            />
            <text
              x={x + colW / 2}
              y={462}
              textAnchor="middle"
              fontSize={19}
              fontWeight={700}
              fill={palette.textMuted}
              style={{ fontFamily: MONO_STACK }}
            >
              {'received: nothing'}
            </text>
          </g>
        );
      })}

      <Label
        x={CONTENT.centreX}
        y={540}
        size={24}
        weight={700}
        color={palette.accent}
        opacity={0.3 + 0.7 * verdict}
      >
        {'Identical evidence. No protocol tells them apart'}
      </Label>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2 */

const TIMEOUT_BEATS: readonly number[] = [0, 6.5, 13, 19.5, 26];
const TIMEOUT_READOUT: readonly (readonly [string, string])[] = [
  [
    'A heartbeat is a small message sent on a fixed interval,',
    'purely so that its absence can be noticed.',
  ],
  [
    'Suspect at two seconds and a node that paused is evicted,',
    'its work reassigned, and it comes back still believing it is a member.',
  ],
  [
    'Suspect at six and a genuinely dead node keeps taking requests',
    'for six seconds, with a leader that is gone and a replica set short a copy.',
  ],
  [
    'Eviction causes a rebalance, which loads the cluster, which makes other',
    'nodes slow, which trips their detectors. That is an outage shape, not a theory.',
  ],
  [
    'So tune against the latency of a bad day, not a quiet one:',
    'deep queues, frequent collections, a congested network.',
  ],
];

const HB_T0 = 200;
const HB_T1 = 1180;
const hx = (t: number) => HB_T0 + (t / 12) * (HB_T1 - HB_T0);

/** Heartbeats, a gap, and the two timeouts you could draw across it. */
function TimeoutScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const index = beatIndex(frame, TIMEOUT_BEATS);
  const readout = TIMEOUT_READOUT[index] as readonly [string, string];
  const cascade = beat(frame, 19.5, 0.3, 16);

  const lineY = 178;
  const cardW = 500;
  const gap = 48;
  const x0 = (WIDTH - (2 * cardW + gap)) / 2;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top - 2} size={FONT.heading} color={palette.textMuted}>
        {'One heartbeat a second, and then nothing'}
      </Label>

      <line x1={HB_T0} y1={lineY} x2={HB_T1} y2={lineY} stroke={palette.border} strokeWidth={1.6} />
      {[0, 1, 2, 3, 4].map((t) => (
        <g key={t}>
          <line
            x1={hx(t)}
            y1={lineY - 26}
            x2={hx(t)}
            y2={lineY}
            stroke={palette.ok}
            strokeWidth={2.6}
          />
          <circle cx={hx(t)} cy={lineY - 30} r={5} fill={palette.ok} />
        </g>
      ))}
      {[5, 6, 7, 8, 9, 10, 11].map((t) => (
        <circle
          key={t}
          cx={hx(t)}
          cy={lineY - 30}
          r={5}
          fill="none"
          stroke={palette.danger}
          strokeWidth={1.4}
        />
      ))}
      <Label x={hx(2)} y={lineY - 54} size={16} weight={650} color={palette.ok}>
        {'heard'}
      </Label>
      <Label x={hx(8)} y={lineY - 54} size={16} weight={650} color={palette.danger}>
        {'nothing'}
      </Label>
      {[0, 4, 8, 12].map((t) => (
        <Label key={t} x={hx(t)} y={lineY + 24} size={15} color={palette.textMuted} mono>
          {`${t}s`}
        </Label>
      ))}

      {[
        { t: 6, label: '2 s timeout', tone: palette.warn, active: index === 1 },
        { t: 10, label: '6 s timeout', tone: palette.route, active: index === 2 },
      ].map((marker) => (
        <g key={marker.label} opacity={marker.active ? 1 : 0.42}>
          <line
            x1={hx(marker.t)}
            y1={lineY - 44}
            x2={hx(marker.t)}
            y2={lineY + 40}
            stroke={marker.tone}
            strokeWidth={marker.active ? 3 : 1.8}
          />
          <Label x={hx(marker.t)} y={lineY + 60} size={16} weight={650} color={marker.tone}>
            {marker.label}
          </Label>
        </g>
      ))}

      {[
        {
          i: 0,
          heading: 'Suspect early',
          lines: ['Recovers fast.', 'Evicts nodes that only paused.'],
          tone: palette.warn,
          lit: index === 1 || index === 3,
        },
        {
          i: 1,
          heading: 'Suspect late',
          lines: ['No false eviction.', 'A dead node serves for six seconds.'],
          tone: palette.route,
          lit: index === 2,
        },
      ].map((card) => {
        const x = x0 + card.i * (cardW + gap);
        return (
          <g key={card.heading} opacity={card.lit ? 1 : 0.5}>
            <rect
              x={x}
              y={268}
              width={cardW}
              height={146}
              rx={12}
              fill={card.lit ? withAlpha(card.tone, 0.1) : palette.surface}
              stroke={card.tone}
              strokeWidth={card.lit ? 2 : 1.4}
            />
            <Label x={x + cardW / 2} y={304} size={22} weight={700} color={card.tone}>
              {card.heading}
            </Label>
            <Caption
              x={x + cardW / 2}
              y={344}
              lines={card.lines}
              size={18}
              color={palette.text}
              lineHeight={1.55}
            />
          </g>
        );
      })}

      {/* The cascade, drawn as a ring from the first frame so the beat has
          somewhere to land rather than arriving on empty space. */}
      <g opacity={0.22 + 0.78 * cascade}>
        {['evict', 'rebalance', 'load', 'more evictions'].map((step, i) => {
          // Four 230-wide boxes with 32 between them, centred: 1,016 total.
          const x = 132 + i * 262;
          return (
            <g key={step}>
              <rect
                x={x}
                y={440}
                width={230}
                height={42}
                rx={9}
                fill={withAlpha(palette.danger, 0.12)}
                stroke={palette.danger}
                strokeWidth={1.5}
              />
              <Label x={x + 115} y={462} size={17} weight={650} color={palette.danger}>
                {step}
              </Label>
              {i < 3 ? (
                <Label x={x + 246} y={462} size={20} color={palette.danger}>
                  {'\u2192'}
                </Label>
              ) : null}
            </g>
          );
        })}
      </g>

      <Caption
        x={CONTENT.centreX}
        y={524}
        lines={[...readout]}
        size={20}
        color={palette.text}
        lineHeight={1.5}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3 */

const PHI_BEATS: readonly number[] = [0, 6.5, 13, 19.5];
const PHI_READOUT: readonly (readonly [string, string])[] = [
  [
    'Record the gaps between heartbeats, build a distribution,',
    'and report how surprising the current silence is.',
  ],
  [
    'Phi is a log scale. Phi 1 is about one chance in ten of being wrong,',
    'phi 2 one in a hundred, phi 3 one in a thousand.',
  ],
  [
    'So every caller picks its own threshold from the same measurements:',
    'drop from the load balancer at 1, start an election at 8.',
  ],
  [
    'And it adapts. On a link that is steady, a three-second gap is extraordinary.',
    'On one that varies from one to eight seconds, it is Tuesday.',
  ],
];

const PHI_X0 = 220;
const PHI_X1 = 880;
const PHI_Y0 = 418;
const PHI_Y1 = 134;
const px = (t: number) => PHI_X0 + (t / 10) * (PHI_X1 - PHI_X0);
const py = (phi: number) => PHI_Y0 - (phi / 10) * (PHI_Y0 - PHI_Y1);

/** Phi against silence, for two links with different habits. */
function PhiScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const index = beatIndex(frame, PHI_BEATS);
  const readout = PHI_READOUT[index] as readonly [string, string];
  const thresholds = beat(frame, 13, 0.3, 16);
  const variable = beat(frame, 19.5, 0.25, 16);

  /** Suspicion grows faster on a link whose intervals are tightly clustered. */
  const curve = (steepness: number) =>
    Array.from({ length: 41 }, (_, k) => {
      const t = (k / 40) * 10;
      const phi = Math.max(0, (t - 1.1) * steepness);
      return `${px(t)},${py(Math.min(10, phi))}`;
    }).join(' ');

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top - 2} size={FONT.heading} color={palette.textMuted}>
        {'A suspicion level, not a verdict'}
      </Label>

      <line
        x1={PHI_X0}
        y1={PHI_Y0}
        x2={PHI_X1}
        y2={PHI_Y0}
        stroke={palette.border}
        strokeWidth={1.6}
      />
      <line
        x1={PHI_X0}
        y1={PHI_Y0}
        x2={PHI_X0}
        y2={PHI_Y1}
        stroke={palette.border}
        strokeWidth={1.6}
      />
      <Label x={(PHI_X0 + PHI_X1) / 2} y={PHI_Y0 + 42} size={17} color={palette.textMuted}>
        {'seconds of silence'}
      </Label>
      <Label x={PHI_X0 - 40} y={(PHI_Y0 + PHI_Y1) / 2} size={17} color={palette.textMuted}>
        {'phi'}
      </Label>
      {[0, 5, 10].map((t) => (
        <Label key={t} x={px(t)} y={PHI_Y0 + 20} size={14} color={palette.textMuted} mono>
          {`${t}`}
        </Label>
      ))}

      {[
        { phi: 1, label: 'drop from the load balancer', tone: palette.warn },
        { phi: 8, label: 'start a leader election', tone: palette.danger },
      ].map((line) => (
        <g key={line.phi} opacity={0.3 + 0.7 * thresholds}>
          <line
            x1={PHI_X0}
            y1={py(line.phi)}
            x2={PHI_X1}
            y2={py(line.phi)}
            stroke={line.tone}
            strokeWidth={1.5}
            opacity={0.7}
          />
          <Label
            x={PHI_X1 + 12}
            y={py(line.phi)}
            size={15}
            weight={600}
            anchor="start"
            color={line.tone}
          >
            {`phi ${line.phi}: ${line.label}`}
          </Label>
        </g>
      ))}

      <polyline points={curve(2.6)} fill="none" stroke={palette.accent} strokeWidth={2.8} />
      <Label x={px(5.6)} y={py(9.4)} size={16} weight={650} color={palette.accent}>
        {'a steady link'}
      </Label>
      <g opacity={0.3 + 0.7 * variable}>
        <polyline points={curve(0.78)} fill="none" stroke={palette.ok} strokeWidth={2.8} />
        <Label x={px(8.6)} y={py(7.2)} size={16} weight={650} color={palette.ok}>
          {'a variable link'}
        </Label>
      </g>

      <Caption
        x={CONTENT.centreX}
        y={508}
        lines={[...readout]}
        size={21}
        color={palette.text}
        lineHeight={1.5}
      />
      <Label x={CONTENT.centreX} y={574} size={19} color={palette.textMuted}>
        {'One set of measurements, and every caller chooses the confidence it needs'}
      </Label>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4 */

const GOSSIP_BEATS: readonly number[] = [0, 6.5, 13, 19.5];
const GOSSIP_READOUT: readonly (readonly [string, string, string])[] = [
  [
    'Heartbeating every node from every node is',
    'quadratic, and stops being reasonable at a',
    'few hundred nodes.',
  ],
  [
    'So each node tells a few random peers what it',
    'knows about everyone. Information spreads',
    'exponentially, with no coordinator to lose.',
  ],
  [
    'What converges is not what is agreed. For the',
    'seconds a change is spreading, different nodes',
    'hold different views of who is alive.',
  ],
  [
    'Cheap and adaptive for deciding where to send',
    'traffic. Never sufficient for deciding who is',
    'in charge - that needs a protocol that agrees.',
  ],
];

const GRID = [0, 1, 2, 3, 4, 5, 6, 7, 8];
const gridX = (i: number) => 206 + (i % 3) * 152;
const gridY = (i: number) => 168 + Math.floor(i / 3) * 132;

function GossipScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const index = beatIndex(frame, GOSSIP_BEATS);
  const readout = GOSSIP_READOUT[index] as readonly [string, string, string];
  const views = beat(frame, 13, 0.25, 16);
  const verdict = beat(frame, 19.5, 0.25, 16);

  /** A fixed handful of pairs, so the picture is stable across frames. */
  const GOSSIP_PAIRS: readonly (readonly [number, number])[] = [
    [0, 4],
    [4, 8],
    [1, 6],
    [3, 5],
    [2, 7],
  ];

  const panelX = 648;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top - 4} size={FONT.heading} color={palette.textMuted}>
        {'Nine nodes, and the cost of knowing who is alive'}
      </Label>

      {/* Every pair, faint, so the quadratic beat has a picture and the gossip
          beat has something to thin out. */}
      <g opacity={index === 0 ? 0.5 : 0.1}>
        {GRID.flatMap((a) =>
          GRID.filter((b) => b > a).map((b) => (
            <line
              key={`${a}-${b}`}
              x1={gridX(a)}
              y1={gridY(a)}
              x2={gridX(b)}
              y2={gridY(b)}
              stroke={palette.border}
              strokeWidth={1}
            />
          )),
        )}
      </g>
      <g opacity={index >= 1 ? 1 : 0}>
        {GOSSIP_PAIRS.map(([a, b]) => (
          <line
            key={`${a}-${b}`}
            x1={gridX(a)}
            y1={gridY(a)}
            x2={gridX(b)}
            y2={gridY(b)}
            stroke={palette.accent}
            strokeWidth={2.2}
          />
        ))}
      </g>
      {GRID.map((i) => (
        <g key={i}>
          <circle
            cx={gridX(i)}
            cy={gridY(i)}
            r={22}
            fill={palette.surface}
            stroke={i === 4 && index >= 2 ? palette.danger : palette.compute}
            strokeWidth={2}
          />
          <Label
            x={gridX(i)}
            y={gridY(i)}
            size={16}
            weight={650}
            color={i === 4 && index >= 2 ? palette.danger : palette.compute}
          >
            {`${i + 1}`}
          </Label>
        </g>
      ))}
      <Label x={358} y={498} size={17} color={palette.textMuted}>
        {index === 0 ? '36 links for 9 nodes, 4,950 for 100' : 'a few random peers, every round'}
      </Label>

      <Caption
        x={panelX + 268}
        y={176}
        lines={[...readout]}
        size={21}
        color={palette.text}
        lineHeight={1.6}
      />

      <g opacity={0.14 + 0.86 * views}>
        {[
          { who: 'node 1 believes', what: 'node 5 is alive', tone: palette.ok },
          { who: 'node 3 believes', what: 'node 5 is dead', tone: palette.danger },
          { who: 'node 8 believes', what: 'node 5 is suspect', tone: palette.warn },
        ].map((view, i) => (
          <g key={view.who}>
            <rect
              x={panelX}
              y={300 + i * 58}
              width={536}
              height={46}
              rx={9}
              fill={palette.surface}
              stroke={view.tone}
              strokeWidth={1.5}
            />
            <Label
              x={panelX + 20}
              y={323 + i * 58}
              size={17}
              anchor="start"
              color={palette.textMuted}
            >
              {view.who}
            </Label>
            <Label
              x={panelX + 516}
              y={323 + i * 58}
              size={17}
              weight={650}
              anchor="end"
              color={view.tone}
            >
              {view.what}
            </Label>
          </g>
        ))}
      </g>

      <Label
        x={panelX + 268}
        y={512}
        size={20}
        weight={700}
        color={palette.ok}
        opacity={0.18 + 0.82 * verdict}
      >
        {'Gossip for routing, consensus for leadership'}
      </Label>
      <Label
        x={panelX + 268}
        y={552}
        size={17}
        color={palette.textMuted}
        opacity={0.18 + 0.82 * verdict}
      >
        {'Consul does both, and does not confuse them'}
      </Label>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5 */

function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={238} size={FONT.heading} color={palette.accent}>
        {'The question is never whether it is dead'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={302}
        lines={['It is what you do when you cannot tell,', 'and what each wrong answer costs.']}
        size={34}
        color={palette.text}
        lineHeight={1.45}
      />
      <rect
        x={CONTENT.centreX - 38}
        y={424}
        width={76}
        height={3}
        rx={2}
        fill={palette.accent}
        opacity={beat(frame, 0.5, 0.3, 14)}
      />
    </Stage>
  );
}

export default function FailureDetection() {
  return (
    <LessonVideo title={title} eyebrow="Distributed Theory" cues={cues}>
      <Scene from={2.4} durationInSeconds={17.6} name="ambiguity">
        <AmbiguityScene />
      </Scene>

      <Scene from={20} durationInSeconds={32.5} name="timeout">
        <TimeoutScene />
      </Scene>

      <Scene from={52.5} durationInSeconds={26} name="phi">
        <PhiScene />
      </Scene>

      <Scene from={78.5} durationInSeconds={26} name="gossip">
        <GossipScene />
      </Scene>

      <Scene from={104.5} durationInSeconds={7.7} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
