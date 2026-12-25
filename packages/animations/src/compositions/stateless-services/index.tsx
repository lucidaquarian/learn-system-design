import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Cache,
  Caption,
  Client,
  Database,
  FONT,
  Label,
  LoadBalancer,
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

export const title = 'Stateless Services and Session Stores';
export const durationInFrames = narrationDuration(cues);
export { cues };

/** Emphasis that is already on screen at scene start and comes forward on its
 *  cue — the whole module uses this rather than gating elements on cues. */
const beat = (frame: number, at: number, rest = 0.45, duration = 15) =>
  heldEmphasis(frame, at * FPS, rest, duration);

/* ------------------------------------------------------------------ shared */

interface BandProps {
  cost: string;
  note: readonly string[];
  tone: string;
  top?: number;
}

/** The standing readout along the bottom of each scene. The cost string is
 *  monospaced and must stay under about 22 characters at this size. */
function ReadoutBand({ cost, note, tone, top = 486 }: BandProps) {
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

/* ----------------------------------------------------------------- scene 1 */

const SERVER_A = { x: 716, y: 206 };
const SERVER_B = { x: 716, y: 392 };
const CELL_X = 980;

/** The session in one instance's memory, and the click that lands elsewhere. */
function SessionInMemoryScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const SESSION = 4.8;
  const SECOND = 10.1;
  const STICKY = 15.6;

  const phase: 'signin' | 'session' | 'second' | 'sticky' =
    seconds >= STICKY
      ? 'sticky'
      : seconds >= SECOND
        ? 'second'
        : seconds >= SESSION
          ? 'session'
          : 'signin';

  const sessionLit = beat(frame, SESSION, 0.45, 16);
  const secondLit = beat(frame, SECOND, 0.4, 16);
  const stickyLit = beat(frame, STICKY, 0, 16);

  const READOUT: Record<typeof phase, BandProps> = {
    signin: {
      cost: 'instance A answers',
      note: [
        'The balancer picked A, and nothing is wrong yet.',
        'The user is signed in and the cookie is set.',
      ],
      tone: palette.ok,
    },
    session: {
      cost: 'held in A, only in A',
      note: [
        'The session body sits in one process.',
        'No other instance can see it.',
      ],
      tone: palette.warn,
    },
    second: {
      cost: 'HTTP 401',
      note: [
        'Both instances are healthy and the cookie is valid.',
        'The application assumed there was one of it.',
      ],
      tone: palette.danger,
    },
    sticky: {
      cost: 'pinned, not fixed',
      note: [
        'Stickiness sends the user back to A every time.',
        'A restarts, and they are signed out anyway.',
      ],
      tone: palette.warn,
    },
  };

  /** A labelled chip beside an instance. */
  const chip = (y: number, text: string, colour: string, opacity: number) => (
    <g opacity={opacity}>
      <rect
        x={CELL_X - 95}
        y={y - 28}
        width={190}
        height={56}
        rx={8}
        fill={withAlpha(colour, 0.14)}
        stroke={colour}
        strokeWidth={1.8}
      />
      {/* 13 characters is the ceiling for this box at 17px mono. */}
      <text
        x={CELL_X}
        y={y + 6}
        textAnchor="middle"
        fontSize={17}
        fontWeight={700}
        fill={colour}
        style={{ fontFamily: MONO_STACK }}
      >
        {text}
      </text>
    </g>
  );

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 22} size={FONT.heading} color={palette.textMuted}>
        {'One session, two instances'}
      </Label>

      <Client x={140} y={299} label="browser" sublabel="cookie: abc123" />

      <LoadBalancer x={392} y={299} label="balancer" />
      <Arrow from={{ x: 200, y: 299 }} to={{ x: 328, y: 299 }} color={palette.client} width={2.2} />

      {/* Both request paths exist from the first frame; the cue moves the
          emphasis rather than adding the second one late. */}
      <Arrow
        from={{ x: 452, y: 284 }}
        to={{ x: 630, y: 216 }}
        color={phase === 'sticky' ? palette.warn : palette.client}
        width={2.4}
        opacity={phase === 'second' ? 0.4 : 1}
        label="1  sign in"
        labelOffset={-22}
      />
      <Arrow
        from={{ x: 452, y: 314 }}
        to={{ x: 630, y: 382 }}
        color={phase === 'second' ? palette.danger : palette.client}
        width={phase === 'second' ? 2.8 : 2}
        opacity={phase === 'sticky' ? 0.22 : secondLit}
        label="2  next click"
        labelOffset={26}
      />

      <Server
        x={SERVER_A.x}
        y={SERVER_A.y}
        width={160}
        height={76}
        label="instance A"
        highlight={phase === 'session' || phase === 'sticky' ? sessionLit : 0}
      />
      <Server
        x={SERVER_B.x}
        y={SERVER_B.y}
        width={160}
        height={76}
        label="instance B"
        status={phase === 'second' ? 'danger' : undefined}
      />

      <Arrow
        from={{ x: 800, y: SERVER_A.y }}
        to={{ x: 879, y: SERVER_A.y }}
        color={palette.cache}
        width={2}
        opacity={sessionLit}
      />
      {chip(SERVER_A.y, 'session abc', palette.cache, sessionLit)}

      <Arrow
        from={{ x: 800, y: SERVER_B.y }}
        to={{ x: 879, y: SERVER_B.y }}
        color={palette.danger}
        width={2}
        opacity={secondLit}
      />
      {chip(SERVER_B.y, 'no session', palette.danger, secondLit)}

      {/* The sticky beat marks the edge rather than redrawing the diagram. */}
      <g opacity={phase === 'sticky' ? stickyLit : 0}>
        <circle cx={541} cy={250} r={13} fill={palette.bg} stroke={palette.warn} strokeWidth={2.4} />
        <circle cx={541} cy={250} r={5} fill={palette.warn} />
        <Label x={560} y={226} size={17} weight={650} color={palette.warn} anchor="start">
          {'sticky: always A'}
        </Label>
      </g>

      <ReadoutBand {...READOUT[phase]} />
    </Stage>
  );
}

/* ----------------------------------------------------------------- scene 2 */

const PANEL_W = 360;
const PANEL_GAP = 36;
const panelX = (i: number) => CONTENT.left + i * (PANEL_W + PANEL_GAP);

/** Three places the session can live, drawn as the same two-instance shape. */
function WhereItGoesScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const STORE = 5.6;
  const TOKEN = 11.6;
  const BOTH = 17.6;

  const phase: 'test' | 'store' | 'token' | 'both' =
    seconds >= BOTH ? 'both' : seconds >= TOKEN ? 'token' : seconds >= STORE ? 'store' : 'test';

  const lit = (which: 0 | 1 | 2): number => {
    if (phase === 'test') return which === 0 ? 1 : 0.62;
    if (phase === 'store') return which === 1 ? 1 : 0.5;
    if (phase === 'token') return which === 2 ? 1 : 0.5;
    return which === 0 ? 0.42 : 1;
  };

  const READOUT: Record<typeof phase, BandProps> = {
    test: {
      cost: 'fails the test',
      note: [
        'The test: does the response depend on which instance answered?',
        'A session in one process fails it, whatever else is true.',
      ],
      tone: palette.danger,
    },
    store: {
      cost: 'one shared copy',
      note: [
        'A session id in the cookie, the body in Redis with a time-to-live.',
        'Any instance can look it up, so any instance can answer.',
      ],
      tone: palette.cache,
    },
    token: {
      cost: 'no server copy',
      note: [
        'The claims are signed and handed to the client, which presents them.',
        'The instance verifies a signature instead of fetching a session.',
      ],
      tone: palette.client,
    },
    both: {
      cost: 'any instance, any request',
      note: [
        'Both arrangements pass the test and both are used in production.',
        'They differ in how they fail, which is the next scene.',
      ],
      tone: palette.ok,
    },
  };

  const miniServers = (cx: number, opacity: number, flagLeft = false) => (
    <g opacity={opacity}>
      <Server
        x={cx - 68}
        y={206}
        width={118}
        height={56}
        status={flagLeft ? 'warn' : undefined}
      />
      <Server x={cx + 68} y={206} width={118} height={56} />
      {/* Names sit outside the boxes: a label underneath would be crossed by
          the arrow that leaves from the same point. */}
      <Label x={cx - 140} y={206} size={17} weight={650} color={palette.text}>
        {'A'}
      </Label>
      <Label x={cx + 140} y={206} size={17} weight={650} color={palette.text}>
        {'B'}
      </Label>
    </g>
  );

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 22} size={FONT.heading} color={palette.textMuted}>
        {'Where the session can live'}
      </Label>

      {[0, 1, 2].map((i) => {
        const cx = panelX(i) + PANEL_W / 2;
        const tone = [palette.danger, palette.cache, palette.client][i] as string;
        const heading = ['In the instance', 'In a shared store', 'In a signed token'][i] as string;
        const note = [
          'Only A can serve this user',
          'Either instance looks it up',
          'The client carries the claims',
        ][i] as string;
        return (
          <g key={i} opacity={lit(i as 0 | 1 | 2)}>
            <rect
              x={panelX(i)}
              y={118}
              width={PANEL_W}
              height={322}
              rx={12}
              fill={withAlpha(tone, 0.06)}
              stroke={tone}
              strokeWidth={1.6}
            />
            <Label x={cx} y={150} size={23} weight={650} color={tone}>
              {heading}
            </Label>
            {miniServers(cx, 1, i === 0)}
            <Caption x={cx} y={426} lines={[note]} size={17} color={palette.text} />
          </g>
        );
      })}

      {/* Panel 1: the session chip hangs off A alone, and B has nothing. */}
      <g opacity={lit(0)}>
        <Arrow
          from={{ x: panelX(0) + PANEL_W / 2 - 68, y: 238 }}
          to={{ x: panelX(0) + PANEL_W / 2 - 68, y: 312 }}
          color={palette.cache}
          width={2}
        />
        <rect
          x={panelX(0) + PANEL_W / 2 - 134}
          y={314}
          width={132}
          height={48}
          rx={8}
          fill={withAlpha(palette.cache, 0.14)}
          stroke={palette.cache}
          strokeWidth={1.8}
        />
        <text
          x={panelX(0) + PANEL_W / 2 - 68}
          y={344}
          textAnchor="middle"
          fontSize={16}
          fontWeight={700}
          fill={palette.cache}
          style={{ fontFamily: MONO_STACK }}
        >
          {'session'}
        </text>
        <path
          d={`M ${panelX(0) + PANEL_W / 2 + 46} 324 l 44 28 M ${panelX(0) + PANEL_W / 2 + 90} 324 l -44 28`}
          stroke={palette.danger}
          strokeWidth={3}
          strokeLinecap="round"
        />
      </g>

      {/* Panel 2: both instances reach one store. */}
      <g opacity={lit(1)}>
        <Arrow
          from={{ x: panelX(1) + PANEL_W / 2 - 68, y: 238 }}
          to={{ x: panelX(1) + PANEL_W / 2 - 24, y: 306 }}
          color={palette.cache}
          width={2}
        />
        <Arrow
          from={{ x: panelX(1) + PANEL_W / 2 + 68, y: 238 }}
          to={{ x: panelX(1) + PANEL_W / 2 + 24, y: 306 }}
          color={palette.cache}
          width={2}
        />
        <Cache x={panelX(1) + PANEL_W / 2} y={340} width={168} height={58} label="session store" />
      </g>

      {/* Panel 3: the client holds the token and presents it to either one. */}
      <g opacity={lit(2)}>
        <Arrow
          from={{ x: panelX(2) + PANEL_W / 2 - 24, y: 306 }}
          to={{ x: panelX(2) + PANEL_W / 2 - 68, y: 240 }}
          color={palette.client}
          width={2}
        />
        <Arrow
          from={{ x: panelX(2) + PANEL_W / 2 + 24, y: 306 }}
          to={{ x: panelX(2) + PANEL_W / 2 + 68, y: 240 }}
          color={palette.client}
          width={2}
        />
        <Client x={panelX(2) + PANEL_W / 2} y={340} width={168} height={58} label="signed token" />
      </g>

      <ReadoutBand {...READOUT[phase]} />
    </Stage>
  );
}

/* ----------------------------------------------------------------- scene 3 */

/** Milliseconds added to every authenticated request, and seconds before a
 *  revocation is felt. The token row is the mirror image of the store row. */
const ROWS = [
  {
    name: 'Shared session store',
    perRequest: 0.8,
    perRequestLabel: '+0.8 ms every request',
    revokeSeconds: 0,
    revokeLabel: 'next request',
    kind: 'cache' as const,
  },
  {
    name: 'Signed token',
    perRequest: 0.05,
    perRequestLabel: 'verify in process',
    revokeSeconds: 900,
    revokeLabel: 'up to 15 minutes',
    kind: 'client' as const,
  },
];

const ROW_TOP = [161, 345];
const ROW_H = 150;
const BAR_X = [CONTENT.left + 234, CONTENT.left + 702];
const BAR_W = 342;

function TradeOffScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const REVOKE = 6.0;
  const TOKEN = 12.5;
  const RULE = 19.0;

  const phase: 'cost' | 'revoke' | 'token' | 'rule' =
    seconds >= RULE ? 'rule' : seconds >= TOKEN ? 'token' : seconds >= REVOKE ? 'revoke' : 'cost';

  const rowLit = (i: number): number => {
    if (phase === 'token') return i === 1 ? 1 : 0.5;
    if (phase === 'rule') return 0.85;
    return i === 0 ? 1 : 0.55;
  };
  const columnLit = (column: number): number => {
    if (phase === 'cost') return column === 0 ? 1 : 0.5;
    if (phase === 'revoke') return column === 1 ? 1 : 0.5;
    return 1;
  };

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 22} size={FONT.heading} color={palette.textMuted}>
        {'Revocation against a round trip'}
      </Label>

      {['Cost per request', 'Delay before a revocation bites'].map((heading, column) => (
        <Label
          key={heading}
          x={(BAR_X[column] as number) + BAR_W / 2}
          y={132}
          size={18}
          weight={650}
          color={palette.textMuted}
          opacity={columnLit(column)}
        >
          {heading}
        </Label>
      ))}

      {ROWS.map((row, i) => {
        const top = ROW_TOP[i] as number;
        const tone = row.kind === 'cache' ? palette.cache : palette.client;
        const costFraction = Math.min(1, row.perRequest / 1.0);
        const revokeFraction = Math.min(1, row.revokeSeconds / 900);
        return (
          <g key={row.name} opacity={rowLit(i)}>
            <rect
              x={CONTENT.left}
              y={top}
              width={CONTENT.right - CONTENT.left}
              height={ROW_H}
              rx={12}
              fill={withAlpha(tone, 0.06)}
              stroke={tone}
              strokeWidth={1.6}
            />
            <Label x={CONTENT.left + 24} y={top + 34} size={21} weight={650} color={tone} anchor="start">
              {row.name}
            </Label>
            <Caption
              x={CONTENT.left + 24}
              y={top + 66}
              lines={
                row.kind === 'cache'
                  ? ['a lookup, and a', 'dependency']
                  : ['a signature check,', 'nothing to fetch']
              }
              size={15}
              anchor="start"
              lineHeight={1.45}
            />

            {/* Both tracks are outlined from the first frame, so each bar
                fills a slot the viewer is already looking at. */}
            {[costFraction, revokeFraction].map((fraction, column) => (
              <g key={column} opacity={columnLit(column)}>
                <rect
                  x={BAR_X[column] as number}
                  y={top + 54}
                  width={BAR_W}
                  height={34}
                  rx={6}
                  fill="none"
                  stroke={palette.border}
                  strokeWidth={1.4}
                />
                <rect
                  x={BAR_X[column] as number}
                  y={top + 54}
                  width={Math.max(6, BAR_W * fraction)}
                  height={34}
                  rx={6}
                  fill={withAlpha(column === 1 && fraction > 0.5 ? palette.danger : tone, 0.75)}
                />
                <text
                  x={(BAR_X[column] as number) + 12}
                  y={top + 112}
                  fontSize={18}
                  fontWeight={700}
                  fill={column === 1 && fraction > 0.5 ? palette.danger : palette.text}
                  style={{ fontFamily: MONO_STACK }}
                >
                  {column === 0 ? row.perRequestLabel : row.revokeLabel}
                </text>
              </g>
            ))}
          </g>
        );
      })}

      <g opacity={phase === 'rule' ? beat(frame, RULE, 0.3, 16) : 0.3}>
        <rect
          x={CONTENT.left}
          y={512}
          width={CONTENT.right - CONTENT.left}
          height={70}
          rx={10}
          fill={palette.surface}
          stroke={palette.accent}
          strokeWidth={1.8}
        />
        <Caption
          x={CONTENT.centreX}
          y={554}
          lines={['Choose by how fast a revocation has to take effect, and pay for that']}
          size={23}
          color={palette.text}
        />
      </g>
    </Stage>
  );
}

/* ----------------------------------------------------------------- scene 4 */

const CARD_W = 264;
const CARD_GAP = 32;
const cardX = (i: number) => CONTENT.left + i * (CARD_W + CARD_GAP);

/** The four things that stay stateful after the sessions move out. */
function StillStatefulScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const seconds = frame / FPS;

  const POOLS = 5.5;
  const WORK = 11.5;

  const phase: 'all' | 'pools' | 'work' = seconds >= WORK ? 'work' : seconds >= POOLS ? 'pools' : 'all';
  const ring = (i: number): number => {
    if (phase === 'all') return 0;
    if (phase === 'pools') return i < 2 ? beat(frame, POOLS, 0, 14) : 0;
    return i >= 2 ? beat(frame, WORK, 0, 14) : 0;
  };
  const dim = (i: number): number => {
    if (phase === 'all') return 1;
    if (phase === 'pools') return i < 2 ? 1 : 0.5;
    return i >= 2 ? 1 : 0.5;
  };

  const CARDS = [
    { title: 'Connection pools', figure: '40 x 20 = 800', note: ['every instance opens', 'its own set'] },
    { title: 'In-process caches', figure: 'hit rate / N', note: ['each instance warms', 'its own copy'] },
    { title: 'In-flight work', figure: 'drain, then stop', note: ['the request being', 'served right now'] },
    { title: 'Work that was alone', figure: 'now runs N times', note: ['the nightly job in', 'the service'] },
  ];

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 22} size={FONT.heading} color={palette.textMuted}>
        {'What moving the sessions does not fix'}
      </Label>

      {CARDS.map((card, i) => {
        const cx = cardX(i) + CARD_W / 2;
        const tone = [palette.data, palette.cache, palette.danger, palette.queue][i] as string;
        return (
          <g key={card.title} opacity={dim(i)}>
            <rect
              x={cardX(i)}
              y={128}
              width={CARD_W}
              height={330}
              rx={12}
              fill={withAlpha(tone, 0.06)}
              stroke={tone}
              strokeWidth={1.6}
            />
            <rect
              x={cardX(i) - 7}
              y={121}
              width={CARD_W + 14}
              height={344}
              rx={16}
              fill="none"
              stroke={palette.accent}
              strokeWidth={2.2}
              opacity={ring(i)}
            />
            <Label x={cx} y={160} size={21} weight={650} color={tone}>
              {card.title}
            </Label>

            {/* Each card carries a small schematic so no quarter of the row is
                a title over empty space. */}
            <g opacity={0.92}>
              {/* Height 62 is the floor for Server: its vent lines are drawn
                  at -h/2 + 30, +41 and +52, so a shorter box leaks them out
                  underneath. */}
              {[0, 1, 2].map((s) => (
                <Server key={s} x={cx - 76 + s * 76} y={212} width={68} height={62} />
              ))}
              {i === 0 ? (
                <>
                  {[0, 1, 2].map((s) => (
                    <Arrow
                      key={s}
                      from={{ x: cx - 76 + s * 76, y: 244 }}
                      to={{ x: cx, y: 298 }}
                      color={palette.data}
                      width={1.5}
                      head={false}
                    />
                  ))}
                  <Database x={cx} y={334} width={92} height={66} />
                </>
              ) : null}
              {i === 1
                ? [0, 1, 2].map((s) => (
                    <g key={s}>
                      <Arrow
                        from={{ x: cx - 76 + s * 76, y: 244 }}
                        to={{ x: cx - 76 + s * 76, y: 298 }}
                        color={palette.cache}
                        width={1.5}
                        head={false}
                      />
                      <rect
                        x={cx - 76 + s * 76 - 22}
                        y={300}
                        width={44}
                        height={30 - s * 8}
                        rx={4}
                        fill={withAlpha(palette.cache, 0.5)}
                        stroke={palette.cache}
                        strokeWidth={1.3}
                      />
                    </g>
                  ))
                : null}
              {i === 2 ? (
                <>
                  <Arrow
                    from={{ x: cx - 104, y: 316 }}
                    to={{ x: cx + 104, y: 316 }}
                    progress={0.52}
                    color={palette.danger}
                    width={2.4}
                  />
                  <path
                    d={`M ${cx + 2} 302 l 24 28 M ${cx + 26} 302 l -24 28`}
                    stroke={palette.danger}
                    strokeWidth={3}
                    strokeLinecap="round"
                  />
                  <Caption x={cx} y={356} lines={['instance gone mid-request']} size={14} />
                </>
              ) : null}
              {i === 3
                ? [0, 1, 2].map((s) => (
                    <g key={s}>
                      <circle
                        cx={cx - 76 + s * 76}
                        cy={320}
                        r={17}
                        fill="none"
                        stroke={palette.queue}
                        strokeWidth={2}
                      />
                      <path
                        d={`M ${cx - 76 + s * 76} 310 L ${cx - 76 + s * 76} 320 L ${cx - 68 + s * 76} 326`}
                        fill="none"
                        stroke={palette.queue}
                        strokeWidth={2}
                        strokeLinecap="round"
                      />
                    </g>
                  ))
                : null}
            </g>

            {/* 17 characters is the ceiling for this figure at 19px mono. */}
            <text
              x={cx}
              y={398}
              textAnchor="middle"
              fontSize={19}
              fontWeight={700}
              fill={tone}
              style={{ fontFamily: MONO_STACK }}
            >
              {card.figure}
            </text>
            <Caption x={cx} y={424} lines={card.note} size={15} />
          </g>
        );
      })}

      <ReadoutBand
        cost={
          phase === 'work' ? 'and jobs run N times' : phase === 'pools' ? 'the pool is the limit' : 'four of them, usually'
        }
        note={
          phase === 'work'
            ? [
                'Draining waits for the request in flight; a lock or a scheduler',
                'makes "one of it" a decision rather than an accident.',
              ]
            : phase === 'pools'
              ? [
                  'Twenty connections times forty instances is eight hundred,',
                  'against a database limit well below that.',
                ]
              : [
                  'Statelessness is a property, not a task. Moving the sessions',
                  'is the first of the four, not all of them.',
                ]
        }
        tone={phase === 'all' ? palette.textMuted : palette.warn}
        top={476}
      />
    </Stage>
  );
}

/* ----------------------------------------------------------------- scene 5 */

const EVENTS = ['A rolling deploy', 'An autoscaler', 'A failed health check', 'A zone failure'];
const EVENT_W = 252;
const EVENT_GAP = 48;

function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const QUESTION = 5.5;
  const question = beat(frame, QUESTION, 0, 18);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 22} size={FONT.heading} color={palette.textMuted}>
        {'Four events, one effect'}
      </Label>

      {EVENTS.map((event, i) => {
        const x = CONTENT.left + i * (EVENT_W + EVENT_GAP);
        return (
          <g key={event}>
            <rect
              x={x}
              y={124}
              width={EVENT_W}
              height={76}
              rx={10}
              fill={withAlpha(palette.route, 0.08)}
              stroke={palette.route}
              strokeWidth={1.6}
            />
            <Label x={x + EVENT_W / 2} y={162} size={19} weight={600} color={palette.text}>
              {event}
            </Label>
            <Arrow
              from={{ x: x + EVENT_W / 2, y: 202 }}
              to={{ x: CONTENT.centreX, y: 262 }}
              color={palette.route}
              width={1.6}
              opacity={0.8}
            />
          </g>
        );
      })}

      <rect
        x={CONTENT.centreX - 240}
        y={266}
        width={480}
        height={66}
        rx={10}
        fill={palette.surface}
        stroke={palette.ok}
        strokeWidth={2}
      />
      <Label x={CONTENT.centreX} y={300} size={25} weight={650} color={palette.ok}>
        {'an instance goes away'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={360}
        lines={['A stateless service treats all four as the same non-event']}
        size={19}
        color={palette.text}
      />

      <g opacity={0.35 + 0.65 * question}>
        <Label x={CONTENT.centreX} y={424} size={FONT.heading} color={palette.accent}>
          {'The question to ask'}
        </Label>
        <Caption
          x={CONTENT.centreX}
          y={476}
          lines={['What would be lost if this instance', 'disappeared between two requests?']}
          size={34}
          color={palette.text}
          lineHeight={1.4}
        />
        <rect x={CONTENT.centreX - 38} y={566} width={76} height={3} rx={2} fill={palette.accent} />
      </g>
    </Stage>
  );
}

export default function StatelessServices() {
  return (
    <LessonVideo title={title} eyebrow="Scaling Compute" cues={cues}>
      <Scene from={2.4} durationInSeconds={20} name="session-in-memory">
        <SessionInMemoryScene />
      </Scene>

      <Scene from={22.4} durationInSeconds={22.6} name="where-it-goes">
        <WhereItGoesScene />
      </Scene>

      <Scene from={45} durationInSeconds={24.5} name="trade-off">
        <TradeOffScene />
      </Scene>

      <Scene from={69.5} durationInSeconds={17} name="still-stateful">
        <StillStatefulScene />
      </Scene>

      <Scene from={86.5} durationInSeconds={12.2} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
