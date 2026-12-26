import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  Database,
  FONT,
  Label,
  MONO_STACK,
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

export const title = 'Rebalancing Shards Without Downtime';
export const durationInFrames = narrationDuration(cues);
export { cues };

const beat = (frame: number, at: number, rest = 0.42, duration = 16) =>
  heldEmphasis(frame, at * FPS, rest, duration);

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
      {/* 20 characters at this size before the note's column begins. */}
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

function SeamScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const WRITES = 6.1;
  const TWO = 12.6;
  const SEAM = 19.1;

  const phase: 'ring' | 'writes' | 'two' | 'seam' =
    seconds >= SEAM ? 'seam' : seconds >= TWO ? 'two' : seconds >= WRITES ? 'writes' : 'ring';

  const topLit = phase === 'writes' ? 1 : phase === 'ring' ? 0.75 : 0.42;
  const bottomLit = phase === 'two' || phase === 'seam' ? 1 : 0.42;

  const axisY = 400;
  const axisX0 = CONTENT.left + 76;
  const axisX1 = CONTENT.right - 76;
  const seamX = (axisX0 + axisX1) / 2;

  const READOUT: Record<typeof phase, { cost: string; note: string[]; tone: string }> = {
    ring: {
      cost: 'which, not how',
      note: [
        'The ring decides which keys belong to the new node.',
        'Getting them there is a separate problem.',
      ],
      tone: palette.route,
    },
    writes: {
      cost: 'stale on arrival',
      note: [
        'A bulk copy is out of date the moment it is taken,',
        'because the writes never stopped.',
      ],
      tone: palette.danger,
    },
    two: {
      cost: 'two mechanisms',
      note: [
        'A stream that keeps the new copy current from now on,',
        'and a bulk copy that fills in everything before.',
      ],
      tone: palette.data,
    },
    seam: {
      cost: 'mind the seam',
      note: [
        'Everything before T from the copy, everything after T',
        'from the stream. The whole argument is about T.',
      ],
      tone: palette.accent,
    },
  };

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 22} size={FONT.heading} color={palette.textMuted}>
        {'Moving data that is being written to'}
      </Label>

      <g opacity={topLit}>
        {[
          { x: CONTENT.left + 76, label: 'old shards' },
          { x: CONTENT.right - 416, label: 'new shards' },
        ].map((box) => (
          <g key={box.label}>
            <rect
              x={box.x}
              y={140}
              width={340}
              height={136}
              rx={10}
              fill={palette.surface}
              stroke={palette.data}
              strokeWidth={1.8}
            />
            <Label x={box.x + 170} y={170} size={21} weight={650} color={palette.text}>
              {box.label}
            </Label>
            {[0, 1, 2].map((j) => (
              <Database key={j} x={box.x + 86 + j * 84} y={228} width={70} height={58} />
            ))}
          </g>
        ))}
        <Arrow
          from={{ x: CONTENT.left + 424, y: 228 }}
          to={{ x: CONTENT.right - 424, y: 228 }}
          color={palette.data}
          width={2.4}
          label="bulk copy"
        />
        {[0, 1, 2].map((i) => {
          const period = 40;
          const t = ((frame + i * 14) % period) / period;
          return (
            <circle
              key={i}
              cx={CONTENT.left + 150 + t * 120}
              cy={118}
              r={7}
              fill={palette.packet}
              opacity={0.3 + 0.7 * Math.sin(Math.PI * t)}
            />
          );
        })}
        <text x={CONTENT.left + 290} y={124} fontSize={17} fill={palette.packet}>
          writes never stop
        </text>
      </g>

      <g opacity={bottomLit}>
        <line
          x1={axisX0}
          y1={axisY}
          x2={axisX1}
          y2={axisY}
          stroke={palette.border}
          strokeWidth={1.8}
        />
        <rect
          x={axisX0}
          y={axisY - 52}
          width={seamX - axisX0}
          height={42}
          rx={6}
          fill={withAlpha(palette.data, 0.3)}
          stroke={palette.data}
          strokeWidth={1.4}
        />
        <Label x={(axisX0 + seamX) / 2} y={axisY - 24} size={17} color={palette.text}>
          {'bulk copy: everything before T'}
        </Label>
        <rect
          x={seamX}
          y={axisY - 52}
          width={axisX1 - seamX}
          height={42}
          rx={6}
          fill={withAlpha(palette.queue, 0.3)}
          stroke={palette.queue}
          strokeWidth={1.4}
        />
        <Label x={(seamX + axisX1) / 2} y={axisY - 24} size={17} color={palette.text}>
          {'stream: everything after T'}
        </Label>
        <line
          x1={seamX}
          y1={axisY - 74}
          x2={seamX}
          y2={axisY + 26}
          stroke={phase === 'seam' ? palette.accent : palette.border}
          strokeWidth={phase === 'seam' ? 3 : 1.6}
        />
        <text
          x={seamX}
          y={axisY + 48}
          textAnchor="middle"
          fontSize={21}
          fontWeight={700}
          fill={phase === 'seam' ? palette.accent : palette.textMuted}
          style={{ fontFamily: MONO_STACK }}
        >
          T
        </text>
        <text x={axisX0} y={axisY + 26} fontSize={16} fill={palette.textMuted}>
          past
        </text>
        <text x={axisX1} y={axisY + 26} textAnchor="end" fontSize={16} fill={palette.textMuted}>
          now
        </text>
      </g>

      <ReadoutBand {...READOUT[phase]} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2 */

function OrderScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const FIXED = 6.5;
  const WRONG = 13.0;

  const phase: 'right' | 'fixed' | 'wrong' =
    seconds >= WRONG ? 'wrong' : seconds >= FIXED ? 'fixed' : 'right';

  const x0 = CONTENT.left + 80;
  const x1 = CONTENT.right - 80;
  const mid = (x0 + x1) / 2;

  const lane = (y: number, title: string, good: boolean, lit: number) => (
    <g opacity={lit}>
      <Label x={x0} y={y - 42} size={21} weight={650} color={good ? palette.ok : palette.danger}>
        {title}
      </Label>
      <line x1={x0} y1={y} x2={x1} y2={y} stroke={palette.border} strokeWidth={1.6} />
      {good ? (
        <g>
          <rect
            x={mid}
            y={y - 34}
            width={x1 - mid}
            height={28}
            rx={5}
            fill={withAlpha(palette.queue, 0.35)}
            stroke={palette.queue}
            strokeWidth={1.3}
          />
          <Label x={(mid + x1) / 2} y={y - 14} size={15} color={palette.text}>
            {'dual write, from T onward'}
          </Label>
          <rect
            x={x0}
            y={y + 8}
            width={mid - x0}
            height={28}
            rx={5}
            fill={withAlpha(palette.data, 0.35)}
            stroke={palette.data}
            strokeWidth={1.3}
          />
          <Label x={(x0 + mid) / 2} y={y + 28} size={15} color={palette.text}>
            {'backfill, everything before T'}
          </Label>
        </g>
      ) : (
        <g>
          <rect
            x={x0}
            y={y + 8}
            width={mid + 120 - x0}
            height={28}
            rx={5}
            fill={withAlpha(palette.data, 0.3)}
            stroke={palette.data}
            strokeWidth={1.3}
          />
          <Label x={(x0 + mid + 120) / 2} y={y + 28} size={15} color={palette.text}>
            {'backfill runs first, for hours'}
          </Label>
          <rect
            x={mid + 120}
            y={y - 34}
            width={x1 - mid - 120}
            height={28}
            rx={5}
            fill={withAlpha(palette.queue, 0.3)}
            stroke={palette.queue}
            strokeWidth={1.3}
          />
          <Label x={(mid + 120 + x1) / 2} y={y - 14} size={15} color={palette.text}>
            {'dual write starts here'}
          </Label>
          <rect
            x={x0 + 150}
            y={y - 34}
            width={mid + 120 - x0 - 150}
            height={28}
            rx={5}
            fill={withAlpha(palette.danger, 0.32)}
            stroke={palette.danger}
            strokeWidth={1.6}
            opacity={phase === 'wrong' ? beat(frame, WRONG, 0, 14) : 0}
          />
          <text
            x={(x0 + 150 + mid + 120) / 2}
            y={y - 14}
            textAnchor="middle"
            fontSize={15}
            fontWeight={650}
            fill={palette.danger}
            opacity={phase === 'wrong' ? beat(frame, WRONG, 0, 14) : 0}
          >
            written behind the scanner, and lost
          </text>
        </g>
      )}
    </g>
  );

  const READOUT: Record<typeof phase, { cost: string; note: string[]; tone: string }> = {
    right: {
      cost: 'stream, then copy',
      note: [
        'Turn on the write to both sides first, and only then',
        'copy the history that sits behind it.',
      ],
      tone: palette.ok,
    },
    fixed: {
      cost: 'T is a moment',
      note: [
        'One fixed instant divides the two mechanisms,',
        'so the seam is something you can reason about.',
      ],
      tone: palette.ok,
    },
    wrong: {
      cost: 'T is a window',
      note: [
        'Backfill first and the seam is as long as the backfill.',
        'Closing it needs a change-log replay — a bigger machine.',
      ],
      tone: palette.danger,
    },
  };

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 22} size={FONT.heading} color={palette.textMuted}>
        {'The order is not arbitrary'}
      </Label>

      {lane(204, 'Dual write first', true, phase === 'wrong' ? 0.4 : 1)}
      {lane(370, 'Backfill first', false, phase === 'wrong' ? 1 : 0.4)}

      <text
        x={mid}
        y={424}
        textAnchor="middle"
        fontSize={19}
        fontWeight={700}
        fill={palette.textMuted}
        style={{ fontFamily: MONO_STACK }}
      >
        T
      </text>

      <ReadoutBand {...READOUT[phase]} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3 */

/** Copy rate against serving latency, fast and throttled. */
const FAST_P99 = [40, 90, 150, 196, 210, 204, 188, 60];
const SLOW_P99 = [40, 52, 58, 61, 60, 59, 62, 58];

function ThrottleScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const BUDGET = 6.5;
  const VERDICT = 13.0;

  const phase: 'unbounded' | 'budget' | 'verdict' =
    seconds >= VERDICT ? 'verdict' : seconds >= BUDGET ? 'budget' : 'unbounded';

  const chartW = 440;
  const chartX = (side: number) => (side === 0 ? CONTENT.left + 62 : CONTENT.right - 62 - chartW);
  const baseline = 396;
  const ceiling = baseline - 120;

  const chart = (side: number, series: number[], heading: string, lit: number, good: boolean) => (
    <g opacity={lit}>
      <Label
        x={chartX(side) + chartW / 2}
        y={148}
        size={21}
        weight={650}
        color={good ? palette.ok : palette.danger}
      >
        {heading}
      </Label>
      <line
        x1={chartX(side)}
        y1={ceiling}
        x2={chartX(side) + chartW}
        y2={ceiling}
        stroke={palette.warn}
        strokeWidth={1.8}
      />
      {/* The fast curve overshoots the ceiling and then runs along it from about
          x=300 to the right edge, so this label sits at the left end of the line,
          where both curves are well below it. At 14px it has to stay under about
          170px — 24 characters — to end before the fast curve climbs into it. */}
      <text x={chartX(side)} y={ceiling - 14} fontSize={14} fill={palette.warn}>
        p99 you will not exceed
      </text>
      <polyline
        points={series
          .map(
            (v, i) =>
              `${chartX(side) + (i * chartW) / (series.length - 1)},${baseline - (v / 220) * 150}`,
          )
          .join(' ')}
        fill="none"
        stroke={good ? palette.ok : palette.danger}
        strokeWidth={3}
      />
      <line
        x1={chartX(side)}
        y1={baseline}
        x2={chartX(side) + chartW}
        y2={baseline}
        stroke={palette.border}
        strokeWidth={1.6}
      />
      <text x={chartX(side)} y={baseline + 24} fontSize={15} fill={palette.textMuted}>
        serving p99 during the copy
      </text>
      <text
        x={chartX(side) + chartW}
        y={baseline + 24}
        textAnchor="end"
        fontSize={15}
        fontWeight={650}
        fill={good ? palette.ok : palette.danger}
        style={{ fontFamily: MONO_STACK }}
      >
        {good ? '4 days' : '6 hours'}
      </text>
    </g>
  );

  const READOUT: Record<typeof phase, { cost: string; note: string[]; tone: string }> = {
    unbounded: {
      cost: 'unbounded scan',
      note: [
        'A backfill is a full scan feeding a full write stream:',
        'the exact shape of a workload that saturates a disk.',
      ],
      tone: palette.warn,
    },
    budget: {
      cost: 'copy what fits',
      note: [
        'Choose the latency ceiling first. The copy rate is then',
        'whatever fits under it — token bucket, and back off.',
      ],
      tone: palette.ok,
    },
    verdict: {
      cost: 'boring is correct',
      note: [
        'Four days that nobody notices is a complete success.',
        'Six hours that raise p99 is a failure that landed data.',
      ],
      tone: palette.ok,
    },
  };

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 22} size={FONT.heading} color={palette.textMuted}>
        {'Throttle, or the rebalance is the outage'}
      </Label>

      {chart(0, FAST_P99, 'As fast as the disks allow', phase === 'budget' ? 0.4 : 1, false)}
      {chart(1, SLOW_P99, 'Throttled to the headroom', phase === 'unbounded' ? 0.55 : 1, true)}

      <ReadoutBand {...READOUT[phase]} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4 */

/** Card body is 356 wide and SVG does not wrap, so the lines are pre-split. */
const CHECKS = [
  {
    title: 'Row counts per range',
    lines: ['A range never copied; a scanner', 'that reported success at 60%'],
  },
  {
    title: 'Checksums per range',
    lines: ['Content that differs where the', 'row counts agree'],
  },
  {
    title: 'Shadow reads',
    lines: ['The real query path, on the real', 'key distribution'],
  },
] as const;

function VerifyScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const SHADOW = 6.5;
  const onShadow = seconds >= SHADOW;

  const cardW = 356;
  const gap = 24;
  const cardX = (i: number) => CONTENT.centreX - (3 * cardW + 2 * gap) / 2 + i * (cardW + gap);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 22} size={FONT.heading} color={palette.textMuted}>
        {'Three checks, cheapest first'}
      </Label>

      {CHECKS.map((check, i) => {
        const lit = onShadow ? (i === 2 ? 1 : 0.4) : 0.8 + i * 0.05;
        return (
          <g key={check.title} opacity={lit}>
            <rect
              x={cardX(i)}
              y={132}
              width={cardW}
              height={150}
              rx={11}
              fill={palette.surface}
              stroke={onShadow && i === 2 ? palette.accent : palette.border}
              strokeWidth={onShadow && i === 2 ? 2.4 : 1.4}
            />
            <text x={cardX(i) + 22} y={176} fontSize={22} fontWeight={650} fill={palette.text}>
              {check.title}
            </text>
            <Caption
              x={cardX(i) + cardW / 2}
              y={212}
              lines={[...check.lines]}
              size={16}
              color={palette.textMuted}
              lineHeight={1.5}
            />
            <text
              x={cardX(i) + 22}
              y={264}
              fontSize={16}
              fill={palette.ok}
              style={{ fontFamily: MONO_STACK }}
            >
              {`check ${i + 1}`}
            </text>
          </g>
        );
      })}

      <g opacity={onShadow ? beat(frame, SHADOW, 0, 16) : 0.3}>
        <rect
          x={CONTENT.left + 120}
          y={312}
          width={160}
          height={64}
          rx={9}
          fill={palette.surface}
          stroke={palette.client}
          strokeWidth={1.8}
        />
        <Label x={CONTENT.left + 200} y={350} size={18} color={palette.text}>
          {'live read'}
        </Label>
        {[
          { y: 312, label: 'old shards', colour: palette.data },
          { y: 384, label: 'new shards', colour: palette.route },
        ].map((row) => (
          <g key={row.label}>
            <rect
              x={CONTENT.centreX - 20}
              y={row.y}
              width={250}
              height={56}
              rx={9}
              fill={palette.surface}
              stroke={row.colour}
              strokeWidth={1.6}
            />
            <Label x={CONTENT.centreX + 105} y={row.y + 35} size={17} color={palette.text}>
              {row.label}
            </Label>
            <Arrow
              from={{ x: CONTENT.left + 288, y: 344 }}
              to={{ x: CONTENT.centreX - 28, y: row.y + 28 }}
              color={row.colour}
              width={1.8}
              dashed={row.label === 'new shards'}
            />
          </g>
        ))}
        <Arrow
          from={{ x: CONTENT.centreX + 238, y: 340 }}
          to={{ x: CONTENT.right - 300, y: 372 }}
          color={palette.accent}
          width={1.8}
        />
        <Arrow
          from={{ x: CONTENT.centreX + 238, y: 412 }}
          to={{ x: CONTENT.right - 300, y: 384 }}
          color={palette.accent}
          width={1.8}
        />
        <rect
          x={CONTENT.right - 292}
          y={346}
          width={250}
          height={64}
          rx={9}
          fill={palette.surface}
          stroke={palette.accent}
          strokeWidth={2}
        />
        <Label x={CONTENT.right - 167} y={376} size={17} weight={650} color={palette.accent}>
          {'compare, do not serve'}
        </Label>
      </g>

      <ReadoutBand
        cost={onShadow ? 'real keys, real path' : 'counts, then sums'}
        note={
          onShadow
            ? [
                'Sample live reads to both sides, compare, serve the old',
                'answer, and record every mismatch for classification.',
              ]
            : [
                'Counts catch a range that never arrived. Checksums catch',
                'content. Per range, so a mismatch localises.',
              ]
        }
        tone={onShadow ? palette.accent : palette.ok}
        top={462}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5 */

const PHASE_NAMES = ['Plan', 'Dual write', 'Backfill', 'Verify', 'Cut reads', 'Retire old'];

function PhasesScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const REVERSIBLE = 6.5;
  const ROT = 13.0;
  const CLEANUP = 19.5;

  const phase: 'cut' | 'reversible' | 'rot' | 'cleanup' =
    seconds >= CLEANUP
      ? 'cleanup'
      : seconds >= ROT
        ? 'rot'
        : seconds >= REVERSIBLE
          ? 'reversible'
          : 'cut';

  const x0 = CONTENT.left + 90;
  const x1 = CONTENT.right - 130;
  const trackY = 196;
  const stepX = (i: number) => x0 + (i * (x1 - x0)) / (PHASE_NAMES.length - 1);
  const pointOfNoReturn = (stepX(4) + stepX(5)) / 2;

  const highlight = (i: number) => {
    if (phase === 'cut') return i === 4 ? 1 : 0.4;
    if (phase === 'reversible') return i <= 4 ? 1 : 0.35;
    return i === 5 ? 1 : 0.35;
  };

  const READOUT: Record<typeof phase, { cost: string; note: string[]; tone: string }> = {
    cut: {
      cost: '1% at a time',
      note: [
        'Move reads one key range, or one per cent, at a time.',
        'A mistake is then found on a slice, not on everything.',
      ],
      tone: palette.ok,
    },
    reversible: {
      cost: 'one config change',
      note: [
        'Through all five of these, both copies are current.',
        'Going back is a setting, not a project.',
      ],
      tone: palette.ok,
    },
    rot: {
      cost: 'no way back',
      note: [
        'Once dual writes stop, the old copy is a snapshot of a',
        'system that has moved on. Reverse migration only.',
      ],
      tone: palette.danger,
    },
    cleanup: {
      cost: 'it looks like tidying',
      note: [
        'One line of config, removed two weeks later by someone',
        'who was not in the room. Give it an owner and a date.',
      ],
      tone: palette.danger,
    },
  };

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 22} size={FONT.heading} color={palette.textMuted}>
        {'What going back costs, by phase'}
      </Label>

      <rect
        x={x0 - 40}
        y={trackY - 58}
        width={pointOfNoReturn - x0 + 40}
        height={116}
        rx={12}
        fill={withAlpha(palette.ok, phase === 'reversible' ? 0.16 : 0.06)}
        stroke={palette.ok}
        strokeWidth={phase === 'reversible' ? 2.4 : 1.2}
      />
      <rect
        x={pointOfNoReturn}
        y={trackY - 58}
        width={x1 + 60 - pointOfNoReturn}
        height={116}
        rx={12}
        fill={withAlpha(palette.danger, phase === 'rot' || phase === 'cleanup' ? 0.16 : 0.06)}
        stroke={palette.danger}
        strokeWidth={phase === 'rot' || phase === 'cleanup' ? 2.4 : 1.2}
      />
      <Label
        x={(x0 - 40 + pointOfNoReturn) / 2}
        y={trackY - 76}
        size={18}
        weight={650}
        color={palette.ok}
      >
        {'reversible'}
      </Label>
      <Label
        x={(pointOfNoReturn + x1 + 60) / 2}
        y={trackY - 76}
        size={18}
        weight={650}
        color={palette.danger}
      >
        {'not reversible'}
      </Label>

      <line x1={x0} y1={trackY} x2={x1} y2={trackY} stroke={palette.border} strokeWidth={2} />
      {PHASE_NAMES.map((name, i) => (
        <g key={name} opacity={highlight(i)}>
          <circle
            cx={stepX(i)}
            cy={trackY}
            r={i === 5 && phase !== 'cut' && phase !== 'reversible' ? 15 : 11}
            fill={i === 5 ? palette.danger : palette.accent}
            stroke={i === 5 ? palette.danger : palette.accent}
            strokeWidth={2}
          />
          <text
            x={stepX(i)}
            y={trackY + 40}
            textAnchor="middle"
            fontSize={17}
            fontWeight={650}
            fill={palette.text}
          >
            {name}
          </text>
        </g>
      ))}

      {/* the read split, held from the first frame of the scene */}
      <g opacity={phase === 'cut' ? 1 : 0.4}>
        <rect
          x={CONTENT.left + 90}
          y={312}
          width={CONTENT.right - CONTENT.left - 180}
          height={42}
          rx={7}
          fill="none"
          stroke={palette.border}
          strokeWidth={1.4}
        />
        <rect
          x={CONTENT.left + 90}
          y={312}
          width={
            (CONTENT.right - CONTENT.left - 180) *
            (phase === 'cut' ? 0.01 + 0.3 * beat(frame, 1.5, 0, 60) : 1)
          }
          height={42}
          rx={7}
          fill={withAlpha(palette.ok, 0.6)}
        />
        <Label x={CONTENT.centreX} y={378} size={17} color={palette.textMuted}>
          {'share of reads served by the new shards'}
        </Label>
      </g>

      {/* Outlined from the scene's first frame, so the last beat fills a slot
          the viewer is already looking at. */}
      <g>
        <rect
          x={CONTENT.centreX - 300}
          y={398}
          width={600}
          height={46}
          rx={8}
          fill={phase === 'cleanup' ? withAlpha(palette.danger, 0.16) : 'none'}
          stroke={phase === 'cleanup' ? palette.danger : palette.border}
          strokeWidth={phase === 'cleanup' ? 1.8 : 1.3}
          strokeDasharray={phase === 'cleanup' ? undefined : '8 7'}
        />
        <text
          x={CONTENT.centreX}
          y={428}
          textAnchor="middle"
          fontSize={19}
          fill={phase === 'cleanup' ? palette.danger : palette.textMuted}
          opacity={phase === 'cleanup' ? beat(frame, CLEANUP, 0, 16) : 0.45}
          style={{ fontFamily: MONO_STACK }}
        >
          {phase === 'cleanup'
            ? '- dual_write_enabled: true'
            : 'the one line that ends the migration'}
        </text>
      </g>

      <ReadoutBand {...READOUT[phase]} />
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
        {'At any moment in a migration'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={314}
        lines={['Which phase am I in, and what does', 'going back cost from here?']}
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

export default function RebalancingAtScale() {
  return (
    <LessonVideo title={title} eyebrow="Storage Fundamentals" cues={cues}>
      <Scene from={2.4} durationInSeconds={25.6} name="the-seam">
        <SeamScene />
      </Scene>

      <Scene from={28} durationInSeconds={19.5} name="order">
        <OrderScene />
      </Scene>

      <Scene from={47.5} durationInSeconds={19.5} name="throttle">
        <ThrottleScene />
      </Scene>

      <Scene from={67} durationInSeconds={13} name="verify">
        <VerifyScene />
      </Scene>

      <Scene from={80} durationInSeconds={26} name="phases">
        <PhasesScene />
      </Scene>

      <Scene from={106} durationInSeconds={7.2} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
