import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  Database,
  FONT,
  Label,
  MONO_STACK,
  Packet,
  Region,
  Server,
  Stage,
  countUp,
  fadeIn,
  heldEmphasis,
  interpolate,
  pulse,
  riseIn,
  stagger,
  usePalette,
  withAlpha,
} from '@course/diagram-kit';
import { LessonVideo } from '../../lib/LessonVideo';
import { Scene } from '../../lib/Scene';
import { CAPTION_BAND_HEIGHT, CONTENT, FPS, HEIGHT, WIDTH } from '../../lib/constants';
import { narrationDuration } from '../../lib/narration';
import { cues } from './narration';

export const title = 'What "the Cloud" Actually Means';
export const durationInFrames = narrationDuration(cues);
export { cues };

const sec = (seconds: number) => Math.round(seconds * FPS);

/** Scene 1 — three replicas, one zone, one power failure. */
function OneZoneScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const failed = frame >= sec(4.6);
  const verdict = fadeIn(frame, sec(8.6), 16);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <g>
        <Label x={WIDTH / 2} y={64} size={FONT.heading} color={palette.textMuted}>
          {'Three replicas, responsibly'}
        </Label>
      </g>

      <Region x={170} y={150} width={940} height={382} label="region" color={palette.border} />
      <Region
        x={220}
        y={212}
        width={560}
        height={272}
        label={failed ? 'zone a - power lost' : 'zone a'}
        color={failed ? palette.danger : palette.route}
        solid
        opacity={fadeIn(frame, 8, 14)}
      />
      <Region
        x={824}
        y={212}
        width={242}
        height={272}
        label="zone b - unused"
        color={palette.border}
        opacity={fadeIn(frame, 14, 14) * 0.6}
      />

      {[0, 1, 2].map((i) => (
        <Database
          key={i}
          x={330 + i * 170}
          y={330}
          width={104}
          height={86}
          label={`replica ${i + 1}`}
          opacity={fadeIn(frame, 16 + stagger(i, 6), 12)}
          dimmed={failed}
          {...(failed ? { status: 'danger' as const } : {})}
        />
      ))}

      {failed ? (
        <g opacity={fadeIn(frame, sec(4.6), 10)}>
          <rect
            x={370}
            y={408}
            width={260}
            height={48}
            rx={10}
            fill={palette.surface}
            stroke={palette.danger}
            strokeWidth={2.5}
            opacity={0.7 + 0.3 * pulse(frame, 36)}
          />
          <Label x={500} y={432} size={22} color={palette.danger} weight={700}>
            {'all three, together'}
          </Label>
        </g>
      ) : null}

      <g opacity={verdict}>
        <Caption
          x={WIDTH / 2}
          y={HEIGHT - CAPTION_BAND_HEIGHT - 26}
          lines={['All three copies shared one failure domain.']}
          size={22}
          color={palette.danger}
        />
      </g>
    </Stage>
  );
}

/** Scene 2 — the definition, one clause per panel. */
const PANEL_HEIGHT = 424;
const PANEL_TOP = CONTENT.centreY - PANEL_HEIGHT / 2 + 22;

function DefinitionScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  // All three panels are up from the first frame; the cue moves the emphasis.
  // "Not a place. A rental agreement." is a three-part definition, and risen in
  // one at a time it was a heading over one panel for the first six seconds.
  const panel = (x: number, at: number, title: string, sub: string) => ({
    opacity: heldEmphasis(frame, sec(at), 0.4, 18),
    x,
    title,
    sub,
  });
  const panels = [
    panel(250, 0.6, "somebody else's computers", 'the machines did not go away'),
    panel(640, 6.0, 'rented by the hour', 'capacity is an expense, not a purchase'),
    panel(1030, 11.0, 'with an API in front', 'capacity became a function call'),
  ];

  const spend = countUp(frame, sec(6.6), 150, 41.87);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <g>
        <Label x={WIDTH / 2} y={58} size={FONT.heading} color={palette.textMuted}>
          {'Not a place. A rental agreement.'}
        </Label>
      </g>

      {panels.map((p, i) => (
        <g key={p.title} opacity={p.opacity}>
          <rect
            x={p.x - 185}
            y={PANEL_TOP}
            width={370}
            height={PANEL_HEIGHT}
            rx={14}
            fill={palette.surface}
            stroke={palette.border}
            strokeWidth={1.5}
          />
          <Label
            x={p.x}
            y={PANEL_TOP + PANEL_HEIGHT - 64}
            size={21}
            weight={700}
            color={palette.text}
          >
            {p.title}
          </Label>
          <Label x={p.x} y={PANEL_TOP + PANEL_HEIGHT - 30} size={17} color={palette.textMuted}>
            {p.sub}
          </Label>
          <text
            x={p.x - 160}
            y={PANEL_TOP + 34}
            fontSize={FONT.sublabel}
            fontWeight={700}
            fill={palette.accent}
          >
            {`0${i + 1}`}
          </text>
        </g>
      ))}

      {/* 01 - a rack of machines you do not own. */}
      <g opacity={panels[0]?.opacity ?? 0}>
        {[0, 1, 2, 3].map((i) => (
          <Server
            key={i}
            x={190 + (i % 2) * 120}
            y={PANEL_TOP + 132 + Math.floor(i / 2) * 100}
            width={104}
            height={56}
            opacity={fadeIn(frame, sec(1.0) + stagger(i, 5), 10)}
          />
        ))}
      </g>

      {/* 02 - the meter. */}
      <g opacity={panels[1]?.opacity ?? 0}>
        <rect
          x={490}
          y={PANEL_TOP + 134}
          width={300}
          height={34}
          rx={8}
          fill={palette.bg}
          stroke={palette.border}
          strokeWidth={1.5}
        />
        <rect
          x={493}
          y={PANEL_TOP + 137}
          width={Math.max(4, 294 * interpolate(frame, [sec(6.6), sec(10.6)], [0, 1]))}
          height={28}
          rx={6}
          fill={palette.warn}
        />
        <text
          x={640}
          y={PANEL_TOP + 254}
          textAnchor="middle"
          fontSize={44}
          fontWeight={700}
          fill={palette.warn}
          style={{ fontFamily: MONO_STACK }}
        >
          {`$${spend.toFixed(2)}`}
        </text>
        <Label x={640} y={PANEL_TOP + 290} size={16} color={palette.textMuted}>
          {'the meter runs whether or not you use it'}
        </Label>
      </g>

      {/* 03 - infrastructure as code. */}
      <g opacity={panels[2]?.opacity ?? 0}>
        <rect
          x={870}
          y={PANEL_TOP + 112}
          width={320}
          height={172}
          rx={10}
          fill={palette.bg}
          stroke={palette.accent}
          strokeWidth={1.6}
        />
        {['create(server)', 'create(database)', 'destroy(everything)'].map((line, i) => (
          <text
            key={line}
            x={894}
            y={PANEL_TOP + 154 + i * 46}
            fontSize={20}
            fill={i === 2 ? palette.danger : palette.accent}
            style={{ fontFamily: MONO_STACK }}
            opacity={fadeIn(frame, sec(11.4) + stagger(i, 12), 10)}
          >
            {line}
          </text>
        ))}
      </g>
    </Stage>
  );
}

/** Scene 3 — the four things on the bill. */
const CARD_HEIGHT = 368;
const CARD_TOP = CONTENT.centreY - CARD_HEIGHT / 2 + 14;
const GLYPH_Y = CARD_TOP + 132;

function BuyingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const cards = [
    { x: 196, title: 'Compute', price: 'per second it exists', at: 0.4 },
    { x: 492, title: 'Storage', price: 'per GB-month + per request', at: 4.0 },
    { x: 788, title: 'Network', price: 'in is cheap, out is not', at: 8.4 },
    { x: 1084, title: 'Managed', price: 'someone else runs it', at: 10.0 },
  ];

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <g>
        <Label x={WIDTH / 2} y={64} size={FONT.heading} color={palette.textMuted}>
          {'What you are actually buying'}
        </Label>
      </g>

      {cards.map((card) => {
        // The set is on screen from the first frame; the cue moves the
        // emphasis along it. See CLAUDE.md, "Composing a scene".
        const opacity = heldEmphasis(frame, sec(card.at), 0.4, 18);
        return (
          <g key={card.title} opacity={opacity}>
            <rect
              x={card.x - 135}
              y={CARD_TOP}
              width={270}
              height={CARD_HEIGHT}
              rx={14}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.5}
            />
            <Label
              x={card.x}
              y={CARD_TOP + CARD_HEIGHT - 78}
              size={FONT.sublabel}
              color={palette.accent}
            >
              {card.title}
            </Label>
            <Label x={card.x} y={CARD_TOP + CARD_HEIGHT - 42} size={16} color={palette.textMuted}>
              {card.price}
            </Label>
          </g>
        );
      })}

      <Server x={196} y={GLYPH_Y} width={150} height={92} opacity={fadeIn(frame, sec(0.8), 12)} />
      <Database
        x={492}
        y={GLYPH_Y}
        width={130}
        height={106}
        opacity={fadeIn(frame, sec(4.4), 12)}
      />

      <g opacity={fadeIn(frame, sec(8.8), 12)}>
        <Packet at={{ x: 700, y: GLYPH_Y }} size={16} color={palette.client} />
        <Packet at={{ x: 876, y: GLYPH_Y }} size={16} color={palette.edge} />
        <Arrow
          from={{ x: 714, y: GLYPH_Y - 14 }}
          to={{ x: 862, y: GLYPH_Y - 14 }}
          progress={interpolate(frame, [sec(9.0), sec(9.6)], [0, 1])}
          color={palette.ok}
          width={2}
        />
        <Arrow
          from={{ x: 862, y: GLYPH_Y + 20 }}
          to={{ x: 714, y: GLYPH_Y + 20 }}
          progress={interpolate(frame, [sec(9.4), sec(10.0)], [0, 1])}
          color={palette.danger}
          width={2}
        />
      </g>

      <g opacity={fadeIn(frame, sec(10.4), 12)}>
        <Database x={1084} y={GLYPH_Y - 8} width={124} height={100} highlight={1} />
        <Label x={1084} y={GLYPH_Y + 80} size={14} color={palette.ok} weight={600}>
          {'backups, failover, patching'}
        </Label>
      </g>
    </Stage>
  );
}

/** Scene 4 — the service models, read bottom-up as who patches what. */
const LAYERS = ['hardware', 'virtualisation', 'operating system', 'runtime', 'your code', 'data'];
const MODELS = [
  { x: 300, name: 'IaaS', providerOwns: 2, at: 5.5 },
  { x: 640, name: 'PaaS', providerOwns: 4, at: 11.0 },
  { x: 980, name: 'SaaS', providerOwns: 5, at: 14.0 },
];

function ModelsScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <g>
        <Label x={WIDTH / 2} y={56} size={30} weight={700} color={palette.text}>
          {'Whose pager goes off at two in the morning?'}
        </Label>
      </g>

      {MODELS.map((model) => (
        /*
          The three stacks are up from the first frame. Revealed on their own
          cues this scene ran a heading across the top and a legend along the
          bottom with the entire middle of the frame empty — the legend named
          colours for stacks that were not there yet.
        */
        <g key={model.name} opacity={heldEmphasis(frame, sec(model.at), 0.4, 16)}>
          <Label x={model.x} y={124} size={26} weight={700} color={palette.text}>
            {model.name}
          </Label>
          {LAYERS.map((layer, i) => {
            const providerOwned = i < model.providerOwns;
            const tone = providerOwned ? palette.ok : palette.client;
            return (
              <g key={layer}>
                <rect
                  x={model.x - 140}
                  y={462 - i * 52}
                  width={280}
                  height={48}
                  rx={7}
                  fill={withAlpha(tone, providerOwned ? 0.26 : 0.12)}
                  stroke={tone}
                  strokeWidth={1.6}
                />
                <Label x={model.x} y={486 - i * 52} size={16} color={palette.text}>
                  {layer}
                </Label>
              </g>
            );
          })}
        </g>
      ))}

      <g opacity={heldEmphasis(frame, sec(2.0), 0.45, 14)}>
        <rect
          x={452}
          y={548}
          width={22}
          height={22}
          rx={5}
          fill={withAlpha(palette.ok, 0.26)}
          stroke={palette.ok}
          strokeWidth={1.6}
        />
        <Label x={486} y={560} size={18} anchor="start" color={palette.textMuted}>
          {'they patch it'}
        </Label>
        <rect
          x={664}
          y={548}
          width={22}
          height={22}
          rx={5}
          fill={withAlpha(palette.client, 0.12)}
          stroke={palette.client}
          strokeWidth={1.6}
        />
        <Label x={698} y={560} size={18} anchor="start" color={palette.textMuted}>
          {'you patch it'}
        </Label>
      </g>
    </Stage>
  );
}

/** Scene 5 — the same picture, done correctly, and then across regions. */
function ZonesScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const zoneDown = frame >= sec(6.0);
  const secondRegion = heldEmphasis(frame, sec(12.0), 0.35, 16);
  const zoneX = [110, 300, 490];

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <g>
        <Label x={WIDTH / 2} y={56} size={FONT.heading} color={palette.textMuted}>
          {'One replica per zone'}
        </Label>
      </g>

      <Region
        x={90}
        y={130}
        width={600}
        height={400}
        label="region: one place"
        color={palette.border}
      />

      {zoneX.map((x, i) => {
        const down = zoneDown && i === 0;
        return (
          <g key={x}>
            <Region
              x={x}
              y={194}
              width={180}
              height={210}
              label={down ? `zone ${i + 1} - down` : `zone ${i + 1}`}
              color={down ? palette.danger : palette.route}
              solid
            />
            <Database
              x={x + 90}
              y={300}
              width={92}
              height={80}
              dimmed={down}
              {...(down ? { status: 'danger' as const } : { status: 'ok' as const })}
            />
          </g>
        );
      })}

      <Arrow
        from={{ x: 200, y: 448 }}
        to={{ x: 580, y: 448 }}
        progress={interpolate(frame, [sec(2.4), sec(3.4)], [0, 1])}
        color={palette.textMuted}
        width={1.6}
        dashed
        bidirectional
      />
      <Label
        x={390}
        y={484}
        size={17}
        color={palette.textMuted}
        opacity={fadeIn(frame, sec(3.0), 14)}
      >
        {'a millisecond or two between zones'}
      </Label>

      <g opacity={zoneDown ? fadeIn(frame, sec(6.0), 12) : 0}>
        <Label x={390} y={568} size={23} color={palette.ok} weight={700}>
          {'two replicas left. Still serving.'}
        </Label>
      </g>

      <g opacity={secondRegion}>
        <Region
          x={790}
          y={130}
          width={400}
          height={400}
          label="region: another place"
          color={palette.border}
        />
        <Database x={990} y={300} width={104} height={88} label="replica" status="ok" />
        <Arrow
          from={{ x: 700, y: 300 }}
          to={{ x: 778, y: 300 }}
          progress={interpolate(frame, [sec(12.6), sec(13.4)], [0, 1])}
          color={palette.warn}
          width={2.4}
          bidirectional
        />
        <Label x={990} y={568} size={20} color={palette.warn} weight={700}>
          {'tens to hundreds of milliseconds'}
        </Label>
      </g>
    </Stage>
  );
}

/** Scene 6 — the three bills nobody reads until they arrive. */
function BillsScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const cards = [
    { x: 246, title: 'Egress', line: 'in is free. out is billed.', at: 0.4 },
    { x: 640, title: 'Noisy neighbours', line: 'shared hardware you cannot see', at: 5.5 },
    { x: 1034, title: 'Lock-in', line: 'more done for you, more to unpick', at: 10.0 },
  ];

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <g>
        <Label x={WIDTH / 2} y={62} size={FONT.heading} color={palette.textMuted}>
          {'Three bills nobody reads until they arrive'}
        </Label>
      </g>

      {cards.map((card) => {
        // The set is on screen from the first frame; the cue moves the
        // emphasis along it. See CLAUDE.md, "Composing a scene".
        const opacity = heldEmphasis(frame, sec(card.at), 0.4, 18);
        return (
          <g key={card.title} opacity={opacity}>
            <rect
              x={card.x - 180}
              y={120}
              width={360}
              height={420}
              rx={14}
              fill={palette.surface}
              stroke={palette.border}
              strokeWidth={1.5}
            />
            <Label x={card.x} y={470} size={FONT.sublabel} color={palette.accent}>
              {card.title}
            </Label>
            <Label x={card.x} y={506} size={17} color={palette.textMuted}>
              {card.line}
            </Label>
          </g>
        );
      })}

      {/* Egress: an asymmetric boundary. */}
      <g opacity={fadeIn(frame, sec(0.8), 14)}>
        <Region
          x={166}
          y={214}
          width={160}
          height={180}
          label="provider"
          color={palette.route}
          solid
        />
        <Arrow
          from={{ x: 96, y: 262 }}
          to={{ x: 158, y: 262 }}
          progress={interpolate(frame, [sec(1.0), sec(1.6)], [0, 1])}
          color={palette.ok}
          width={2.4}
        />
        <Label x={96} y={234} size={17} anchor="start" color={palette.ok} weight={700}>
          {'free'}
        </Label>
        <Arrow
          from={{ x: 334, y: 346 }}
          to={{ x: 400, y: 346 }}
          progress={interpolate(frame, [sec(1.8), sec(2.4)], [0, 1])}
          color={palette.danger}
          width={2.4}
        />
        <Label x={400} y={318} size={17} anchor="end" color={palette.danger} weight={700}>
          {'billed'}
        </Label>
      </g>

      {/* Noisy neighbours: one machine, two tenants. */}
      <g opacity={fadeIn(frame, sec(5.9), 14)}>
        <Region
          x={496}
          y={200}
          width={288}
          height={224}
          label="one physical machine"
          color={palette.border}
          solid
        />
        <rect
          x={545}
          y={238}
          width={190}
          height={56}
          rx={8}
          fill={withAlpha(palette.compute, 0.22)}
          stroke={palette.compute}
          strokeWidth={1.8}
        />
        <Label x={640} y={266} size={16} color={palette.compute} weight={700}>
          {'you'}
        </Label>
        <rect
          x={545}
          y={330}
          width={190}
          height={56}
          rx={8}
          fill={withAlpha(palette.warn, 0.18 + 0.2 * pulse(frame, 30))}
          stroke={palette.warn}
          strokeWidth={1.8}
        />
        <Label x={640} y={358} size={16} color={palette.warn} weight={700}>
          {'somebody else'}
        </Label>
      </g>

      {/* Lock-in: the higher you buy, the wider the thing you would have to rebuild. */}
      <g opacity={fadeIn(frame, sec(10.4), 14)}>
        {['IaaS', 'PaaS', 'SaaS'].map((name, i) => (
          <g key={name}>
            <rect
              x={904}
              y={222 + i * 68}
              width={80 + i * 85}
              height={52}
              rx={8}
              fill={withAlpha(palette.edge, 0.16 + i * 0.08)}
              stroke={palette.edge}
              strokeWidth={1.6}
            />
            <Label
              x={944 + (i * 85) / 2}
              y={248 + i * 68}
              size={16}
              color={palette.text}
              weight={600}
            >
              {name}
            </Label>
          </g>
        ))}
        <Arrow
          from={{ x: 886, y: 232 }}
          to={{ x: 886, y: 380 }}
          progress={interpolate(frame, [sec(11.0), sec(11.8)], [0, 1])}
          color={palette.edge}
          width={2.2}
        />
      </g>
    </Stage>
  );
}

/** Scene 7 — the sentence that would have saved the first team. */
function ClosingScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const { opacity, dy } = riseIn(frame, 2, 20, 18);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <g opacity={opacity} transform={`translate(0 ${dy})`}>
        <Label x={WIDTH / 2} y={228} size={FONT.heading} color={palette.accent}>
          {'The question to ask'}
        </Label>
        <Caption
          x={WIDTH / 2}
          y={296}
          lines={['"Three replicas" says nothing', 'until you say where they are.']}
          size={38}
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

export default function WhatTheCloudIs() {
  return (
    <LessonVideo title={title} eyebrow="How Software Runs" cues={cues}>
      <Scene from={2.4} durationInSeconds={12.1} name="one-zone">
        <OneZoneScene />
      </Scene>

      <Scene from={14.5} durationInSeconds={17.5} name="definition">
        <DefinitionScene />
      </Scene>

      <Scene from={32} durationInSeconds={13} name="what-you-buy">
        <BuyingScene />
      </Scene>

      <Scene from={45} durationInSeconds={18} name="service-models">
        <ModelsScene />
      </Scene>

      <Scene from={63} durationInSeconds={17} name="zones-and-regions">
        <ZonesScene />
      </Scene>

      <Scene from={80} durationInSeconds={15} name="the-bills">
        <BillsScene />
      </Scene>

      <Scene from={95} durationInSeconds={7.2} name="closing">
        <ClosingScene />
      </Scene>
    </LessonVideo>
  );
}
