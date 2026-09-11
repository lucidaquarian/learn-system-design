import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  Client,
  Database,
  FONT,
  Label,
  MONO_STACK,
  Region,
  Server,
  Stage,
  countUp,
  fadeIn,
  interpolate,
  pulse,
  riseIn,
  stagger,
  usePalette,
  withAlpha,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CAPTION_BAND_HEIGHT, CONTENT, FPS, HEIGHT, WIDTH, stackTop } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'What a Database Does';
export const durationInFrames = narrationDuration(cues);
export { cues };

const sec = (seconds: number) => Math.round(seconds * FPS);

/** A plain file on disk: a bordered card with a title strip and mono lines. */
function FileCard({
  x,
  y,
  width,
  height,
  name,
  tone,
  opacity = 1,
  children,
}: {
  x: number;
  y: number;
  width: number;
  height: number;
  name: string;
  tone: string;
  opacity?: number;
  children?: React.ReactNode;
}) {
  const palette = usePalette();
  return (
    <g opacity={opacity}>
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        rx={12}
        fill={palette.surface}
        stroke={tone}
        strokeWidth={2}
      />
      <rect x={x} y={y} width={width} height={40} rx={12} fill={withAlpha(tone, 0.22)} />
      <rect x={x} y={y + 28} width={width} height={12} fill={palette.surface} />
      <text
        x={x + 18}
        y={y + 27}
        fontSize={17}
        fontWeight={700}
        fill={tone}
        style={{ fontFamily: MONO_STACK }}
      >
        {name}
      </text>
      {children}
    </g>
  );
}

/** Scene 1 — two writers, one file, one lost order. */
function LostWriteScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const aWrote = frame >= sec(5.2);
  const bWrote = frame >= sec(8.0);
  const lost = fadeIn(frame, sec(9.0), 16);

  const contested = bWrote ? 'order B' : aWrote ? 'order A' : '';
  const contestedTone = bWrote ? palette.client : palette.ok;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <g opacity={fadeIn(frame, 0, 12)}>
        <Label x={WIDTH / 2} y={58} size={FONT.heading} color={palette.textMuted}>
          {'Read the file, append, write it back'}
        </Label>
      </g>

      <Client
        x={190}
        y={263}
        width={110}
        height={80}
        label="request A"
        opacity={fadeIn(frame, 6, 12)}
      />
      <Client
        x={190}
        y={453}
        width={110}
        height={80}
        label="request B"
        opacity={fadeIn(frame, 10, 12)}
      />

      <FileCard
        x={620}
        y={190}
        width={360}
        height={330}
        name="orders.json"
        tone={palette.data}
        opacity={fadeIn(frame, 4, 14)}
      >
        {['order 41', 'order 42', 'order 43'].map((line, i) => (
          <text
            key={line}
            x={650}
            y={270 + i * 38}
            fontSize={21}
            fill={palette.textMuted}
            style={{ fontFamily: MONO_STACK }}
          >
            {line}
          </text>
        ))}
        {contested ? (
          <text
            x={650}
            y={402}
            fontSize={23}
            fontWeight={700}
            fill={contestedTone}
            style={{ fontFamily: MONO_STACK }}
          >
            {contested}
          </text>
        ) : null}
      </FileCard>

      {/* An annotation, deliberately outside the file: A is simply not there. */}
      <g opacity={lost}>
        <Label x={800} y={552} size={21} color={palette.danger} weight={700}>
          {'order A is not in the file at all'}
        </Label>
      </g>

      {/* A reads, B reads, A writes, B writes - and B's copy never saw A. */}
      <Arrow
        from={{ x: 612, y: 240 }}
        to={{ x: 250, y: 240 }}
        progress={interpolate(frame, [sec(1.4), sec(2.2)], [0, 1])}
        color={palette.textMuted}
        width={1.8}
        dashed
        label="read"
      />
      <Arrow
        from={{ x: 612, y: 428 }}
        to={{ x: 250, y: 428 }}
        progress={interpolate(frame, [sec(2.6), sec(3.4)], [0, 1])}
        color={palette.textMuted}
        width={1.8}
        dashed
        label="read"
      />
      <Arrow
        from={{ x: 250, y: 288 }}
        to={{ x: 612, y: 288 }}
        progress={interpolate(frame, [sec(4.4), sec(5.2)], [0, 1])}
        color={palette.ok}
        width={2.2}
        label="write whole file"
      />
      <Arrow
        from={{ x: 250, y: 478 }}
        to={{ x: 612, y: 478 }}
        progress={interpolate(frame, [sec(7.2), sec(8.0)], [0, 1])}
        color={palette.client}
        width={2.2}
        label="write whole file"
      />

      <g opacity={lost}>
        <Caption
          x={WIDTH / 2}
          y={HEIGHT - CAPTION_BAND_HEIGHT - 26}
          lines={['Read, change, write - with a gap in the middle. Same bug as the counter.']}
          size={20}
          color={palette.danger}
        />
      </g>
    </Stage>
  );
}

/** Scene 2 — the process dies partway through the save. */
const TORN = [
  '{"id": 41, "sku": "A-1"},',
  '{"id": 42, "sku": "A-7"},',
  '{"id": 43, "sku": "B-2"},',
];

function TornWriteScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const killed = frame >= sec(5.0);
  const progress = killed ? 0.58 : interpolate(frame, [sec(0.8), sec(5.0)], [0, 0.58]);
  const verdicts = ['not the old file', 'not the new file', 'half a file'];

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <g opacity={fadeIn(frame, 0, 12)}>
        <Label x={WIDTH / 2} y={58} size={FONT.heading} color={palette.textMuted}>
          {'Saving is not one instant'}
        </Label>
      </g>

      <FileCard
        x={150}
        y={170}
        width={430}
        height={340}
        name={killed ? 'orders.json  (truncated)' : 'orders.json  writing...'}
        tone={killed ? palette.danger : palette.data}
        opacity={fadeIn(frame, 6, 14)}
      >
        {TORN.map((line, i) => (
          <text
            key={line}
            x={176}
            y={254 + i * 40}
            fontSize={19}
            fill={palette.textMuted}
            style={{ fontFamily: MONO_STACK }}
          >
            {line}
          </text>
        ))}
        <text
          x={176}
          y={374}
          fontSize={19}
          fontWeight={700}
          fill={killed ? palette.danger : palette.textMuted}
          style={{ fontFamily: MONO_STACK }}
        >
          {killed ? '{"id": 44, "sk' : '{"id": 44, "sku": "C-9"},'}
        </text>
        {killed ? (
          <text
            x={176}
            y={438}
            fontSize={17}
            fontWeight={700}
            fill={palette.danger}
            style={{ fontFamily: MONO_STACK }}
          >
            {'<- unparseable from here'}
          </text>
        ) : null}
      </FileCard>

      <g opacity={fadeIn(frame, sec(0.8), 12)}>
        <rect
          x={150}
          y={540}
          width={430}
          height={30}
          rx={8}
          fill={palette.surface}
          stroke={palette.border}
          strokeWidth={1.5}
        />
        <rect
          x={153}
          y={543}
          width={Math.max(3, 424 * progress)}
          height={24}
          rx={6}
          fill={killed ? palette.danger : palette.accent}
        />
        <Label x={365} y={592} size={17} color={palette.textMuted}>
          {killed ? 'stopped at 58%' : 'writing...'}
        </Label>
      </g>

      {killed ? (
        <g opacity={fadeIn(frame, sec(5.0), 8)}>
          <rect
            x={196}
            y={302}
            width={338}
            height={56}
            rx={10}
            fill={palette.surface}
            stroke={palette.danger}
            strokeWidth={2.5}
            opacity={0.72 + 0.28 * pulse(frame, 36)}
          />
          <Label x={365} y={330} size={25} color={palette.danger} weight={700}>
            {'process killed'}
          </Label>
        </g>
      ) : null}

      {verdicts.map((line, i) => (
        <g key={line} opacity={fadeIn(frame, sec(6.0) + stagger(i, 14), 14)}>
          <Label
            x={700}
            y={252 + i * 70}
            size={28}
            anchor="start"
            color={i === 2 ? palette.danger : palette.textMuted}
            weight={i === 2 ? 700 : 500}
          >
            {line}
          </Label>
        </g>
      ))}

      <g opacity={fadeIn(frame, sec(8.4), 16)}>
        <Caption
          x={940}
          y={470}
          lines={['And the backup is from last night.']}
          size={20}
          color={palette.textMuted}
        />
      </g>
    </Stage>
  );
}

/** Scene 3 — scanning everything, then not having to. */
const ROW_COUNT = 10;
const TARGET_ROW = 6;
const ROW_PITCH = 30;
/** Row stack, the index card beneath it and the tally, centred as one block. */
const ROWS_TOP = stackTop(ROW_COUNT, ROW_PITCH) - 18;
const INDEX_CARD_Y = ROWS_TOP + ROW_COUNT * ROW_PITCH + 22;
const TALLY_Y = INDEX_CARD_Y + 80;

function ScanScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const rowY = (i: number) => ROWS_TOP + i * 30;
  const sweep = interpolate(frame, [sec(2.0), sec(8.0)], [0, ROW_COUNT]);
  const rightIn = fadeIn(frame, sec(11.0), 16);

  const row = (x: number, i: number, fill: string, opacity: number) => (
    <rect
      key={`${x}-${i}`}
      x={x}
      y={rowY(i)}
      width={420}
      height={26}
      rx={5}
      fill={fill}
      stroke={palette.border}
      strokeWidth={1.2}
      opacity={opacity}
    />
  );

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <g opacity={fadeIn(frame, 0, 12)}>
        <Label x={WIDTH / 2} y={58} size={FONT.heading} color={palette.textMuted}>
          {'Find one order in a million'}
        </Label>
      </g>

      <line
        x1={640}
        y1={110}
        x2={640}
        y2={TALLY_Y + 14}
        stroke={palette.border}
        strokeWidth={1.5}
      />

      {/* Left: read everything. */}
      <g opacity={fadeIn(frame, 6, 12)}>
        <Label x={360} y={ROWS_TOP - 34} size={24} weight={700} color={palette.danger}>
          {'no index'}
        </Label>
      </g>
      {Array.from({ length: ROW_COUNT }, (_, i) =>
        row(
          150,
          i,
          i < sweep ? withAlpha(palette.danger, 0.3) : palette.surface,
          fadeIn(frame, 10 + stagger(i, 3), 10),
        ),
      )}
      {row(
        150,
        TARGET_ROW,
        sweep > TARGET_ROW ? withAlpha(palette.ok, 0.45) : 'none',
        fadeIn(frame, 10, 10),
      )}
      <g opacity={fadeIn(frame, sec(2.0), 12)}>
        <text
          x={360}
          y={TALLY_Y}
          textAnchor="middle"
          fontSize={30}
          fontWeight={700}
          fill={palette.danger}
          style={{ fontFamily: MONO_STACK }}
        >
          {`${Math.round(countUp(frame, sec(2.0), 180, 1_000_000)).toLocaleString('en-US')} rows read`}
        </text>
      </g>

      {/* Right: go straight there. */}
      <g opacity={rightIn}>
        <Label x={920} y={ROWS_TOP - 34} size={24} weight={700} color={palette.ok}>
          {'with an index'}
        </Label>
        {Array.from({ length: ROW_COUNT }, (_, i) =>
          row(710, i, i === TARGET_ROW ? withAlpha(palette.ok, 0.45) : palette.surface, 1),
        )}
        <rect
          x={710}
          y={INDEX_CARD_Y}
          width={420}
          height={48}
          rx={9}
          fill={palette.surfaceAlt}
          stroke={palette.accent}
          strokeWidth={1.8}
        />
        <Label x={920} y={INDEX_CARD_Y + 24} size={18} color={palette.accent} weight={700} mono>
          {'index on order_id'}
        </Label>
      </g>
      <Arrow
        from={{ x: 1160, y: INDEX_CARD_Y + 24 }}
        to={{ x: 1160, y: rowY(TARGET_ROW) + 13 }}
        via={[
          { x: 1192, y: INDEX_CARD_Y + 24 },
          { x: 1192, y: rowY(TARGET_ROW) + 13 },
        ]}
        progress={interpolate(frame, [sec(13.0), sec(14.0)], [0, 1])}
        color={palette.accent}
        width={2.2}
      />
      <g opacity={fadeIn(frame, sec(13.6), 14)}>
        <text
          x={920}
          y={TALLY_Y}
          textAnchor="middle"
          fontSize={30}
          fontWeight={700}
          fill={palette.ok}
          style={{ fontFamily: MONO_STACK }}
        >
          {'3 rows read'}
        </text>
      </g>

      <g opacity={fadeIn(frame, sec(17.0), 16)}>
        <Caption
          x={WIDTH / 2}
          y={CONTENT.bottom + 4}
          lines={['An index is a bet: you read this way more often than you write.']}
          size={20}
          color={palette.accent}
        />
      </g>
    </Stage>
  );
}

/** Scene 4 — what "the write succeeded" is actually a claim about. */
function DurabilityScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const fsyncIn = fadeIn(frame, sec(12.0), 16);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <g opacity={fadeIn(frame, 0, 12)}>
        <Label x={WIDTH / 2} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
          {'What "the write succeeded" is a claim about'}
        </Label>
      </g>

      {/* Captions sit above their nodes so the fsync path below stays clear. */}
      <g opacity={fadeIn(frame, 6, 12)}>
        <Label x={210} y={226} size={FONT.label} weight={600} color={palette.compute}>
          {'database process'}
        </Label>
        <Server x={210} y={320} width={196} height={124} />
      </g>

      <g opacity={fadeIn(frame, 12, 12)}>
        <rect
          x={488}
          y={254}
          width={280}
          height={132}
          rx={12}
          fill={withAlpha(palette.accent, 0.12)}
          stroke={palette.accent}
          strokeWidth={2}
        />
        <Label x={628} y={294} size={FONT.sublabel} color={palette.accent}>
          {'MEMORY'}
        </Label>
        <Label x={628} y={334} size={22} color={palette.text} weight={600}>
          {'fast, not yet safe'}
        </Label>
      </g>

      <g opacity={fadeIn(frame, 16, 12)}>
        <Label x={1036} y={200} size={FONT.label} weight={600} color={palette.data}>
          {'disk'}
        </Label>
        <Label x={1036} y={226} size={FONT.sublabel} color={palette.textMuted}>
          {'survives power loss'}
        </Label>
        <Database x={1036} y={320} width={168} height={134} />
      </g>

      <Arrow
        from={{ x: 312, y: 280 }}
        to={{ x: 478, y: 280 }}
        progress={interpolate(frame, [sec(5.6), sec(6.4)], [0, 1])}
        color={palette.client}
        width={2.2}
        label="write()"
      />
      <Arrow
        from={{ x: 478, y: 362 }}
        to={{ x: 312, y: 362 }}
        progress={interpolate(frame, [sec(6.6), sec(7.4)], [0, 1])}
        color={palette.ok}
        width={2.2}
        label="ok, immediately"
      />
      <Arrow
        from={{ x: 778, y: 320 }}
        to={{ x: 944, y: 320 }}
        progress={interpolate(frame, [sec(8.2), sec(9.2)], [0, 1])}
        color={palette.textMuted}
        width={1.8}
        dashed
        label="eventually"
      />

      <g opacity={fsyncIn}>
        <Arrow
          from={{ x: 210, y: 390 }}
          to={{ x: 1036, y: 396 }}
          via={[
            { x: 210, y: 492 },
            { x: 1036, y: 492 },
          ]}
          progress={interpolate(frame, [sec(12.2), sec(13.6)], [0, 1])}
          color={palette.warn}
          width={3}
          label="fsync()"
          labelOffset={-14}
        />
        <Caption
          x={WIDTH / 2}
          y={546}
          lines={[
            'Returns only once the bytes are on the device. Far slower - and that is durability.',
          ]}
          size={19}
          color={palette.warn}
        />
      </g>

      <g opacity={fadeIn(frame, sec(18.0), 16)}>
        <Caption
          x={WIDTH / 2}
          y={CONTENT.bottom - 6}
          lines={['So: sync one small log first. Update the real data afterwards.']}
          size={20}
          color={palette.accent}
        />
      </g>
    </Stage>
  );
}

/** Scene 5 — all of the changes, or none of them. */
const COL_TITLE_Y = 150;
const CARD_Y = CONTENT.centreY - 6;
const TOTAL_Y = CARD_Y + 176;

function TransactionScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const debited = frame >= sec(3.6);
  const crashed = frame >= sec(6.0);
  const rightIn = fadeIn(frame, sec(12.0), 16);
  const rolledBack = frame >= sec(14.6);

  const card = (
    x: number,
    y: number,
    name: string,
    value: string,
    tone: string,
    opacity: number,
  ) => (
    <g opacity={opacity}>
      <rect
        x={x - 98}
        y={y - 64}
        width={196}
        height={128}
        rx={12}
        fill={palette.surface}
        stroke={tone}
        strokeWidth={2}
      />
      <Label x={x} y={y - 32} size={FONT.sublabel} color={palette.textMuted}>
        {name}
      </Label>
      <text
        x={x}
        y={y + 30}
        textAnchor="middle"
        fontSize={46}
        fontWeight={700}
        fill={tone}
        style={{ fontFamily: MONO_STACK }}
      >
        {value}
      </text>
    </g>
  );

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <g opacity={fadeIn(frame, 0, 12)}>
        <Label x={WIDTH / 2} y={CONTENT.top + 22} size={FONT.heading} color={palette.textMuted}>
          {'Two changes, one unit'}
        </Label>
      </g>

      <line x1={640} y1={124} x2={640} y2={568} stroke={palette.border} strokeWidth={1.5} />

      {/* Without a transaction. */}
      <Label
        x={360}
        y={COL_TITLE_Y}
        size={23}
        weight={700}
        color={palette.danger}
        opacity={fadeIn(frame, 6, 12)}
      >
        {'no transaction'}
      </Label>
      {card(
        214,
        CARD_Y,
        'ACCOUNT A',
        debited ? '75' : '100',
        debited ? palette.danger : palette.text,
        fadeIn(frame, 10, 12),
      )}
      {card(506, CARD_Y, 'ACCOUNT B', '40', palette.text, fadeIn(frame, 14, 12))}
      <Arrow
        from={{ x: 322, y: CARD_Y }}
        to={{ x: 398, y: CARD_Y }}
        progress={interpolate(frame, [sec(2.4), sec(3.2)], [0, 1])}
        color={palette.accent}
        width={2.4}
        label="25"
        labelOffset={-16}
      />
      {crashed ? (
        <g opacity={fadeIn(frame, sec(6.0), 10)}>
          <rect
            x={300}
            y={CARD_Y + 84}
            width={128}
            height={44}
            rx={9}
            fill={palette.surface}
            stroke={palette.danger}
            strokeWidth={2.5}
            opacity={0.7 + 0.3 * pulse(frame, 34)}
          />
          <Label x={364} y={CARD_Y + 106} size={20} color={palette.danger} weight={700}>
            {'crash'}
          </Label>
        </g>
      ) : null}
      <g opacity={fadeIn(frame, sec(7.2), 14)}>
        <Label x={360} y={TOTAL_Y} size={24} color={palette.danger} weight={700}>
          {'total: 115, and it was 140'}
        </Label>
        <Label x={360} y={TOTAL_Y + 38} size={19} color={palette.textMuted}>
          {'25 destroyed by a crash between two writes'}
        </Label>
      </g>

      {/* With a transaction. */}
      <g opacity={rightIn}>
        <Label x={920} y={COL_TITLE_Y} size={23} weight={700} color={palette.ok}>
          {'one transaction'}
        </Label>
        <Region
          x={676}
          y={CARD_Y - 92}
          width={488}
          height={184}
          label="begin ... commit"
          color={palette.ok}
        />
        {card(
          790,
          CARD_Y,
          'ACCOUNT A',
          rolledBack ? '100' : '75',
          rolledBack ? palette.ok : palette.textMuted,
          1,
        )}
        {card(1050, CARD_Y, 'ACCOUNT B', '40', rolledBack ? palette.ok : palette.textMuted, 1)}
        <Label
          x={920}
          y={TOTAL_Y}
          size={24}
          color={rolledBack ? palette.ok : palette.textMuted}
          weight={700}
        >
          {rolledBack ? 'total: 140, rolled back' : 'crash before commit'}
        </Label>
        <Label x={920} y={TOTAL_Y + 38} size={19} color={palette.textMuted}>
          {'all of the changes, or none of them'}
        </Label>
      </g>
    </Stage>
  );
}

/** Scene 6 — what you are actually running a database for. */
function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const { opacity, dy } = riseIn(frame, 2, 20, 18);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <g opacity={opacity} transform={`translate(0 ${dy})`}>
        <Label x={WIDTH / 2} y={228} size={FONT.heading} color={palette.accent}>
          {'What you are actually running it for'}
        </Label>
        <Caption
          x={WIDTH / 2}
          y={296}
          lines={['Not storage.', 'Four promises a file cannot make.']}
          size={40}
          color={palette.text}
          lineHeight={1.4}
        />
        <rect
          x={WIDTH / 2 - 38}
          y={400}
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

export default function WhatADatabaseDoes() {
  return (
    <LessonVideo title={title} eyebrow="How Software Runs" cues={cues}>
      <Scene from={2.4} durationInSeconds={14.1} name="lost-write">
        <LostWriteScene />
      </Scene>

      <Scene from={16.5} durationInSeconds={10.5} name="torn-write">
        <TornWriteScene />
      </Scene>

      <Scene from={27} durationInSeconds={20.5} name="scan-vs-index">
        <ScanScene />
      </Scene>

      <Scene from={47.5} durationInSeconds={22.5} name="durability">
        <DurabilityScene />
      </Scene>

      <Scene from={70} durationInSeconds={17.5} name="transaction">
        <TransactionScene />
      </Scene>

      <Scene from={87.5} durationInSeconds={7.2} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
