import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  Client,
  Database,
  FONT,
  Label,
  MONO_STACK,
  Queue,
  Server,
  Stage,
  heldEmphasis,
  usePalette,
  withAlpha,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CONTENT, FPS, WIDTH } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'Design a Chat System';
export const durationInFrames = narrationDuration(cues);
export { cues };

const chatBeat = (frame: number, atSeconds: number, rest = 0.45, duration = 16) =>
  heldEmphasis(frame, atSeconds * FPS, rest, duration);

/** Greedy wrap, because SVG text does not wrap or clip. */
function chatWrap(text: string, maxChars: number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(' ')) {
    if (line.length === 0) line = word;
    else if (line.length + 1 + word.length <= maxChars) line = `${line} ${word}`;
    else {
      lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/* ------------------------------------------------------------------ scene 1 */

/** Scene 1 — the two tiers, each sized by a different quantity. */
function ChatSizingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  // Scene starts at 2.4s absolute.
  const sockets = chatBeat(frame, 5.6, 0.5);
  const notMessages = chatBeat(frame, 11.6, 0.4);
  const split = chatBeat(frame, 18.1, 0.4);

  const colW = 556;
  const gap = 32;
  const x0 = (WIDTH - (2 * colW + gap)) / 2;

  const tier = (
    i: number,
    heading: string,
    figure: string,
    sizedBy: string,
    note: string,
    tone: string,
    emphasis: number,
  ) => {
    const x = x0 + i * (colW + gap);
    return (
      <g opacity={emphasis}>
        <rect
          x={x}
          y={120}
          width={colW}
          height={252}
          rx={12}
          fill={palette.surface}
          stroke={tone}
          strokeWidth={1.6}
        />
        <Label x={x + colW / 2} y={158} size={23} weight={700} color={tone}>
          {heading}
        </Label>
        <text
          x={x + colW / 2}
          y={234}
          textAnchor="middle"
          fontSize={50}
          fontWeight={700}
          fill={tone}
          style={{ fontFamily: MONO_STACK }}
        >
          {figure}
        </text>
        <Label x={x + colW / 2} y={274} size={19} color={palette.text}>
          {sizedBy}
        </Label>
        <Caption
          x={x + colW / 2}
          y={314}
          lines={chatWrap(note, 50)}
          size={17}
          color={palette.textMuted}
          lineHeight={1.5}
        />
      </g>
    );
  };

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top - 10} size={FONT.heading} color={palette.textMuted}>
        {'Two tiers, sized by different things'}
      </Label>

      {tier(
        0,
        'Connection tier',
        '~100',
        'servers, at 100,000 sockets each',
        '10 million concurrent sockets. No durable state, so it can be drained and restarted.',
        palette.client,
        sockets,
      )}
      {tier(
        1,
        'Message tier',
        '70 k/s',
        'messages a second at peak',
        '2 billion a day, 220 TB a year, partitioned by conversation.',
        palette.data,
        notMessages,
      )}

      <g opacity={split}>
        <rect
          x={x0}
          y={404}
          width={2 * colW + gap}
          height={140}
          rx={12}
          fill={palette.surfaceAlt}
          stroke={palette.warn}
          strokeWidth={1.6}
        />
        <Label x={CONTENT.centreX} y={444} size={26} weight={700} color={palette.warn}>
          {'The message rate alone would fit on ten machines'}
        </Label>
        <Caption
          x={CONTENT.centreX}
          y={486}
          lines={[
            'You are sizing the fleet against open sockets, which is the quantity nobody',
            'estimates first - and the reason the two tiers are separated at all.',
          ]}
          size={19}
          color={palette.textMuted}
          lineHeight={1.5}
        />
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2 */

const SEQ_CELLS = [4208, 4209, 4210, 4211, 4212];

/**
 * Scene 2 — the delivery path, drawn once and talked through.
 *
 * The registry detour, the offline branch and the sequence number are beats on
 * one diagram rather than three scenes: the viewer is following one message,
 * and a scene boundary would rebuild the path under them.
 */
function DeliveryScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  // Scene starts at 27s absolute.
  const registry = chatBeat(frame, 6.5, 0.45);
  const offline = chatBeat(frame, 13, 0.42);
  const sequence = chatBeat(frame, 19.5, 0.42);
  const reconnect = chatBeat(frame, 26, 0.3);

  const rowY = 214;
  const senderX = 150;
  const serviceX = 440;
  const connX = 790;
  const recipientX = 1082;
  const registryX = 615;
  const registryY = 104;

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top - 22} size={FONT.heading} color={palette.textMuted}>
        {'Finding the recipient is the whole problem'}
      </Label>

      <Client x={senderX} y={rowY} width={104} height={76} label="Bea" sublabel="sender" />
      <Arrow
        from={{ x: senderX + 56, y: rowY }}
        to={{ x: serviceX - 72, y: rowY }}
        color={palette.client}
        width={2}
      />
      <Server x={serviceX} y={rowY} width={140} height={82} label="message service" />
      <Server x={connX} y={rowY} width={140} height={82} label="connection server 37" color={palette.route} />
      <Arrow
        from={{ x: connX + 72, y: rowY }}
        to={{ x: recipientX - 54, y: rowY }}
        color={palette.route}
        width={2}
      />
      <Client x={recipientX} y={rowY} width={104} height={76} label="Ana" sublabel="recipient" />

      {/* The lookup is drawn as a detour, so the registry is on the path the
          eye follows rather than an annotation beside it. */}
      <g opacity={registry}>
        <Database
          x={registryX}
          y={registryY}
          width={132}
          height={78}
          label="session registry"
          color={palette.data}
        />
        <Arrow
          from={{ x: serviceX + 40, y: rowY - 44 }}
          to={{ x: registryX - 72, y: registryY + 18 }}
          color={palette.data}
          width={1.8}
        />
        <Arrow
          from={{ x: registryX + 72, y: registryY + 18 }}
          to={{ x: connX - 44, y: rowY - 44 }}
          color={palette.data}
          width={1.8}
        />
        <Label x={420} y={132} size={17} color={palette.data}>
          {'who holds Ana?'}
        </Label>
        <Label x={812} y={132} size={17} color={palette.data}>
          {'connection server 37'}
        </Label>
      </g>

      {/* Offline branch. */}
      <g opacity={offline}>
        <rect
          x={CONTENT.left}
          y={332}
          width={552}
          height={214}
          rx={12}
          fill={palette.surface}
          stroke={palette.border}
          strokeWidth={1.5}
        />
        <Label x={CONTENT.left + 26} y={366} size={21} weight={700} anchor="start" color={palette.warn}>
          {'Registry says nobody is connected'}
        </Label>
        <Database x={CONTENT.left + 140} y={436} width={104} height={74} label="message store" />
        <Arrow
          from={{ x: CONTENT.left + 194, y: 436 }}
          to={{ x: CONTENT.left + 312, y: 436 }}
          color={palette.queue}
          width={1.8}
        />
        <Queue
          x={CONTENT.left + 406}
          y={436}
          width={166}
          height={62}
          filled={2}
          label="push notification"
        />
        <Caption
          x={CONTENT.left + 276}
          y={526}
          lines={['Stored, then delivered when Ana returns']}
          size={17}
          color={palette.textMuted}
        />
      </g>

      {/* The sequence number, and the one question reconnection asks. */}
      <g opacity={sequence}>
        <rect
          x={656}
          y={332}
          width={CONTENT.right - 656}
          height={214}
          rx={12}
          fill={palette.surface}
          stroke={palette.accent}
          strokeWidth={1.5}
        />
        <Label x={682} y={366} size={21} weight={700} anchor="start" color={palette.accent}>
          {'One sequence number per conversation'}
        </Label>
        {SEQ_CELLS.map((n, i) => {
          const held = n <= 4210;
          const tone = held ? palette.ok : palette.border;
          return (
            <g key={n}>
              <rect
                x={690 + i * 102}
                y={398}
                width={88}
                height={52}
                rx={7}
                fill={held ? withAlpha(tone, 0.18) : 'none'}
                stroke={tone}
                strokeWidth={1.5}
              />
              <text
                x={734 + i * 102}
                y={431}
                textAnchor="middle"
                fontSize={20}
                fontWeight={600}
                fill={tone}
                style={{ fontFamily: MONO_STACK }}
              >
                {n}
              </text>
            </g>
          );
        })}
        <g opacity={reconnect}>
          <Caption
            x={682}
            y={492}
            lines={['On reconnect the client asks one question:', 'send everything above 4,210.']}
            size={18}
            color={palette.text}
            lineHeight={1.5}
            anchor="start"
          />
        </g>
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3 */

/** Scene 3 — the two fan-out regimes, side by side and both on screen. */
function FanoutScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  // Scene starts at 60s absolute.
  const small = chatBeat(frame, 0.5, 0.5, 14);
  const large = chatBeat(frame, 6.5, 0.45);
  const pull = chatBeat(frame, 13.5, 0.35);

  const colW = 556;
  const gap = 32;
  const x0 = (WIDTH - (2 * colW + gap)) / 2;

  const members = (x: number, y: number, count: number, tone: string, opacity: number) => (
    <g opacity={opacity}>
      {Array.from({ length: count }, (_, i) => (
        <circle
          key={i}
          cx={x + (i % 8) * 36}
          cy={y + Math.floor(i / 8) * 36}
          r={11}
          fill={withAlpha(tone, 0.3)}
          stroke={tone}
          strokeWidth={1.4}
        />
      ))}
    </g>
  );

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top - 16} size={FONT.heading} color={palette.textMuted}>
        {'Two fan-out regimes, and a threshold between them'}
      </Label>

      <g opacity={small}>
        <rect
          x={x0}
          y={104}
          width={colW}
          height={430}
          rx={12}
          fill={palette.surface}
          stroke={palette.ok}
          strokeWidth={1.6}
        />
        <Label x={x0 + colW / 2} y={142} size={23} weight={700} color={palette.ok}>
          {'Small group: deliver eagerly'}
        </Label>
        <Server x={x0 + colW / 2} y={200} width={150} height={66} label="message service" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <Arrow
            key={i}
            from={{ x: x0 + colW / 2, y: 264 }}
            to={{ x: x0 + 92 + i * 74, y: 324 }}
            color={palette.ok}
            width={1.5}
            opacity={0.8}
            head={false}
          />
        ))}
        {members(x0 + 92, 342, 16, palette.client, 1)}
        <Caption
          x={x0 + colW / 2}
          y={448}
          lines={chatWrap(
            'One send becomes a few hundred frames. Delivery is cheap, so this is the right default.',
            48,
          )}
          size={18}
          color={palette.textMuted}
          lineHeight={1.5}
        />
      </g>

      <g opacity={large}>
        <rect
          x={x0 + colW + gap}
          y={104}
          width={colW}
          height={430}
          rx={12}
          fill={palette.surface}
          stroke={palette.warn}
          strokeWidth={1.6}
        />
        <Label x={x0 + colW + gap + colW / 2} y={142} size={23} weight={700} color={palette.warn}>
          {'Large channel: write once'}
        </Label>
        <Server
          x={x0 + colW + gap + colW / 2}
          y={200}
          width={150}
          height={66}
          label="message service"
        />
        <Arrow
          from={{ x: x0 + colW + gap + colW / 2, y: 264 }}
          to={{ x: x0 + colW + gap + colW / 2, y: 322 }}
          color={palette.warn}
          width={2}
        />
        <Label
          x={x0 + colW + gap + colW / 2 + 18}
          y={294}
          size={17}
          anchor="start"
          color={palette.warn}
        >
          {'conversation advanced'}
        </Label>
        {members(x0 + colW + gap + 92, 342, 16, palette.client, 1)}
        <g opacity={pull}>
          <Caption
            x={x0 + colW + gap + colW / 2}
            y={448}
            lines={chatWrap(
              'Clients read the range they are missing - which is the reconnect protocol, reused.',
              48,
            )}
            size={18}
            color={palette.textMuted}
            lineHeight={1.5}
          />
        </g>
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4 */

const PRESENCE_FIXES: readonly string[] = [
  'Derive it from the connection heartbeat',
  'Debounce: no offline until 30 seconds of silence',
  'Publish only for conversations that are open',
];

/** Scene 4 — receipts are cheap; presence is not. */
function PresenceScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  // Scene starts at 80s absolute.
  const presence = chatBeat(frame, 6.5, 0.45);

  const leftW = 500;
  const rightX = CONTENT.left + leftW + 40;
  const rightW = CONTENT.right - rightX;

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top - 14} size={FONT.heading} color={palette.textMuted}>
        {'One of these is cheap and one is not'}
      </Label>

      <g>
        <rect
          x={CONTENT.left}
          y={110}
          width={leftW}
          height={420}
          rx={12}
          fill={palette.surface}
          stroke={palette.ok}
          strokeWidth={1.6}
        />
        <Label x={CONTENT.left + leftW / 2} y={150} size={23} weight={700} color={palette.ok}>
          {'Receipts: one cursor'}
        </Label>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const read = i < 4;
          const tone = read ? palette.ok : palette.border;
          return (
            <rect
              key={i}
              x={CONTENT.left + 44 + i * 70}
              y={200}
              width={56}
              height={46}
              rx={6}
              fill={read ? withAlpha(tone, 0.2) : 'none'}
              stroke={tone}
              strokeWidth={1.5}
            />
          );
        })}
        <line
          x1={CONTENT.left + 44 + 4 * 70 - 7}
          y1={186}
          x2={CONTENT.left + 44 + 4 * 70 - 7}
          y2={262}
          stroke={palette.accent}
          strokeWidth={2.4}
        />
        <Label x={CONTENT.left + leftW / 2} y={296} size={19} color={palette.accent} mono>
          {'read up to 4,210'}
        </Label>
        <Caption
          x={CONTENT.left + leftW / 2}
          y={348}
          lines={chatWrap(
            'One small write when Ana reads, instead of one write per message read - and it survives arriving out of order.',
            42,
          )}
          size={18}
          color={palette.textMuted}
          lineHeight={1.5}
        />
      </g>

      <g opacity={presence}>
        <rect
          x={rightX}
          y={110}
          width={rightW}
          height={420}
          rx={12}
          fill={palette.surface}
          stroke={palette.danger}
          strokeWidth={1.6}
        />
        <Label x={rightX + rightW / 2} y={150} size={23} weight={700} color={palette.danger}>
          {'Presence: a thousand contacts, one flaky train'}
        </Label>
        {/* Mono advances 0.6em, so at 44px only ~20 characters fit the 532px
            band between this card's padding - 'per flap' went off the right of
            the frame entirely. The unit sits on the line below, as in tier(). */}
        <text
          x={rightX + rightW / 2}
          y={214}
          textAnchor="middle"
          fontSize={44}
          fontWeight={700}
          fill={palette.danger}
          style={{ fontFamily: MONO_STACK }}
        >
          {'1,000 notifications'}
        </text>
        <Label x={rightX + rightW / 2} y={250} size={19} color={palette.text}>
          {'every time the connection flaps'}
        </Label>
        <line
          x1={rightX + 40}
          y1={264}
          x2={rightX + rightW - 40}
          y2={264}
          stroke={palette.border}
          strokeWidth={1.4}
        />
        {PRESENCE_FIXES.map((fix, i) => (
          <g key={fix}>
            <rect x={rightX + 44} y={306 + i * 56} width={10} height={10} rx={2} fill={palette.ok} />
            <Label
              x={rightX + 70}
              y={311 + i * 56}
              size={19}
              anchor="start"
              color={palette.text}
              weight={500}
            >
              {fix}
            </Label>
          </g>
        ))}
      </g>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5 */

function ChatClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  return (
    <Stage width={WIDTH} height={720} background={false}>
      <Label x={CONTENT.centreX} y={240} size={FONT.heading} color={palette.accent}>
        {'The question to ask'}
      </Label>
      <Caption
        x={CONTENT.centreX}
        y={304}
        lines={['Where is the recipient, who knows that,', 'and what happens to the message', 'while nobody does?']}
        size={34}
        color={palette.text}
        lineHeight={1.45}
      />
      <rect
        x={CONTENT.centreX - 38}
        y={462}
        width={76}
        height={3}
        rx={2}
        fill={palette.accent}
        opacity={chatBeat(frame, 0.5, 0.3, 14)}
      />
    </Stage>
  );
}

export default function DesignChat() {
  return (
    <LessonVideo title={title} eyebrow="Capstone Designs" cues={cues}>
      <Scene from={2.4} durationInSeconds={24.6} name="sizing">
        <ChatSizingScene />
      </Scene>

      <Scene from={27} durationInSeconds={33} name="delivery">
        <DeliveryScene />
      </Scene>

      <Scene from={60} durationInSeconds={20} name="fanout">
        <FanoutScene />
      </Scene>

      <Scene from={80} durationInSeconds={14} name="presence">
        <PresenceScene />
      </Scene>

      <Scene from={94} durationInSeconds={7.7} name="closing">
        <ChatClosingScene />
      </Scene>
    </LessonVideo>
  );
}
