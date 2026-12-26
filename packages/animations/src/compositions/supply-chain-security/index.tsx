import { useCurrentFrame } from 'remotion';
import {
  Arrow,
  Caption,
  FONT,
  Label,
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

export const title = 'Dependencies, Signing, and Provenance';
export const durationInFrames = narrationDuration(cues);
export { cues };

const beat = (frame: number, at: number, rest = 0.45, duration = 15) =>
  heldEmphasis(frame, at * FPS, rest, duration);

const stepAt = (frame: number, at: readonly number[]) => {
  const seconds = frame / FPS;
  let step = 0;
  at.forEach((t, i) => {
    if (seconds >= t) step = i;
  });
  return step;
};

function ReadoutBand({ y, text, tone }: { y: number; text: string; tone?: string }) {
  const palette = usePalette();
  return (
    <g>
      <rect
        x={90}
        y={y}
        width={1100}
        height={56}
        rx={9}
        fill={palette.surface}
        stroke={tone ?? palette.border}
        strokeWidth={1.4}
      />
      <Label x={CONTENT.centreX} y={y + 28} size={20} color={tone ?? palette.text}>
        {text}
      </Label>
    </g>
  );
}

/* ------------------------------------------------------------------ scene 1 */

const ARRIVAL_NOTE = [
  'One line in a manifest, and 396 more packages land in the build.',
  'Same privileges, same process, same hosts as the code your team wrote.',
  'Reviewed by your team: one of them. The other 396 arrived on trust.',
] as const;

function ArrivalScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const step = stepAt(frame, [0, 6.6, 13.1]);

  const COLS = 36;
  const ROWS = 11;
  const CELL = 29;
  const GRID_X = 104;
  const GRID_Y = 184;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 14} size={FONT.heading} color={palette.textMuted}>
        {'What arrives with one install'}
      </Label>

      <rect
        x={104}
        y={116}
        width={420}
        height={48}
        rx={8}
        fill={withAlpha(palette.compute, 0.2)}
        stroke={palette.compute}
        strokeWidth={1.8}
      />
      <Label x={126} y={140} size={19} anchor="start" color={palette.text} mono>
        {'install web-framework'}
      </Label>
      <Label x={560} y={140} size={18} anchor="start" color={palette.textMuted}>
        {'one package you chose'}
      </Label>

      {/* Everything that came with it, drawn whole from the first frame. */}
      {Array.from({ length: COLS * ROWS }, (_, i) => {
        const col = i % COLS;
        const row = Math.floor(i / COLS);
        const unreviewed = step >= 2;
        return (
          <rect
            key={i}
            x={GRID_X + col * CELL}
            y={GRID_Y + row * (CELL - 5)}
            width={CELL - 6}
            height={CELL - 11}
            rx={3}
            fill={withAlpha(unreviewed ? palette.warn : palette.data, step >= 1 ? 0.3 : 0.18)}
            stroke={unreviewed ? palette.warn : palette.data}
            strokeWidth={0.9}
            opacity={step >= 1 ? 1 : 0.7}
          />
        );
      })}

      {/* A trust boundary you cannot redraw: all of this is one process. */}
      <Region
        x={92}
        y={172}
        width={1096}
        height={ROWS * (CELL - 5) + 22}
        color={step >= 1 ? palette.danger : palette.border}
        solid
      />
      <Label
        x={CONTENT.centreX}
        y={GRID_Y + ROWS * (CELL - 5) + 34}
        size={17}
        color={step >= 1 ? palette.danger : palette.textMuted}
      >
        {'396 transitive dependencies, in the same process, with the same privileges'}
      </Label>

      {[
        ['1', 'chosen by you'],
        ['396', 'arrived with it'],
        ['0', 'read by anyone here'],
      ].map(([n, label], i) => (
        <g key={label as string} opacity={step >= 2 ? 1 : 0.5}>
          <Label
            x={300 + i * 340}
            y={518}
            size={34}
            weight={700}
            color={i === 2 ? palette.danger : palette.text}
            mono
          >
            {n as string}
          </Label>
          <Label x={300 + i * 340} y={548} size={16} color={palette.textMuted}>
            {label as string}
          </Label>
        </g>
      ))}

      <Label x={CONTENT.centreX} y={584} size={18} color={palette.textMuted}>
        {ARRIVAL_NOTE[step] as string}
      </Label>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2 */

const TREE = [
  { name: 'your application', meta: 'reviewed line by line', depth: 0 },
  { name: 'web-framework', meta: '41,000,000 installs a week', depth: 1 },
  { name: 'http-parser', meta: '9,200,000 installs a week', depth: 2 },
  { name: 'header-normalise', meta: '310,000 installs a week', depth: 3 },
  { name: 'trim-left', meta: '1 maintainer, last commit 2021', depth: 4 },
] as const;

const LOCK_ENTRIES = [
  'web-framework@4.19.2  sha256:9f2c...41',
  'http-parser@2.0.7     sha256:0ab3...d9',
  'header-normalise@1.4.0 sha256:77e1...2c',
  'trim-left@0.0.3       sha256:c40a...8b',
] as const;

const DEPTH_NOTE = [
  'The top of the tree is the best-watched code in the ecosystem.',
  'The bottom of it is a four-line utility nobody has looked at since 2021.',
  'A lockfile pins every version and every hash, direct and transitive.',
  'Without one, two builds a week apart are different software with the same name.',
] as const;

function DepthScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const step = stepAt(frame, [0, 6.5, 13, 19.5]);
  const lock = beat(frame, 13, 0.3, 18);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 12} size={FONT.heading} color={palette.textMuted}>
        {'The risk is not at the top of the tree'}
      </Label>

      {TREE.map((node, i) => {
        const y = 122 + i * 82;
        const x = 100 + i * 42;
        const w = 520 - i * 42;
        const deep = i === TREE.length - 1;
        const lit = step === 0 ? i <= 1 : step === 1 ? deep : true;
        const tone = deep && step >= 1 ? palette.danger : palette.data;
        return (
          <g key={node.name} opacity={lit ? 1 : 0.42}>
            <rect
              x={x}
              y={y}
              width={w}
              height={62}
              rx={8}
              fill={withAlpha(tone, deep && step >= 1 ? 0.18 : 0.1)}
              stroke={tone}
              strokeWidth={deep && step >= 1 ? 2 : 1.4}
            />
            <Label x={x + 18} y={y + 24} size={18} weight={600} anchor="start" color={palette.text}>
              {node.name}
            </Label>
            <Label
              x={x + 18}
              y={y + 46}
              size={14}
              anchor="start"
              color={deep && step >= 1 ? palette.danger : palette.textMuted}
            >
              {node.meta}
            </Label>
            {i < TREE.length - 1 ? (
              <Arrow
                from={{ x: x + 24, y: y + 64 }}
                to={{ x: x + 60, y: y + 80 }}
                color={palette.textMuted}
                width={1.3}
                opacity={0.7}
              />
            ) : null}
          </g>
        );
      })}

      {/* The lockfile: outlined from the start, written when it is due. */}
      <rect
        x={680}
        y={122}
        width={510}
        height={300}
        rx={11}
        fill={lock > 0.5 ? palette.surface : 'none'}
        stroke={step >= 2 ? palette.ok : palette.border}
        strokeWidth={step >= 2 ? 2 : 1.4}
        strokeDasharray={lock > 0.5 ? undefined : '8 7'}
      />
      <Label
        x={706}
        y={154}
        size={19}
        weight={700}
        anchor="start"
        color={step >= 2 ? palette.ok : palette.textMuted}
      >
        {'The lockfile'}
      </Label>
      <Label x={706} y={180} size={15} anchor="start" color={palette.textMuted} opacity={lock}>
        {'resolved version and content hash, for all 397'}
      </Label>
      {LOCK_ENTRIES.map((entry, i) => (
        <Label
          key={entry}
          x={706}
          y={216 + i * 34}
          size={15}
          anchor="start"
          color={palette.text}
          mono
          opacity={lock}
        >
          {entry}
        </Label>
      ))}
      <Label x={706} y={364} size={15} anchor="start" color={palette.textMuted} mono opacity={lock}>
        {'... 393 more'}
      </Label>
      <Label x={706} y={400} size={15} anchor="start" color={palette.ok} opacity={lock}>
        {'Same bytes on every machine, in every build.'}
      </Label>

      {/* Two builds, a week apart. */}
      {[
        { x: 680, label: 'Tuesday' },
        { x: 940, label: 'the next Tuesday' },
      ].map((build, i) => (
        <g key={build.label} opacity={step >= 3 ? 1 : 0.35}>
          <rect
            x={build.x}
            y={454}
            width={250}
            height={74}
            rx={9}
            fill={palette.surface}
            stroke={step >= 3 ? palette.warn : palette.border}
            strokeWidth={1.5}
          />
          <Label x={build.x + 125} y={480} size={16} weight={600} color={palette.text}>
            {build.label}
          </Label>
          <Label
            x={build.x + 125}
            y={506}
            size={15}
            color={step >= 3 ? palette.warn : palette.textMuted}
            mono
          >
            {i === 0 ? 'trim-left@0.0.3' : 'trim-left@0.0.4'}
          </Label>
        </g>
      ))}
      <Label
        x={935}
        y={440}
        size={17}
        weight={600}
        color={step >= 3 ? palette.warn : palette.textMuted}
        opacity={step >= 3 ? 1 : 0.4}
      >
        {'Without a lockfile'}
      </Label>

      <Label x={CONTENT.centreX} y={568} size={19} color={palette.text}>
        {DEPTH_NOTE[step] as string}
      </Label>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3 */

const PLUMBING = [
  { head: 'One per artifact', body: ['generated by the build,', 'not by a nightly scan'] },
  {
    head: 'Keyed by image digest',
    body: ['not by a tag, which moves,', 'and not by a branch name'],
  },
  { head: 'Joined to what runs', body: ['which digests are live in', 'which environment, now'] },
] as const;

function SbomScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const step = stepAt(frame, [0, 6.5, 13]);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 12} size={FONT.heading} color={palette.textMuted}>
        {'Generating the inventory is the easy half'}
      </Label>

      <rect
        x={100}
        y={126}
        width={200}
        height={74}
        rx={9}
        fill={withAlpha(palette.compute, 0.18)}
        stroke={palette.compute}
        strokeWidth={1.6}
      />
      <Label x={200} y={163} size={19} weight={600} color={palette.text}>
        {'the build'}
      </Label>
      <Arrow from={{ x: 306, y: 163 }} to={{ x: 374, y: 163 }} color={palette.ok} width={1.8} />
      {/* Sits below both boxes: the gap between them is 80px, narrower than this label. */}
      <Label x={340} y={218} size={13} color={palette.ok}>
        {'one command'}
      </Label>
      <rect
        x={380}
        y={126}
        width={240}
        height={74}
        rx={9}
        fill={withAlpha(palette.data, 0.18)}
        stroke={palette.data}
        strokeWidth={1.6}
      />
      <Caption
        x={500}
        y={152}
        lines={['bill of materials', '397 components']}
        size={16}
        color={palette.text}
        lineHeight={1.5}
      />

      {/* The question it exists to answer. */}
      <rect
        x={668}
        y={126}
        width={522}
        height={162}
        rx={11}
        fill={step === 1 ? withAlpha(palette.danger, 0.1) : palette.surface}
        stroke={step === 1 ? palette.danger : palette.border}
        strokeWidth={step === 1 ? 2 : 1.4}
      />
      <Label x={694} y={158} size={17} weight={600} anchor="start" color={palette.textMuted}>
        {'The question it exists to answer'}
      </Label>
      <Caption
        x={694}
        y={192}
        lines={['Which running systems contain', 'version 2.3 of this library?']}
        size={21}
        anchor="start"
        color={palette.text}
        lineHeight={1.45}
      />
      <Label
        x={694}
        y={262}
        size={16}
        anchor="start"
        color={step >= 2 ? palette.ok : step === 1 ? palette.danger : palette.textMuted}
      >
        {step >= 2 ? 'A query, answered in minutes.' : 'A document in a bucket cannot answer it.'}
      </Label>

      {/* The plumbing that turns a document into an answer. */}
      {PLUMBING.map((piece, i) => (
        <g key={piece.head} opacity={step >= 2 ? 1 : 0.4}>
          <rect
            x={100 + i * 364}
            y={330}
            width={340}
            height={140}
            rx={11}
            fill={step >= 2 ? withAlpha(palette.ok, 0.08) : palette.surface}
            stroke={step >= 2 ? palette.ok : palette.border}
            strokeWidth={step >= 2 ? 2 : 1.4}
          />
          <Label
            x={124 + i * 364}
            y={364}
            size={20}
            weight={700}
            anchor="start"
            color={step >= 2 ? palette.ok : palette.text}
          >
            {piece.head}
          </Label>
          <Caption
            x={124 + i * 364}
            y={398}
            lines={[...piece.body]}
            size={16}
            anchor="start"
            color={palette.text}
            lineHeight={1.5}
          />
        </g>
      ))}
      <Label x={CONTENT.centreX} y={306} size={16} color={palette.textMuted}>
        {'Three pieces of unglamorous plumbing'}
      </Label>

      <ReadoutBand
        y={500}
        text={
          [
            'Standard formats, mature tooling, and your build system writes one for free.',
            'Generated during the build and discarded is a compliance artifact, not a control.',
            'Together these turn a disclosure from an archaeology project into a query.',
          ][step] as string
        }
      />
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4 */

const SIGN_NOTE = [
  'A legitimate name in the registry, pushed from somewhere nobody reviewed.',
  'The signature proves the publisher. A compromised publisher signs perfectly.',
  'Provenance moves the trust from a person to the build service that made it.',
  'And a registry full of signed images still deploys the unsigned one, unless something checks.',
] as const;

function SigningScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const step = stepAt(frame, [0, 6.5, 13, 19.5]);

  const STAGES = [
    { name: 'commit', colour: palette.client },
    { name: 'builder', colour: palette.compute },
    { name: 'registry', colour: palette.data },
    { name: 'admission', colour: palette.route },
    { name: 'running', colour: palette.edge },
  ];

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 12} size={FONT.heading} color={palette.textMuted}>
        {'Proving an artifact came from the build you think it did'}
      </Label>

      {STAGES.map((stage, i) => {
        const w = 190;
        const x = 100 + i * (w + 56);
        const gate = i === 3;
        return (
          <g key={stage.name} opacity={gate && step < 3 ? 0.5 : 1}>
            <rect
              x={x}
              y={120}
              width={w}
              height={64}
              rx={9}
              fill={withAlpha(gate && step >= 3 ? palette.ok : stage.colour, 0.18)}
              stroke={gate && step >= 3 ? palette.ok : stage.colour}
              strokeWidth={gate && step >= 3 ? 2.2 : 1.6}
            />
            <Label x={x + w / 2} y={152} size={18} weight={600} color={palette.text}>
              {stage.name}
            </Label>
            {i < STAGES.length - 1 ? (
              <Arrow
                from={{ x: x + w + 6, y: 152 }}
                to={{ x: x + w + 50, y: 152 }}
                color={palette.textMuted}
                width={1.5}
              />
            ) : null}
          </g>
        );
      })}
      <Label
        x={100 + 3 * 246 + 95}
        y={200}
        size={14}
        color={step >= 3 ? palette.ok : palette.textMuted}
      >
        {step >= 3 ? 'verifies, and fails closed' : 'verifies nothing yet'}
      </Label>

      {/* The artifact nobody built here. */}
      <g opacity={step === 0 ? 1 : 0.45}>
        <rect
          x={296}
          y={232}
          width={240}
          height={58}
          rx={9}
          fill={withAlpha(palette.danger, 0.14)}
          stroke={palette.danger}
          strokeWidth={1.8}
          strokeDasharray="7 6"
        />
        <Label x={416} y={261} size={16} weight={600} color={palette.danger}>
          {'built on a laptop'}
        </Label>
        <Arrow
          from={{ x: 542, y: 254 }}
          to={{ x: 606, y: 196 }}
          color={palette.danger}
          width={1.8}
        />
        <Label x={610} y={240} size={14} anchor="start" color={palette.danger}>
          {'pushed under a legitimate name'}
        </Label>
      </g>

      {/* What each control proves. */}
      {[
        {
          head: 'A signature',
          lines: [
            'Proves: the holder of this key',
            'published this artifact.',
            'Does not prove: the key was',
            'still in the right hands.',
          ],
          at: 1,
          tone: palette.warn,
        },
        {
          head: 'Provenance',
          lines: [
            'A statement from the builder:',
            'this commit, this builder, these',
            'parameters produced this exact',
            'digest. Signed by the service.',
          ],
          at: 2,
          tone: palette.ok,
        },
      ].map((card, i) => (
        <g key={card.head} opacity={step === card.at ? 1 : 0.5}>
          <rect
            x={100 + i * 560}
            y={316}
            width={540}
            height={176}
            rx={11}
            fill={step === card.at ? withAlpha(card.tone, 0.1) : palette.surface}
            stroke={step === card.at ? card.tone : palette.border}
            strokeWidth={step === card.at ? 2 : 1.4}
          />
          <Label x={124 + i * 560} y={350} size={21} weight={700} anchor="start" color={card.tone}>
            {card.head}
          </Label>
          <Caption
            x={124 + i * 560}
            y={382}
            lines={[...card.lines]}
            size={16}
            anchor="start"
            color={palette.text}
            lineHeight={1.52}
          />
        </g>
      ))}

      <Label x={CONTENT.centreX} y={528} size={19} color={palette.text}>
        {SIGN_NOTE[step] as string}
      </Label>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5 */

function DisclosureScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const step = stepAt(frame, [0, 6.5, 13, 19.5]);
  const closing = beat(frame, 19.5, 0.3, 18);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 12} size={FONT.heading} color={palette.textMuted}>
        {'09:00, and a serious vulnerability is announced'}
      </Label>

      <Label x={100} y={124} size={17} anchor="start" color={palette.textMuted}>
        {'Do we use it, where, and in what version?'}
      </Label>

      {[
        {
          head: 'With the plumbing',
          body: 'one query across digests and deployments',
          at: 142,
          width: 0.17,
          tone: palette.ok,
          cost: '4 minutes',
        },
        {
          head: 'Without it',
          body: 'repositories, build logs, people asking people',
          at: 236,
          width: 1,
          tone: palette.danger,
          cost: '2 hours, and nobody is sure',
        },
      ].map((row) => (
        <g key={row.head} opacity={step >= 1 ? 1 : 0.55}>
          <Label x={100} y={row.at + 20} size={19} weight={700} anchor="start" color={row.tone}>
            {row.head}
          </Label>
          <Label x={100} y={row.at + 48} size={15} anchor="start" color={palette.textMuted}>
            {row.body}
          </Label>
          <rect
            x={560}
            y={row.at + 4}
            width={(1190 - 560) * row.width}
            height={56}
            rx={8}
            fill={withAlpha(row.tone, 0.18)}
            stroke={row.tone}
            strokeWidth={1.6}
          />
          <Label
            x={560 + (1190 - 560) * row.width + (row.width > 0.5 ? -18 : 18)}
            y={row.at + 32}
            size={17}
            weight={600}
            anchor={row.width > 0.5 ? 'end' : 'start'}
            color={row.width > 0.5 ? palette.text : row.tone}
          >
            {row.cost}
          </Label>
        </g>
      ))}

      {/* Present is not the same as reachable. */}
      <g opacity={step >= 2 ? 1 : 0.4}>
        <Label x={100} y={356} size={19} weight={700} anchor="start" color={palette.text}>
          {'Then sort the findings'}
        </Label>
        {[
          { label: 'present in an image', n: 61, width: 1, tone: palette.warn },
          { label: 'on a request path', n: 7, width: 7 / 61, tone: palette.danger },
        ].map((bar, i) => (
          <g key={bar.label}>
            <Label x={100} y={400 + i * 56} size={16} anchor="start" color={palette.textMuted}>
              {bar.label}
            </Label>
            <rect
              x={360}
              y={384 + i * 56}
              width={Math.max(60, 700 * bar.width)}
              height={34}
              rx={6}
              fill={withAlpha(bar.tone, 0.24)}
              stroke={bar.tone}
              strokeWidth={1.5}
            />
            <Label
              x={372}
              y={401 + i * 56}
              size={18}
              weight={700}
              anchor="start"
              color={bar.tone}
              mono
            >
              {String(bar.n)}
            </Label>
          </g>
        ))}
        {/* On the second row, clear of the full-width "present in an image" bar above it. */}
        <Label x={1104} y={456} size={16} anchor="end" color={palette.textMuted}>
          {'If everything is urgent, nothing is.'}
        </Label>
      </g>

      <Label
        x={CONTENT.centreX}
        y={508}
        size={23}
        weight={600}
        color={palette.text}
        opacity={0.3 + 0.7 * closing}
      >
        {'Assume one of the 396 will eventually be hostile.'}
      </Label>
      <Label
        x={CONTENT.centreX}
        y={546}
        size={23}
        weight={600}
        color={palette.accent}
        opacity={0.2 + 0.8 * closing}
      >
        {'Make sure it cannot read the whole database when it is.'}
      </Label>
    </Stage>
  );
}

export default function SupplyChainSecurity() {
  return (
    <LessonVideo title={title} eyebrow="Security and Tenancy" cues={cues}>
      <Scene from={2.4} durationInSeconds={19.6} name="what-arrives">
        <ArrivalScene />
      </Scene>

      <Scene from={22} durationInSeconds={26} name="depth-and-lockfiles">
        <DepthScene />
      </Scene>

      <Scene from={48} durationInSeconds={19.5} name="inventory">
        <SbomScene />
      </Scene>

      <Scene from={67.5} durationInSeconds={26} name="signing-and-provenance">
        <SigningScene />
      </Scene>

      <Scene from={93.5} durationInSeconds={26.7} name="disclosure">
        <DisclosureScene />
      </Scene>
    </LessonVideo>
  );
}
