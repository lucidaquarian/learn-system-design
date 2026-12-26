import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  Database,
  FONT,
  Label,
  MONO_STACK,
  Region,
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

export const title = 'Sharding and Partition Keys';
export const durationInFrames = narrationDuration(cues);
export { cues };

const beat = (frame: number, at: number, rest = 0.42, duration = 16) =>
  heldEmphasis(frame, at * FPS, rest, duration);

/** The standing panel along the bottom of every scene in this lesson. */
function ReadoutBand({
  cost,
  note,
  tone,
  top = 462,
}: {
  cost: string;
  note: readonly string[];
  tone: string;
  top?: number;
}) {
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
      {/* 22 characters at this size is the ceiling before the note's column. */}
      <text
        x={CONTENT.left + 28}
        y={top + 58}
        fontSize={25}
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

/* ------------------------------------------------------------------ scene 1 */

/** Copies against slices, and the arrangement real systems use: both. */
function CopiesAndSlicesScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const COMPARE = 5.6;
  const BOTH = 11.6;

  const compare = beat(frame, COMPARE, 0.45, 16);
  const both = beat(frame, BOTH, 0, 18);

  const panel = (
    x: number,
    w: number,
    heading: string,
    sub: string,
    slice: (i: number) => [number, number],
    tone: string,
  ) => (
    <g opacity={compare}>
      <Label x={x + w / 2} y={132} size={24} weight={650} color={tone}>
        {heading}
      </Label>
      {[0, 1, 2].map((i) => {
        const cx = x + (w / 3) * (i + 0.5);
        const [from, to] = slice(i);
        const barW = w / 3 - 46;
        return (
          <g key={i}>
            <Database x={cx} y={214} width={96} height={78} />
            <rect
              x={cx - barW / 2}
              y={272}
              width={barW}
              height={16}
              rx={4}
              fill="none"
              stroke={palette.border}
              strokeWidth={1.3}
            />
            <rect
              x={cx - barW / 2 + barW * from}
              y={272}
              width={barW * (to - from)}
              height={16}
              rx={4}
              fill={withAlpha(tone, 0.8)}
            />
          </g>
        );
      })}
      <Caption x={x + w / 2} y={312} lines={[sub]} size={17} color={palette.textMuted} />
    </g>
  );

  const halfW = (CONTENT.right - CONTENT.left - 40) / 2;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 22} size={FONT.heading} color={palette.textMuted}>
        {'Copies, or slices'}
      </Label>

      {panel(
        CONTENT.left,
        halfW,
        'Replication',
        'every node holds all of it',
        () => [0, 1],
        palette.data,
      )}
      {panel(
        CONTENT.left + halfW + 40,
        halfW,
        'Sharding',
        'each node holds a slice',
        (i) => [i / 3, (i + 1) / 3],
        palette.route,
      )}

      <line
        x1={CONTENT.centreX}
        y1={118}
        x2={CONTENT.centreX}
        y2={326}
        stroke={palette.border}
        strokeWidth={1.4}
      />

      {/* Outlined from the first frame, so the reveal fills a slot the viewer
          is already looking at rather than arriving into empty space. */}
      <rect
        x={CONTENT.left}
        y={362}
        width={CONTENT.right - CONTENT.left}
        height={196}
        rx={12}
        fill={both > 0.04 ? palette.surface : 'none'}
        stroke={palette.border}
        strokeWidth={1.4}
        strokeDasharray={both > 0.9 ? undefined : '8 7'}
      />
      <Caption
        x={CONTENT.centreX}
        y={390}
        lines={['In practice, both: three shards, each one replicated']}
        size={17}
        opacity={0.35 + 0.65 * both}
      />
      <g opacity={both}>
        {[0, 1, 2].map((i) => {
          const w = 340;
          const x = CONTENT.centreX - (3 * w + 2 * 24) / 2 + i * (w + 24);
          return (
            <Region key={i} x={x} y={406} width={w} height={136} color={palette.route} solid>
              {/* Drawn here at 16px rather than as Region's 12px corner caption:
                  the shard names are the subject of this scene. */}
              <Label x={x + 54} y={428} size={16} weight={650} color={palette.route}>
                {`Shard ${i + 1}`}
              </Label>
              <Database x={x + w * 0.3} y={478} width={86} height={70} label="leader" />
              <Database x={x + w * 0.72} y={478} width={86} height={70} label="follower" />
            </Region>
          );
        })}
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2 */

const RANGE_SHARES = [4, 6, 9, 14, 22, 45];
const HASH_SHARES = [17, 16, 17, 17, 16, 17];

function PartitionKeyScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const RANGE = 6.0;
  const SKEW = 12.5;
  const HASH = 19.0;
  const SCATTER = 25.5;

  const phase: 'key' | 'range' | 'skew' | 'hash' | 'scatter' =
    seconds >= SCATTER
      ? 'scatter'
      : seconds >= HASH
        ? 'hash'
        : seconds >= SKEW
          ? 'skew'
          : seconds >= RANGE
            ? 'range'
            : 'key';

  const leftLit = phase === 'range' || phase === 'skew' ? 1 : 0.5;
  const rightLit = phase === 'hash' || phase === 'scatter' ? 1 : 0.5;

  const BASELINE = 398;
  const BAR_MAX = 170;
  const chartW = 430;
  const chartX = (side: number) => (side === 0 ? CONTENT.left + 72 : CONTENT.right - 72 - chartW);

  const chart = (side: number, shares: number[], title: string, lit: number, danger: boolean) => {
    const largest = Math.max(...shares);
    const barW = (chartW - 5 * 18) / 6;
    return (
      <g opacity={lit}>
        <text
          x={chartX(side) + chartW / 2}
          y={168}
          textAnchor="middle"
          fontSize={21}
          fontWeight={650}
          fill={palette.text}
          style={{ fontFamily: MONO_STACK }}
        >
          {title}
        </text>
        <line
          x1={chartX(side) - 10}
          y1={BASELINE}
          x2={chartX(side) + chartW + 10}
          y2={BASELINE}
          stroke={palette.border}
          strokeWidth={1.6}
        />
        {shares.map((share, i) => {
          const h = (share / 45) * BAR_MAX;
          const hot = danger && share === largest;
          return (
            <g key={i}>
              <rect
                x={chartX(side) + i * (barW + 18)}
                y={BASELINE - h}
                width={barW}
                height={Math.max(3, h)}
                rx={4}
                fill={withAlpha(hot ? palette.danger : palette.route, 0.78)}
                stroke={hot ? palette.danger : palette.route}
                strokeWidth={1.4}
              />
              <text
                x={chartX(side) + i * (barW + 18) + barW / 2}
                y={BASELINE - h - 10}
                textAnchor="middle"
                fontSize={15}
                fontWeight={600}
                fill={hot ? palette.danger : palette.textMuted}
                style={{ fontFamily: MONO_STACK }}
              >
                {`${share}%`}
              </text>
              <text
                x={chartX(side) + i * (barW + 18) + barW / 2}
                y={BASELINE + 22}
                textAnchor="middle"
                fontSize={14}
                fill={palette.textMuted}
              >
                {i + 1}
              </text>
            </g>
          );
        })}
      </g>
    );
  };

  const READOUT: Record<typeof phase, { cost: string; note: string[]; tone: string }> = {
    key: {
      cost: 'one field',
      note: [
        'The partition key decides which shard a row lives on,',
        'and therefore which queries are a single hop.',
      ],
      tone: palette.route,
    },
    range: {
      cost: 'ranges: one hop',
      note: [
        'Each shard owns a contiguous span of the key,',
        'so a range lands inside one of them.',
      ],
      tone: palette.ok,
    },
    skew: {
      cost: '45% on one shard',
      note: [
        'Partition by date and every new write goes to the',
        'newest shard while the rest sit idle.',
      ],
      tone: palette.danger,
    },
    hash: {
      cost: 'rows spread evenly',
      note: [
        'Hashing scatters adjacent keys deliberately,',
        'which is exactly what balances the writes.',
      ],
      tone: palette.ok,
    },
    scatter: {
      cost: 'ranges: all 6',
      note: [
        'The ordering is gone, so a range query is asked',
        'of every shard and merged afterwards.',
      ],
      tone: palette.danger,
    },
  };

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 22} size={FONT.heading} color={palette.textMuted}>
        {'The partition key is the entire design'}
      </Label>
      <text
        x={CONTENT.centreX}
        y={CONTENT.top + 68}
        textAnchor="middle"
        fontSize={22}
        fill={palette.text}
        style={{ fontFamily: MONO_STACK }}
      >
        {'ticket(user_id, created_at, country, status)'}
      </text>

      {chart(0, RANGE_SHARES, 'range(created_at)', leftLit, phase === 'skew' || phase === 'range')}
      {chart(1, HASH_SHARES, 'hash(user_id)', rightLit, false)}

      {phase === 'scatter'
        ? [0, 1, 2, 3, 4, 5].map((i) => {
            const barW = (chartW - 5 * 18) / 6;
            return (
              <Arrow
                key={i}
                from={{ x: chartX(1) + chartW / 2, y: 190 }}
                to={{ x: chartX(1) + i * (barW + 18) + barW / 2, y: BASELINE - 180 }}
                color={palette.danger}
                width={1.6}
                opacity={0.4 + 0.6 * beat(frame, SCATTER, 0, 14)}
              />
            );
          })
        : null}

      <ReadoutBand {...READOUT[phase]} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3 */

/** What a shard boundary costs: tail latency, and atomicity. */
const SHARD_MS = [12, 14, 11, 13, 240, 12];

function BoundaryCostScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const TXN = 6.5;
  const RULE = 13.0;

  const phase: 'fanout' | 'txn' | 'rule' =
    seconds >= RULE ? 'rule' : seconds >= TXN ? 'txn' : 'fanout';

  const shardX = (i: number) => CONTENT.left + 96 + i * 184;
  const shardY = 326;

  const READOUT: Record<typeof phase, { cost: string; note: string[]; tone: string }> = {
    fanout: {
      cost: '240 ms, not 12',
      note: [
        'A fan-out waits for the slowest reply.',
        'One shard having a bad second is the whole query.',
      ],
      tone: palette.danger,
    },
    txn: {
      cost: 'no single committer',
      note: [
        'Neither machine can commit both rows alone.',
        'That needs two-phase commit, or a saga.',
      ],
      tone: palette.danger,
    },
    rule: {
      cost: 'so choose the key',
      note: [
        'Put whatever must be transactional on one shard.',
        'The transaction boundary is a partition key requirement.',
      ],
      tone: palette.ok,
    },
  };

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 22} size={FONT.heading} color={palette.textMuted}>
        {'What a shard boundary costs'}
      </Label>

      <rect
        x={CONTENT.centreX - 190}
        y={122}
        width={380}
        height={54}
        rx={9}
        fill={palette.surface}
        stroke={palette.client}
        strokeWidth={1.8}
      />
      <text
        x={CONTENT.centreX}
        y={156}
        textAnchor="middle"
        fontSize={19}
        fill={palette.text}
        style={{ fontFamily: MONO_STACK }}
      >
        {phase === 'fanout' ? 'count by status' : 'transfer A to B'}
      </text>

      {[0, 1, 2, 3, 4, 5].map((i) => {
        const slow = (SHARD_MS[i] as number) > 100;
        const inTxn = i === 1 || i === 4;
        const lit =
          phase === 'fanout'
            ? slow
              ? 1
              : 0.85
            : inTxn
              ? 0.4 + 0.6 * beat(frame, TXN, 0, 14)
              : 0.3;
        return (
          <g key={i} opacity={lit}>
            <Arrow
              from={{ x: CONTENT.centreX, y: 180 }}
              to={{ x: shardX(i), y: shardY - 52 }}
              color={phase === 'fanout' && slow ? palette.danger : palette.route}
              width={phase === 'fanout' && slow ? 2.6 : 1.6}
              opacity={0.85}
            />
            <Database
              x={shardX(i)}
              y={shardY}
              width={96}
              height={78}
              status={phase === 'fanout' && slow ? 'danger' : undefined}
            />
            <Label x={shardX(i)} y={shardY + 62} size={16} weight={600} color={palette.text}>
              {`shard ${i + 1}`}
            </Label>
            <text
              x={shardX(i)}
              y={shardY + 88}
              textAnchor="middle"
              fontSize={17}
              fontWeight={700}
              fill={
                phase === 'fanout'
                  ? slow
                    ? palette.danger
                    : palette.ok
                  : inTxn
                    ? palette.warn
                    : palette.textMuted
              }
              style={{ fontFamily: MONO_STACK }}
            >
              {phase === 'fanout'
                ? `${SHARD_MS[i]} ms`
                : inTxn
                  ? i === 1
                    ? 'row A'
                    : 'row B'
                  : '—'}
            </text>
          </g>
        );
      })}

      {phase !== 'fanout' ? (
        <g opacity={beat(frame, TXN, 0, 14)}>
          <path
            d={`M ${shardX(1)} ${shardY + 104} L ${shardX(1)} ${shardY + 124} L ${shardX(4)} ${shardY + 124} L ${shardX(4)} ${shardY + 104}`}
            fill="none"
            stroke={palette.warn}
            strokeWidth={2.4}
          />
          <text
            x={(shardX(1) + shardX(4)) / 2}
            y={shardY + 146}
            textAnchor="middle"
            fontSize={17}
            fontWeight={650}
            fill={palette.warn}
          >
            one transaction, two machines
          </text>
        </g>
      ) : null}

      <ReadoutBand {...READOUT[phase]} top={492} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4 */

/** Two distributions, not one — and the fix for the second. */
const ROWS_SHARE = [17, 16, 17, 17, 16, 17];
const TRAFFIC_SHARE = [8, 7, 9, 62, 7, 7];

function CelebrityScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const HOT = 6.5;
  const FIX = 13.0;

  const phase: 'rows' | 'hot' | 'fix' = seconds >= FIX ? 'fix' : seconds >= HOT ? 'hot' : 'rows';

  const BASELINE = 392;
  const chartW = 430;
  const chartX = (side: number) => (side === 0 ? CONTENT.left + 72 : CONTENT.right - 72 - chartW);
  const barW = (chartW - 5 * 18) / 6;

  const chart = (side: number, shares: number[], title: string, lit: number) => (
    <g opacity={lit}>
      <text
        x={chartX(side) + chartW / 2}
        y={152}
        textAnchor="middle"
        fontSize={21}
        fontWeight={650}
        fill={palette.text}
      >
        {title}
      </text>
      <line
        x1={chartX(side) - 10}
        y1={BASELINE}
        x2={chartX(side) + chartW + 10}
        y2={BASELINE}
        stroke={palette.border}
        strokeWidth={1.6}
      />
      {shares.map((share, i) => {
        const h = (share / 62) * 170;
        const hot = share > 40;
        return (
          <g key={i}>
            <rect
              x={chartX(side) + i * (barW + 18)}
              y={BASELINE - h}
              width={barW}
              height={Math.max(3, h)}
              rx={4}
              fill={withAlpha(hot ? palette.danger : palette.route, 0.78)}
              stroke={hot ? palette.danger : palette.route}
              strokeWidth={1.4}
            />
            <text
              x={chartX(side) + i * (barW + 18) + barW / 2}
              y={BASELINE - h - 10}
              textAnchor="middle"
              fontSize={15}
              fontWeight={600}
              fill={hot ? palette.danger : palette.textMuted}
              style={{ fontFamily: MONO_STACK }}
            >
              {`${share}%`}
            </text>
            <text
              x={chartX(side) + i * (barW + 18) + barW / 2}
              y={BASELINE + 22}
              textAnchor="middle"
              fontSize={14}
              fill={palette.textMuted}
            >
              {i + 1}
            </text>
          </g>
        );
      })}
    </g>
  );

  const READOUT: Record<typeof phase, { cost: string; note: string[]; tone: string }> = {
    rows: {
      cost: 'rows look fine',
      note: [
        'Measure rows per shard and requests per shard.',
        'They are not the same distribution.',
      ],
      tone: palette.ok,
    },
    hot: {
      cost: '62% of requests',
      note: [
        'One tenant, one product, one celebrity.',
        'One key hashes to one shard, whatever you do to the ring.',
      ],
      tone: palette.danger,
    },
    fix: {
      cost: 'split the key',
      note: [
        'tenant:42 becomes tenant:42#0 through #9,',
        'read from all ten. Or cache it, or give it its own shard.',
      ],
      tone: palette.ok,
    },
  };

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 22} size={FONT.heading} color={palette.textMuted}>
        {'Two distributions, not one'}
      </Label>

      {chart(0, ROWS_SHARE, 'rows per shard', phase === 'rows' ? 1 : 0.5)}
      {chart(1, TRAFFIC_SHARE, 'requests per shard', phase === 'rows' ? 0.5 : 1)}

      {phase === 'fix' ? (
        <g opacity={beat(frame, FIX, 0, 16)}>
          <rect
            x={chartX(1) + 2 * (barW + 18) - 12}
            y={BASELINE - 196}
            width={barW + 24}
            height={210}
            rx={8}
            fill="none"
            stroke={palette.ok}
            strokeWidth={2}
          />
          <text
            x={chartX(1) + 3 * (barW + 18) + barW / 2}
            y={BASELINE - 206}
            textAnchor="middle"
            fontSize={16}
            fontWeight={650}
            fill={palette.ok}
          >
            spread across ten keys
          </text>
        </g>
      ) : null}

      <ReadoutBand {...READOUT[phase]} top={456} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5 */

function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={248} size={FONT.heading} color={palette.accent}>
        {'Two questions'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={314}
        lines={[
          'Which query must be answered by one shard?',
          'And which key is hottest, by how much?',
        ]}
        size={34}
        color={palette.text}
        lineHeight={1.45}
      />
      <rect
        x={CONTENT.centreX - 38}
        y={436}
        width={76}
        height={3}
        rx={2}
        fill={palette.accent}
        opacity={beat(frame, 0.5, 0.3, 14)}
      />
    </Stage>
  );
}

export default function Sharding() {
  return (
    <LessonVideo title={title} eyebrow="Storage Fundamentals" cues={cues}>
      <Scene from={2.4} durationInSeconds={17.6} name="copies-and-slices">
        <CopiesAndSlicesScene />
      </Scene>

      <Scene from={20} durationInSeconds={32} name="partition-key">
        <PartitionKeyScene />
      </Scene>

      <Scene from={52} durationInSeconds={19.5} name="boundary-cost">
        <BoundaryCostScene />
      </Scene>

      <Scene from={71.5} durationInSeconds={19.5} name="celebrity">
        <CelebrityScene />
      </Scene>

      <Scene from={91} durationInSeconds={7.2} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
