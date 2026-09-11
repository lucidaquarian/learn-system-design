import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  Client,
  Database,
  FONT,
  Label,
  MONO_STACK,
  Packet,
  Queue,
  Server,
  Stage,
  fadeIn,
  fadeOut,
  interpolate,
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
import { CONTENT, FPS, HEIGHT, WIDTH, stackTop } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Adding a Database';
export const durationInFrames = narrationDuration(cues);
export { cues };

/** The module's shared layout. The client and the app instance keep the
 *  positions they had in `deploy-a-tiny-app`; the database claims the far
 *  right, and the gap at CACHE_X is filled in `add-a-cache`. */
const ROW_Y = CONTENT.centreY;
const CLIENT_X = 175;
const APP_X = 500;
const CACHE_X = 800;
const DB_X = 1090;

const CODES = ['k3f9x2', 'p0m4a1', 'z7qr2v'];

/** The in-process memory that lesson one ended on, drawn so it can be emptied. */
function MemoryBox({
  x,
  y,
  codes,
  opacity,
  contentOpacity,
  empty,
}: {
  x: number;
  y: number;
  codes: readonly string[];
  opacity: number;
  contentOpacity: number;
  empty?: string;
}) {
  const palette = usePalette();
  const w = 300;
  const h = 116;
  return (
    <g opacity={opacity}>
      <rect
        x={x - w / 2}
        y={y - h / 2}
        width={w}
        height={h}
        rx={10}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={2}
        strokeDasharray="7 6"
      />
      <text
        x={x - w / 2 + 14}
        y={y - h / 2 + 22}
        fontSize={12}
        fontWeight={700}
        fill={palette.textMuted}
        letterSpacing={1.1}
      >
        {'IN THIS PROCESS'}
      </text>
      {empty ? (
        <Label x={x} y={y + 14} size={19} color={palette.danger} weight={700}>
          {empty}
        </Label>
      ) : (
        <g opacity={contentOpacity}>
          {codes.map((code, i) => (
            <text
              key={code}
              x={x}
              y={y + 2 + i * 24}
              textAnchor="middle"
              fontSize={17}
              fill={palette.text}
              style={{ fontFamily: MONO_STACK }}
            >
              {`${code} -> example.com`}
            </text>
          ))}
        </g>
      )}
    </g>
  );
}

/** Scene 1 — the two bugs that are not bugs. */
function TwoBugsScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const DEPLOY = 2.6 * FPS;
  const SECOND = 5.2 * FPS;

  // Two instance rows, centred in the content area.
  const topRow = stackTop(2, 74, 138) + 37;
  const bottomRow = topRow + 212;
  const memX = 790;
  const wiped = frame >= DEPLOY + 14;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <g opacity={fadeIn(frame, 0, 12)}>
        <Client x={CLIENT_X} y={ROW_Y} label="client" />
        <Server x={APP_X} y={topRow} width={148} label="instance 1" />
        <Arrow
          from={{ x: CLIENT_X + 58, y: ROW_Y - 22 }}
          to={{ x: APP_X - 84, y: topRow + 16 }}
          progress={fadeIn(frame, 8, 14)}
          color={palette.client}
        />
        <MemoryBox
          x={memX}
          y={topRow}
          codes={CODES}
          opacity={1}
          contentOpacity={wiped ? fadeOut(frame, DEPLOY + 14, 10) : 1}
          {...(wiped ? { empty: 'empty after the restart' } : {})}
        />
        <Arrow
          from={{ x: APP_X + 84, y: topRow }}
          to={{ x: memX - 160, y: topRow }}
          progress={fadeIn(frame, 12, 10)}
          color={palette.border}
        />
      </g>

      <g opacity={fadeIn(frame, DEPLOY, 10)}>
        <rect
          x={APP_X - 96}
          y={topRow - 104}
          width={192}
          height={38}
          rx={9}
          fill={withAlpha(palette.warn, 0.18)}
          stroke={palette.warn}
          strokeWidth={2}
        />
        <Label x={APP_X} y={topRow - 85} size={17} weight={700} color={palette.warn}>
          {'deploy v1.4.1'}
        </Label>
      </g>

      <g opacity={fadeIn(frame, SECOND, 14)}>
        <Server x={APP_X} y={bottomRow} width={148} label="instance 2" />
        <Arrow
          from={{ x: CLIENT_X + 58, y: ROW_Y + 22 }}
          to={{ x: APP_X - 84, y: bottomRow - 16 }}
          progress={fadeIn(frame, SECOND, 14)}
          color={palette.client}
        />
        <MemoryBox
          x={memX}
          y={bottomRow}
          codes={[]}
          opacity={1}
          contentOpacity={1}
          empty="never had them"
        />
        <Arrow
          from={{ x: APP_X + 84, y: bottomRow }}
          to={{ x: memX - 160, y: bottomRow }}
          progress={fadeIn(frame, SECOND + 6, 10)}
          color={palette.border}
        />
        <text
          x={1016}
          y={bottomRow + 7}
          fontSize={26}
          fontWeight={700}
          fill={palette.danger}
          style={{ fontFamily: MONO_STACK }}
          opacity={fadeIn(frame, SECOND + 16, 12)}
        >
          {'404'}
        </text>
      </g>
    </Stage>
  );
}

/** Scene 2 — the state moves out, and the instances become interchangeable. */
function MoveOutScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const MOVE = 1.6 * FPS;
  const STATELESS = 9.5 * FPS;

  const rows = [252, 404];
  // The chips slide from inside the process to inside the database.
  const travel = interpolate(frame, [MOVE, MOVE + 34], [0, 1]);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label
        x={WIDTH / 2}
        y={140}
        size={FONT.heading}
        color={palette.textMuted}
        opacity={fadeIn(frame, 0, 12)}
      >
        {'Move it somewhere that outlives any one process'}
      </Label>

      <Client x={CLIENT_X} y={ROW_Y} label="client" opacity={fadeIn(frame, 0, 10)} />
      {rows.map((y, i) => (
        <g key={y} opacity={fadeIn(frame, stagger(i, 5), 10)}>
          <Server
            x={APP_X}
            y={y}
            width={148}
            label={`instance ${i + 1}`}
            {...(frame >= STATELESS ? { sublabel: 'stateless' } : {})}
            highlight={frame >= STATELESS ? fadeIn(frame, STATELESS, 14) : 0}
          />
          <Arrow
            from={{ x: CLIENT_X + 58, y: ROW_Y + (i === 0 ? -20 : 20) }}
            to={{ x: APP_X - 84, y: y + (i === 0 ? 14 : -14) }}
            progress={fadeIn(frame, 6, 12)}
            color={palette.client}
          />
          <Arrow
            from={{ x: APP_X + 84, y }}
            to={{ x: DB_X - 74, y: ROW_Y + (i === 0 ? -22 : 22) }}
            progress={fadeIn(frame, MOVE + 20, 16)}
            color={palette.data}
            width={2.2}
          />
        </g>
      ))}

      <g opacity={fadeIn(frame, MOVE, 14)}>
        <Database
          x={DB_X}
          y={ROW_Y}
          width={130}
          height={108}
          label="links"
          sublabel="one copy, shared"
        />
      </g>

      {CODES.map((code, i) => {
        const from: Point = { x: 604, y: 240 + i * 22 };
        const to: Point = { x: DB_X, y: 310 + i * 20 };
        const t = Math.min(1, Math.max(0, travel * 1.25 - i * 0.12));
        if (t <= 0) return null;
        return (
          <Packet
            key={code}
            at={{ x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t }}
            size={13}
            color={palette.data}
            opacity={t < 1 ? 1 : 0.65}
            trail={t < 1 ? 18 : 0}
          />
        );
      })}

      <Caption
        x={WIDTH / 2}
        y={540}
        lines={['Any instance can now serve any request. Add one, kill one, restart one.']}
        size={21}
        color={palette.text}
        opacity={fadeIn(frame, STATELESS, 14)}
      />
    </Stage>
  );
}

/** Scene 3 — the connection string, and the pool that reuses connections. */
function PoolScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const POOL = 5.5 * FPS;
  const BORROW = 11 * FPS;
  const FULL = 16.5 * FPS;

  const slots = 10;
  const slotW = 118;
  const slotH = 18;
  const gap = 5;
  const stackH = slots * slotH + (slots - 1) * gap;
  const topY = ROW_Y - stackH / 2;

  const busy = Math.round(interpolate(frame, [BORROW, FULL + 10], [2, slots]));
  const waiting = Math.round(interpolate(frame, [FULL, FULL + 40], [0, 5]));

  // A connection being borrowed, on a loop, for as long as the scene runs.
  const hop = packetTravel(Math.max(0, frame - BORROW) % 46, 0, 24, [
    { x: APP_X + 84, y: ROW_Y },
    { x: CACHE_X - 84, y: ROW_Y },
  ]);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <g opacity={fadeIn(frame, 0, 12)}>
        <rect
          x={210}
          y={64}
          width={860}
          height={52}
          rx={10}
          fill={palette.surface}
          stroke={palette.data}
          strokeWidth={2}
        />
        <text
          x={640}
          y={96}
          textAnchor="middle"
          fontSize={20}
          fill={palette.text}
          style={{ fontFamily: MONO_STACK }}
        >
          {'postgres://app_user:PASSWORD@db.internal:5432/links'}
        </text>
        <Label x={640} y={136} size={15} color={palette.warn}>
          {'it holds a password, so it arrives from the secret store'}
        </Label>
      </g>

      <Client x={CLIENT_X} y={ROW_Y} label="client" opacity={fadeIn(frame, 2, 10)} />
      <Server x={APP_X} y={ROW_Y} width={148} label="instance" opacity={fadeIn(frame, 2, 10)} />
      <Arrow
        from={{ x: CLIENT_X + 58, y: ROW_Y }}
        to={{ x: APP_X - 84, y: ROW_Y }}
        progress={fadeIn(frame, 8, 12)}
        color={palette.client}
      />

      <g opacity={fadeIn(frame, POOL, 14)}>
        <rect
          x={CACHE_X - 78}
          y={topY - 20}
          width={156}
          height={stackH + 40}
          rx={12}
          fill={withAlpha(palette.data, 0.07)}
          stroke={palette.data}
          strokeWidth={2}
        />
        <Label x={CACHE_X} y={topY - 40} size={17} weight={700} color={palette.data}>
          {'connection pool'}
        </Label>
        {Array.from({ length: slots }, (_, i) => {
          const isBusy = i < busy;
          return (
            <rect
              key={i}
              x={CACHE_X - slotW / 2}
              y={topY + i * (slotH + gap)}
              width={slotW}
              height={slotH}
              rx={5}
              fill={isBusy ? withAlpha(palette.data, 0.75) : 'none'}
              stroke={palette.data}
              strokeWidth={1.5}
              strokeOpacity={isBusy ? 1 : 0.45}
            />
          );
        })}
        <Arrow
          from={{ x: APP_X + 84, y: ROW_Y }}
          to={{ x: CACHE_X - 84, y: ROW_Y }}
          progress={fadeIn(frame, POOL + 6, 12)}
          color={palette.data}
        />
        <Arrow
          from={{ x: CACHE_X + 84, y: ROW_Y }}
          to={{ x: DB_X - 74, y: ROW_Y }}
          progress={fadeIn(frame, POOL + 10, 12)}
          color={palette.data}
        />
        <Database x={DB_X} y={ROW_Y} width={130} height={108} label="links" />
      </g>

      {frame >= BORROW ? (
        <Packet at={hop.point} size={14} color={palette.packet} trail={20} />
      ) : null}

      <g opacity={fadeIn(frame, FULL, 14)}>
        <Queue
          x={CACHE_X}
          y={516}
          width={214}
          height={54}
          slots={5}
          filled={waiting}
          label="requests waiting for a connection"
        />
      </g>

      <Caption
        x={300}
        y={452}
        lines={['borrow a connection,', 'run the query,', 'hand it back']}
        size={19}
        lineHeight={1.5}
        opacity={fadeIn(frame, BORROW, 12)}
      />
    </Stage>
  );
}

/** Scene 4 — the two ways to get the pool size wrong, and the arithmetic. */
function PoolSizeScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const MATH = 5.5 * FPS;

  const panels = [
    {
      title: 'too small',
      lines: ['requests queue for a connection', 'while the database sits half idle'],
      colour: palette.warn,
      x: 340,
    },
    {
      title: 'too large',
      lines: [
        'every connection costs memory,',
        'and more queries at once means',
        'all of them run slower',
      ],
      colour: palette.danger,
      x: 940,
    },
  ];

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      {panels.map((panel, i) => (
        <g key={panel.title} opacity={fadeIn(frame, stagger(i, 8), 14)}>
          <rect
            x={panel.x - 260}
            y={132}
            width={520}
            height={190}
            rx={14}
            fill={palette.surface}
            stroke={panel.colour}
            strokeWidth={2}
          />
          <Label x={panel.x} y={176} size={30} weight={700} color={panel.colour}>
            {panel.title}
          </Label>
          <Caption x={panel.x} y={224} lines={panel.lines} size={19} lineHeight={1.5} />
        </g>
      ))}

      <g opacity={fadeIn(frame, MATH, 14)}>
        <text
          x={WIDTH / 2}
          y={412}
          textAnchor="middle"
          fontSize={34}
          fontWeight={700}
          fill={palette.text}
          style={{ fontFamily: MONO_STACK }}
        >
          {'10 instances  x  pool of 20  =  200 connections'}
        </text>
        <text
          x={WIDTH / 2}
          y={470}
          textAnchor="middle"
          fontSize={30}
          fontWeight={700}
          fill={palette.danger}
          style={{ fontFamily: MONO_STACK }}
          opacity={fadeIn(frame, MATH + 16, 12)}
        >
          {'server limit  ~ 100'}
        </text>
        <Caption
          x={WIDTH / 2}
          y={520}
          lines={['pool size and instance count are one decision, not two']}
          size={20}
          opacity={fadeIn(frame, MATH + 24, 12)}
        />
      </g>
    </Stage>
  );
}

/** Scene 5 — migrations: numbered, ordered, applied exactly once. */
function MigrationScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const files = [
    '001_create_links.sql',
    '002_add_clicks.sql',
    '003_add_expires_at.sql',
    '004_backfill_expires.sql',
  ];
  const APPLY = 1.2 * FPS;
  const step = 14;
  const firstRow = stackTop(files.length, 56, 20) + 28;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label
        x={WIDTH / 2}
        y={92}
        size={FONT.heading}
        color={palette.textMuted}
        opacity={fadeIn(frame, 0, 12)}
      >
        {'In order, exactly once, in every environment'}
      </Label>

      {files.map((file, i) => {
        const y = firstRow + i * 76;
        const appear = fadeIn(frame, APPLY + stagger(i, step), 12);
        const applied = frame >= APPLY + stagger(i, step) + 14;
        return (
          <g key={file} opacity={appear}>
            <rect
              x={140}
              y={y - 28}
              width={430}
              height={56}
              rx={9}
              fill={palette.surface}
              stroke={applied ? palette.ok : palette.border}
              strokeWidth={2}
            />
            <text
              x={166}
              y={y + 7}
              fontSize={20}
              fill={palette.text}
              style={{ fontFamily: MONO_STACK }}
            >
              {file}
            </text>
            {applied ? (
              <path
                d={`M 528 ${y - 2} l 8 9 l 16 -18`}
                fill="none"
                stroke={palette.ok}
                strokeWidth={3.5}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ) : null}
            <Arrow
              from={{ x: 580, y }}
              to={{ x: 856, y: ROW_Y }}
              progress={applied ? 1 : 0}
              color={palette.data}
              opacity={0.55}
            />
          </g>
        );
      })}

      <Database
        x={940}
        y={ROW_Y}
        width={132}
        height={112}
        label="links"
        opacity={fadeIn(frame, 0, 12)}
      />

      <g opacity={fadeIn(frame, APPLY + 4 * step + 14, 14)}>
        <rect
          x={1010}
          y={248}
          width={200}
          height={160}
          rx={10}
          fill={palette.surface}
          stroke={palette.ok}
          strokeWidth={2}
        />
        <text x={1028} y={276} fontSize={12} fontWeight={700} fill={palette.ok} letterSpacing={1.1}>
          {'SCHEMA_MIGRATIONS'}
        </text>
        {['001', '002', '003', '004'].map((v, i) => (
          <text
            key={v}
            x={1028}
            y={310 + i * 26}
            fontSize={19}
            fill={palette.text}
            style={{ fontFamily: MONO_STACK }}
          >
            {`${v}  applied`}
          </text>
        ))}
      </g>

      <Caption
        x={WIDTH / 2}
        y={556}
        lines={['The schema is not a file. It is every migration, applied in order.']}
        size={20}
        opacity={fadeIn(frame, APPLY + 4 * step + 26, 14)}
      />
    </Stage>
  );
}

/** Scene 6 — two instances writing at the same instant. */
function RaceScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const SEND = 1.4 * FPS;
  const VERDICT = 5.4 * FPS;
  const COUNTER = 9.2 * FPS;
  const CLOSER = 13.2 * FPS;

  const dbX = 950;
  const rows = [
    { y: 204, label: 'instance 1', ok: true },
    { y: 452, label: 'instance 2', ok: false },
  ];

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Caption
        x={640}
        y={110}
        lines={
          frame >= COUNTER
            ? ['One statement, so there is no gap between the read and the write']
            : ['Both pick the same code. Both check. Both insert.']
        }
        size={20}
        color={palette.text}
        opacity={fadeIn(frame, 0, 12)}
      />

      <Database
        x={dbX}
        y={ROW_Y}
        width={136}
        height={116}
        label="links"
        {...(frame >= VERDICT ? { sublabel: 'code TEXT PRIMARY KEY' } : {})}
        highlight={frame >= VERDICT ? fadeIn(frame, VERDICT, 12) : 0}
        opacity={fadeIn(frame, 0, 10)}
      />

      {rows.map((row, i) => {
        const path: Point[] = [
          { x: 500, y: row.y },
          { x: 740, y: row.y },
          { x: dbX - 86, y: ROW_Y + (i === 0 ? -26 : 26) },
        ];
        const shot = packetTravel(frame, SEND + stagger(i, 3), 34, path);
        const statement = frame >= COUNTER ? 'UPDATE clicks = clicks + 1' : 'INSERT code = k3f9x2';
        return (
          <g key={row.label} opacity={fadeIn(frame, stagger(i, 4), 10)}>
            <Server x={420} y={row.y} width={148} label={row.label} />
            <Arrow
              from={path[0] as Point}
              to={path[2] as Point}
              via={[path[1] as Point]}
              progress={fadeIn(frame, SEND, 14)}
              color={palette.compute}
              opacity={0.6}
            />
            <text
              x={666}
              y={row.y - 30}
              textAnchor="middle"
              fontSize={18}
              fill={palette.text}
              style={{ fontFamily: MONO_STACK }}
            >
              {statement}
            </text>
            {shot.visible ? (
              <Packet at={shot.point} size={15} color={palette.compute} trail={18} />
            ) : null}
            <g opacity={frame >= COUNTER ? 0 : fadeIn(frame, VERDICT + stagger(i, 5), 12)}>
              <text
                x={1035}
                y={row.y + 7}
                fontSize={22}
                fontWeight={700}
                fill={row.ok ? palette.ok : palette.danger}
                style={{ fontFamily: MONO_STACK }}
              >
                {row.ok ? 'inserted' : 'duplicate key'}
              </text>
              {row.ok ? null : (
                <Caption
                  x={1035}
                  y={row.y + 34}
                  lines={['catch it, retry with', 'a different code']}
                  size={15}
                  anchor="start"
                />
              )}
            </g>
          </g>
        );
      })}

      <Label
        x={WIDTH / 2}
        y={574}
        size={25}
        weight={700}
        color={palette.accent}
        opacity={fadeIn(frame, CLOSER, 14) * (0.6 + 0.4 * pulse(Math.max(0, frame - CLOSER), 40))}
      >
        {'The only thing they share is the only thing that can arbitrate'}
      </Label>
    </Stage>
  );
}

/** Scene 7 — the diagram you now have, and the cost it came with. */
function NowScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const { opacity, dy } = riseIn(frame, 0, 18, 14);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label
        x={WIDTH / 2}
        y={140}
        size={FONT.heading}
        color={palette.textMuted}
        opacity={fadeIn(frame, 0, 12)}
      >
        {'What you have now'}
      </Label>

      <g opacity={opacity} transform={`translate(0 ${dy})`}>
        <Client x={CLIENT_X} y={ROW_Y} label="client" />
        <Arrow
          from={{ x: CLIENT_X + 58, y: ROW_Y }}
          to={{ x: APP_X - 84, y: ROW_Y }}
          progress={fadeIn(frame, 4, 14)}
          color={palette.client}
          width={2.4}
        />
        <Server x={APP_X} y={ROW_Y} width={148} label="instance" sublabel="stateless" />
        <Arrow
          from={{ x: APP_X + 84, y: ROW_Y }}
          to={{ x: DB_X - 74, y: ROW_Y }}
          progress={fadeIn(frame, 12, 18)}
          color={palette.data}
          width={2.4}
        />
        <Database x={DB_X} y={ROW_Y} width={132} height={112} label="links" />
      </g>

      <g opacity={fadeIn(frame, 26, 14)}>
        <rect
          x={CACHE_X - 194}
          y={ROW_Y + 66}
          width={388}
          height={58}
          rx={10}
          fill={palette.surface}
          stroke={palette.warn}
          strokeWidth={2}
        />
        <Label x={CACHE_X} y={ROW_Y + 95} size={19} weight={700} color={palette.warn}>
          {'a network hop, every request'}
        </Label>
      </g>

      <Label
        x={WIDTH / 2}
        y={528}
        size={26}
        weight={700}
        color={palette.accent}
        opacity={fadeIn(frame, 44, 14)}
      >
        {'Next: measure it, then put a cache in front'}
      </Label>
    </Stage>
  );
}

export default function AddADatabase() {
  return (
    <LessonVideo title={title} eyebrow="Your First System" cues={cues}>
      <Scene from={2.4} durationInSeconds={9.6} name="two-bugs">
        <TwoBugsScene />
      </Scene>

      <Scene from={12} durationInSeconds={16} name="move-out">
        <MoveOutScene />
      </Scene>

      <Scene from={28} durationInSeconds={22} name="pool">
        <PoolScene />
      </Scene>

      <Scene from={50} durationInSeconds={11} name="pool-size">
        <PoolSizeScene />
      </Scene>

      <Scene from={61} durationInSeconds={11.5} name="migrations">
        <MigrationScene />
      </Scene>

      <Scene from={72.5} durationInSeconds={17.5} name="two-writers">
        <RaceScene />
      </Scene>

      <Scene from={90} durationInSeconds={7.2} name="now">
        <NowScene />
      </Scene>
    </LessonVideo>
  );
}
