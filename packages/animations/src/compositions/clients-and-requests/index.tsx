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
  Server,
  Stage,
  fadeIn,
  heldEmphasis,
  interpolate,
  packetTravel,
  pulse,
  riseIn,
  stagger,
  usePalette,
  type Point,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CONTENT, FPS, HEIGHT, WIDTH, stackTop } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Clients, Requests, and Responses';
export const durationInFrames = narrationDuration(cues);
export { cues };

const sec = (seconds: number) => Math.round(seconds * FPS);

/** A mono line inside one of the message panels. */
function WireLine({
  x,
  y,
  text,
  note,
  color,
  opacity,
  noteX,
}: {
  x: number;
  y: number;
  text: string;
  note: string;
  color: string;
  opacity: number;
  noteX: number;
}) {
  const palette = usePalette();
  return (
    <g opacity={opacity}>
      <text x={x} y={y} fontSize={21} fill={color} style={{ fontFamily: MONO_STACK }}>
        {text}
      </text>
      <text
        x={noteX}
        y={y}
        textAnchor="end"
        fontSize={13}
        fontWeight={700}
        fill={palette.textMuted}
      >
        {note}
      </text>
    </g>
  );
}

/**
 * Scene 1 — the pair. The request panel fills in line by line, the method is
 * called out as a promise, and the response comes back underneath.
 */
function PairScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const requestLines = [
    { text: 'POST  /orders  HTTP/1.1', note: 'METHOD + PATH', color: palette.text },
    { text: 'Host: api.example.com', note: 'Headers', color: palette.textMuted },
    { text: 'Content-Type: application/json', note: '', color: palette.textMuted },
    { text: '{"sku": "SKU-91", "quantity": 2}', note: 'Body', color: palette.client },
  ];
  const responseLines = [
    { text: 'HTTP/1.1  201 Created', note: 'Status code', color: palette.ok },
    { text: 'Content-Type: application/json', note: 'Headers', color: palette.textMuted },
    { text: '{"id": 8817, "status": "confirmed"}', note: 'Body', color: palette.text },
  ];

  const methodGlow = frame >= sec(10.1) ? 0.55 + 0.45 * pulse(frame, 36) : 0;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <g>
        <Label x={WIDTH / 2} y={58} size={FONT.heading} color={palette.textMuted}>
          {'One asks. One answers.'}
        </Label>
      </g>

      <Label
        x={150}
        y={306}
        size={FONT.label}
        color={palette.client}
        opacity={fadeIn(frame, 6, 12)}
      >
        {'client'}
      </Label>
      <Client x={150} y={368} width={108} height={84} opacity={fadeIn(frame, 6, 12)} />

      <Label
        x={1130}
        y={306}
        size={FONT.label}
        color={palette.compute}
        opacity={fadeIn(frame, 10, 12)}
      >
        {'server'}
      </Label>
      <Server x={1130} y={368} width={132} height={92} opacity={fadeIn(frame, 10, 12)} />

      {/* Request */}
      <g opacity={fadeIn(frame, sec(3.6), 14)}>
        <rect
          x={300}
          y={110}
          width={680}
          height={180}
          rx={12}
          fill={palette.surface}
          stroke={palette.client}
          strokeWidth={1.8}
          opacity={0.95}
        />
        <rect x={300} y={110} width={680} height={4} rx={2} fill={palette.client} />
      </g>
      {requestLines.map((line, i) => (
        <WireLine
          key={line.text}
          x={326}
          y={158 + i * 38}
          text={line.text}
          note={line.note}
          color={line.color}
          noteX={956}
          opacity={fadeIn(frame, sec(4.6) + stagger(i, 14), 12)}
        />
      ))}
      {methodGlow > 0 ? (
        <g opacity={methodGlow}>
          <rect
            x={320}
            y={140}
            width={64}
            height={26}
            rx={6}
            fill="none"
            stroke={palette.accent}
            strokeWidth={2}
          />
          <Label x={352} y={96} size={FONT.sublabel} color={palette.accent}>
            {'A promise, not a label'}
          </Label>
        </g>
      ) : null}

      <Arrow
        from={{ x: 214, y: 312 }}
        to={{ x: 1058, y: 312 }}
        progress={interpolate(frame, [sec(2.6), sec(3.6)], [0, 1])}
        color={palette.client}
        width={2.2}
      />

      {/* Response */}
      <Arrow
        from={{ x: 1058, y: 424 }}
        to={{ x: 214, y: 424 }}
        progress={interpolate(frame, [sec(15.1), sec(16.1)], [0, 1])}
        color={palette.ok}
        width={2.2}
      />
      <g opacity={fadeIn(frame, sec(15.5), 12)}>
        <rect
          x={300}
          y={446}
          width={680}
          height={150}
          rx={12}
          fill={palette.surface}
          stroke={palette.ok}
          strokeWidth={1.8}
          opacity={0.95}
        />
        <rect x={300} y={446} width={680} height={4} rx={2} fill={palette.ok} />
      </g>
      {responseLines.map((line, i) => (
        <WireLine
          key={line.text}
          y={492 + i * 38}
          x={326}
          text={line.text}
          note={line.note}
          color={line.color}
          noteX={956}
          opacity={fadeIn(frame, sec(15.8) + stagger(i, 11), 10)}
        />
      ))}
    </Stage>
  );
}

/** Scene 2 — the three status groups, read as "whose move is it?". */
const GROUPS = [
  {
    code: '2xx',
    title: 'it worked',
    examples: '200 OK  ·  201 Created',
    move: 'nothing to do',
    tone: 'ok' as const,
    at: 5.5,
  },
  {
    code: '4xx',
    title: 'you got it wrong',
    examples: '400 Bad Request  ·  404 Not Found',
    move: 'the client must change something',
    tone: 'warn' as const,
    at: 10.5,
  },
  {
    code: '5xx',
    title: 'we got it wrong',
    examples: '500 Internal  ·  503 Unavailable',
    move: 'the same request may work later',
    tone: 'danger' as const,
    at: 15.5,
  },
];

const BAND_HEIGHT = 112;
const BAND_GAP = 26;
const BAND_TOP = stackTop(GROUPS.length, BAND_HEIGHT, BAND_GAP) + 26;

function StatusScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <g>
        <Label x={WIDTH / 2} y={92} size={34} weight={700} color={palette.text}>
          {'Whose move is it?'}
        </Label>
        <Label x={WIDTH / 2} y={132} size={FONT.heading} color={palette.textMuted}>
          {'the group matters more than the number'}
        </Label>
      </g>

      {GROUPS.map((group, i) => {
        const y = BAND_TOP + i * (BAND_HEIGHT + BAND_GAP);
        const tone = palette[group.tone];
        /*
         * Every band is on screen from the first frame. Risen in one at a time
         * they left this twenty-one-second scene nearly empty for its first
         * five, under a heading comparing groups the viewer could not yet see.
         */
        const opacity = heldEmphasis(frame, sec(group.at), 0.4, 18);
        return (
          <g key={group.code} opacity={opacity}>
            <rect
              x={160}
              y={y}
              width={960}
              height={BAND_HEIGHT}
              rx={14}
              fill={palette.surface}
              stroke={tone}
              strokeWidth={2}
            />
            <rect x={160} y={y} width={7} height={BAND_HEIGHT} rx={3.5} fill={tone} />
            <text
              x={206}
              y={y + 72}
              fontSize={48}
              fontWeight={700}
              fill={tone}
              style={{ fontFamily: MONO_STACK }}
            >
              {group.code}
            </text>
            <Label x={352} y={y + 44} size={27} anchor="start" weight={700} color={palette.text}>
              {group.title}
            </Label>
            <Label x={352} y={y + 78} size={17} anchor="start" color={palette.textMuted} mono>
              {group.examples}
            </Label>
            <Label x={1086} y={y + 60} size={18} anchor="end" color={tone} weight={600}>
              {group.move}
            </Label>
          </g>
        );
      })}
    </Stage>
  );
}

/** Scene 3 — the same box is a server on one arrow and a client on the next. */
function RolesScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const middle: Point = { x: 640, y: 308 };
  const asClient = fadeIn(frame, sec(5.5), 16);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <g>
        <Label x={WIDTH / 2} y={CONTENT.top + 22} size={FONT.heading} color={palette.textMuted}>
          {'A role, not a kind of software'}
        </Label>
      </g>

      <Client
        x={190}
        y={308}
        width={118}
        height={88}
        label="browser"
        opacity={fadeIn(frame, 4, 12)}
      />
      <Server x={middle.x} y={middle.y} width={186} height={108} opacity={fadeIn(frame, 10, 12)} />
      <Label
        x={middle.x}
        y={218}
        size={FONT.label}
        weight={600}
        color={palette.text}
        opacity={fadeIn(frame, 10, 12)}
      >
        {'your service'}
      </Label>
      <Database
        x={1090}
        y={308}
        width={134}
        height={104}
        label="database"
        opacity={fadeIn(frame, 16, 12)}
      />

      <Arrow
        from={{ x: 256, y: 308 }}
        to={{ x: 538, y: 308 }}
        progress={interpolate(frame, [sec(1.2), sec(2.0)], [0, 1])}
        color={palette.client}
        width={2.2}
        label="request"
        labelOffset={-14}
      />
      <Arrow
        from={{ x: 742, y: 308 }}
        to={{ x: 1016, y: 308 }}
        progress={interpolate(frame, [sec(5.5), sec(6.3)], [0, 1])}
        color={palette.client}
        width={2.2}
        label="request"
        labelOffset={-14}
      />

      {/* The same box, labelled by the arrow you happen to be looking at. */}
      <g opacity={fadeIn(frame, sec(2.6), 14)}>
        <Label x={middle.x} y={444} size={21} color={palette.compute} weight={700}>
          {'a server to the browser'}
        </Label>
      </g>
      <g opacity={asClient}>
        <Label x={middle.x} y={482} size={21} color={palette.client} weight={700}>
          {'a client of the database'}
        </Label>
        <rect
          x={middle.x - 112}
          y={middle.y - 72}
          width={224}
          height={144}
          rx={14}
          fill="none"
          stroke={palette.client}
          strokeWidth={2}
          strokeDasharray="7 6"
        />
      </g>

      <g opacity={fadeIn(frame, sec(8.4), 16)}>
        <Caption
          x={WIDTH / 2}
          y={CONTENT.bottom - 24}
          lines={['The box does not change. The arrow does.']}
          size={19}
        />
      </g>
    </Stage>
  );
}

/** Scene 4 — four worlds, one silence. */
const WORLDS = [
  { text: 'the request never arrived', done: false, at: 5.0 },
  { text: 'it arrived, and is still running', done: true, at: 10.0 },
  { text: 'it succeeded, and the reply was lost', done: true, at: 15.0 },
  { text: 'it failed, and that reply was lost too', done: true, at: 20.5 },
];

function TimeoutScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const start: Point = { x: 366, y: 166 };
  const end: Point = { x: 904, y: 166 };
  const request = packetTravel(frame, sec(1.0), 28, [start, end]);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <g>
        <Label x={WIDTH / 2} y={CONTENT.top + 18} size={FONT.heading} color={palette.textMuted}>
          {'No answer came back'}
        </Label>
      </g>

      <Client
        x={300}
        y={190}
        width={116}
        height={84}
        label="your service"
        opacity={fadeIn(frame, 4, 12)}
      />
      <Server
        x={980}
        y={190}
        width={154}
        height={100}
        label="payment provider"
        opacity={fadeIn(frame, 8, 12)}
      />

      <Arrow
        from={start}
        to={end}
        progress={interpolate(frame, [sec(1.0), sec(1.9)], [0, 1])}
        color={palette.client}
        width={2.2}
      />
      {request.visible ? (
        <Packet at={request.point} size={15} color={palette.client} trail={20} />
      ) : null}

      <Arrow
        from={{ x: 904, y: 224 }}
        to={{ x: 366, y: 224 }}
        progress={interpolate(frame, [sec(2.6), sec(3.4)], [0, 0.32])}
        color={palette.danger}
        width={2.2}
        dashed
      />
      <g opacity={fadeIn(frame, sec(3.6), 14)}>
        <text
          x={640}
          y={300}
          textAnchor="middle"
          fontSize={32}
          fontWeight={700}
          fill={palette.danger}
          style={{ fontFamily: MONO_STACK }}
          opacity={0.55 + 0.45 * pulse(frame, 44)}
        >
          {'timed out'}
        </text>
      </g>

      {WORLDS.map((world, i) => {
        const y = 350 + i * 58;
        // Same again: the four worlds fill the lower half from the first
        // frame, where before them it was empty for five of twenty-nine
        // seconds. The verdict line at the end still arrives on its cue — that
        // one is the punchline, and holding it early would give it away.
        const opacity = heldEmphasis(frame, sec(world.at), 0.4, 16);
        const tone = world.done ? palette.danger : palette.textMuted;
        return (
          <g key={world.text} opacity={opacity}>
            <text
              x={268}
              y={y + 7}
              textAnchor="end"
              fontSize={21}
              fontWeight={700}
              fill={palette.textMuted}
              style={{ fontFamily: MONO_STACK }}
            >
              {`${i + 1}.`}
            </text>
            <Label x={298} y={y} size={22} anchor="start" color={palette.text}>
              {world.text}
            </Label>
            <Label x={1086} y={y} size={19} anchor="end" color={tone} weight={700}>
              {world.done ? 'the work happened' : 'nothing happened'}
            </Label>
          </g>
        );
      })}

      <g opacity={fadeIn(frame, sec(25.0), 16)}>
        <Caption
          x={WIDTH / 2}
          y={CONTENT.bottom - 4}
          lines={['Identical from where the client is standing.']}
          size={20}
          color={palette.accent}
        />
      </g>
    </Stage>
  );
}

/** Scene 5 — the sentence to carry into every retry you ever write. */
function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const { opacity, dy } = riseIn(frame, 2, 20, 18);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <g opacity={opacity} transform={`translate(0 ${dy})`}>
        <Label x={WIDTH / 2} y={224} size={FONT.heading} color={palette.accent}>
          {'What a retry actually is'}
        </Label>
        <Caption
          x={WIDTH / 2}
          y={292}
          lines={['A second attempt at something', 'that may already have succeeded.']}
          size={40}
          color={palette.text}
          lineHeight={1.4}
        />
        <rect
          x={WIDTH / 2 - 38}
          y={396}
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

export default function ClientsAndRequests() {
  return (
    <LessonVideo title={title} eyebrow="How Software Runs" cues={cues}>
      <Scene from={2.4} durationInSeconds={19.6} name="the-pair">
        <PairScene />
      </Scene>

      <Scene from={22} durationInSeconds={21} name="status-groups">
        <StatusScene />
      </Scene>

      <Scene from={43} durationInSeconds={12} name="roles">
        <RolesScene />
      </Scene>

      <Scene from={55} durationInSeconds={29} name="the-silence">
        <TimeoutScene />
      </Scene>

      <Scene from={84} durationInSeconds={8.2} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
