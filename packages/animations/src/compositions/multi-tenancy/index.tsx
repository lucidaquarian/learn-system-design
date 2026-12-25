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

export const title = 'Multi-Tenancy Isolation Models';
export const durationInFrames = narrationDuration(cues);
export { cues };

const beat = (frame: number, at: number, rest = 0.45, duration = 15) =>
  heldEmphasis(frame, at * FPS, rest, duration);

/** Which beat a scene is on, given its beat times in scene-local seconds. */
const stepAt = (frame: number, at: readonly number[]) => {
  const seconds = frame / FPS;
  let step = 0;
  at.forEach((t, i) => {
    if (seconds >= t) step = i;
  });
  return step;
};

/* ------------------------------------------------------------------ scene 1 */

/** The rows the page rendered: whose they are, in tenant order. */
const ROWS = [0, 1, 0, 2, 1, 0] as const;

function BreachScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const step = stepAt(frame, [0, 6.6, 13.1]);
  const tenants = [palette.client, palette.edge, palette.queue];

  const missing = beat(frame, 6.6, 0.3, 16);
  const question = beat(frame, 13.1, 0.25, 16);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 16} size={FONT.heading} color={palette.textMuted}>
        {'The page that loaded'}
      </Label>

      {/* The report. */}
      <rect
        x={90}
        y={118}
        width={550}
        height={302}
        rx={10}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      <rect x={90} y={118} width={550} height={44} rx={10} fill={withAlpha(palette.client, 0.18)} />
      <rect x={90} y={148} width={550} height={14} fill={withAlpha(palette.client, 0.18)} />
      <Label x={114} y={140} size={19} weight={700} anchor="start" color={palette.client}>
        {'Acme Corp'}
      </Label>
      <Label x={616} y={140} size={16} anchor="end" color={palette.textMuted}>
        {'invoices'}
      </Label>
      {ROWS.map((owner, i) => {
        const y = 180 + i * 38;
        const foreign = owner !== 0;
        const lit = foreign && step >= 1;
        return (
          <g key={i}>
            <rect
              x={110}
              y={y}
              width={510}
              height={28}
              rx={5}
              fill={withAlpha(tenants[owner] as string, lit ? 0.3 : 0.16)}
              stroke={lit ? palette.danger : (tenants[owner] as string)}
              strokeWidth={lit ? 2 : 1.2}
            />
            <Label x={126} y={y + 14} size={15} anchor="start" color={palette.text} mono>
              {`INV-${4820 + i * 7}`}
            </Label>
            <Label
              x={604}
              y={y + 14}
              size={14}
              anchor="end"
              color={lit ? palette.danger : palette.textMuted}
            >
              {foreign ? 'not Acme' : 'Acme Corp'}
            </Label>
          </g>
        );
      })}

      {/* The query behind it. */}
      <rect
        x={680}
        y={118}
        width={510}
        height={302}
        rx={10}
        fill={palette.surface}
        stroke={palette.border}
        strokeWidth={1.4}
      />
      {['SELECT *', '  FROM invoices', ' WHERE created_at > ?'].map((line, i) => (
        <Label
          key={line}
          x={706}
          y={166 + i * 36}
          size={21}
          anchor="start"
          color={palette.text}
          mono
        >
          {line}
        </Label>
      ))}
      {/* The clause nobody wrote, drawn as the slot it should have filled. */}
      <rect
        x={700}
        y={266}
        width={340}
        height={44}
        rx={7}
        fill={step >= 2 ? withAlpha(palette.danger, 0.14) : 'none'}
        stroke={palette.danger}
        strokeWidth={1.8}
        strokeDasharray="7 6"
        opacity={0.35 + 0.65 * missing}
      />
      <Label
        x={714}
        y={288}
        size={21}
        anchor="start"
        color={palette.danger}
        mono
        opacity={0.35 + 0.65 * missing}
      >
        {'   AND tenant_id = ?'}
      </Label>
      <Label
        x={714}
        y={340}
        size={18}
        anchor="start"
        color={palette.danger}
        opacity={0.2 + 0.8 * missing}
      >
        {'Never written. Nothing below objected.'}
      </Label>
      <Caption
        x={714}
        y={376}
        lines={['Correct logic, passing review,', 'and a disclosure.']}
        size={17}
        anchor="start"
        color={palette.textMuted}
        lineHeight={1.45}
      />

      {/* What the rest of the video answers. */}
      <rect
        x={90}
        y={452}
        width={1100}
        height={116}
        rx={11}
        fill={palette.surface}
        stroke={palette.accent}
        strokeWidth={question > 0.6 ? 2 : 1.3}
        opacity={0.45 + 0.55 * question}
      />
      <Label
        x={CONTENT.centreX}
        y={488}
        size={25}
        weight={600}
        color={palette.accent}
        opacity={0.45 + 0.55 * question}
      >
        {'Which layer refuses this query?'}
      </Label>
      <Label
        x={CONTENT.centreX}
        y={532}
        size={19}
        color={palette.textMuted}
        opacity={0.3 + 0.7 * question}
      >
        {'the application, the database, the connection, or the deployment'}
      </Label>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 2 */

interface Rung {
  name: string;
  shape: 'shared' | 'rls' | 'database' | 'cluster';
  leakRows: string;
  leakWho: string;
  refusedBy: string;
  safe: boolean;
  cost: readonly string[];
}

const RUNGS: readonly Rung[] = [
  {
    name: 'Shared everything',
    shape: 'shared',
    leakRows: '12,000,000',
    leakWho: 'rows, every tenant',
    refusedBy: 'Nothing refused it',
    safe: false,
    cost: ['1 migration', '1 backup', 'capacity shared'],
  },
  {
    name: 'Isolated by the database',
    shape: 'rls',
    leakRows: '24,000',
    leakWho: 'rows, this tenant',
    refusedBy: 'The database refused',
    safe: true,
    cost: ['1 migration', '1 backup', 'a policy per table'],
  },
  {
    name: 'Database per tenant',
    shape: 'database',
    leakRows: '24,000',
    leakWho: 'rows, this tenant',
    refusedBy: 'The connection refused',
    safe: true,
    cost: ['500 migrations', '500 backups', '500 restores'],
  },
  {
    name: 'Cluster per tenant',
    shape: 'cluster',
    leakRows: '24,000',
    leakWho: 'rows, this tenant',
    refusedBy: 'The deployment refused',
    safe: true,
    cost: ['500 of everything', 'a cost floor each', 'one bad deploy, one tenant'],
  },
];

function LadderScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const step = stepAt(frame, [0, 6.5, 13, 19.5, 26, 32.5]);
  const focus = step <= 3 ? step : -1;
  const costs = beat(frame, 26, 0.3, 18);
  const tenants = [palette.client, palette.edge, palette.queue];

  const colX = (i: number) => 86 + i * 282;
  const W = 262;

  const shape = (rung: Rung, x: number) => {
    const app = (
      <g>
        <rect
          x={x + 46}
          y={150}
          width={W - 92}
          height={38}
          rx={7}
          fill={withAlpha(palette.compute, 0.16)}
          stroke={palette.compute}
          strokeWidth={1.5}
        />
        <Label x={x + W / 2} y={169} size={15} weight={600} color={palette.text}>
          {'application'}
        </Label>
      </g>
    );

    if (rung.shape === 'cluster') {
      return (
        <g>
          {[0, 1, 2].map((i) => {
            const w = 74;
            const cx = x + 22 + i * (w + 10);
            const colour = tenants[i] as string;
            return (
              <g key={i}>
                <rect
                  x={cx}
                  y={142}
                  width={w}
                  height={150}
                  rx={7}
                  fill={withAlpha(colour, 0.07)}
                  stroke={colour}
                  strokeWidth={1.6}
                />
                <rect
                  x={cx + 12}
                  y={162}
                  width={w - 24}
                  height={40}
                  rx={5}
                  fill={withAlpha(palette.compute, 0.16)}
                  stroke={palette.compute}
                  strokeWidth={1.3}
                />
                <rect
                  x={cx + 12}
                  y={226}
                  width={w - 24}
                  height={46}
                  rx={5}
                  fill={withAlpha(palette.data, 0.16)}
                  stroke={palette.data}
                  strokeWidth={1.3}
                />
              </g>
            );
          })}
        </g>
      );
    }

    if (rung.shape === 'database') {
      return (
        <g>
          {app}
          {[0, 1, 2].map((i) => {
            const w = 70;
            const cx = x + 26 + i * (w + 11);
            const colour = tenants[i] as string;
            return (
              <rect
                key={i}
                x={cx}
                y={222}
                width={w}
                height={66}
                rx={6}
                fill={withAlpha(colour, 0.16)}
                stroke={colour}
                strokeWidth={1.5}
              />
            );
          })}
        </g>
      );
    }

    return (
      <g>
        {app}
        <rect
          x={x + 26}
          y={222}
          width={W - 52}
          height={66}
          rx={6}
          fill={withAlpha(palette.data, 0.1)}
          stroke={palette.data}
          strokeWidth={1.6}
        />
        {rung.shape === 'rls'
          ? [0, 1, 2].map((i) => (
              <rect
                key={i}
                x={x + 36}
                y={230 + i * 18}
                width={W - 72}
                height={14}
                rx={3}
                fill={withAlpha(tenants[i] as string, 0.3)}
                stroke={tenants[i] as string}
                strokeWidth={1.1}
              />
            ))
          : [0, 1, 2, 3, 4, 5].map((i) => (
              <rect
                key={i}
                x={x + 36}
                y={230 + i * 10}
                width={W - 72}
                height={6}
                rx={2}
                fill={tenants[i % 3] as string}
                opacity={0.75}
              />
            ))}
      </g>
    );
  };

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 12} size={FONT.heading} color={palette.textMuted}>
        {'Four rungs, and what each does with that query'}
      </Label>

      {RUNGS.map((rung, i) => {
        const x = colX(i);
        const lit = focus < 0 ? 0.88 : focus === i ? 1 : 0.42;
        const tone = rung.safe ? palette.ok : palette.danger;
        return (
          <g key={rung.name} opacity={lit}>
            {focus === i ? (
              <rect
                x={x - 8}
                y={120}
                width={W + 16}
                height={290}
                rx={12}
                fill={withAlpha(palette.accent, 0.07)}
                stroke={palette.accent}
                strokeWidth={1.8}
              />
            ) : null}
            {shape(rung, x)}
            {/* 24 characters is the ceiling for a name at this size. */}
            <Label x={x + W / 2} y={316} size={18} weight={700} color={palette.text}>
              {rung.name}
            </Label>
            <rect
              x={x}
              y={336}
              width={W}
              height={70}
              rx={8}
              fill={withAlpha(tone, 0.1)}
              stroke={tone}
              strokeWidth={1.5}
            />
            <Label x={x + W / 2} y={362} size={22} weight={700} color={tone} mono>
              {rung.leakRows}
            </Label>
            <Label x={x + W / 2} y={384} size={14} color={tone}>
              {rung.leakWho}
            </Label>
            <Label x={x + W / 2} y={428} size={15} color={palette.textMuted}>
              {rung.refusedBy}
            </Label>
          </g>
        );
      })}

      {/* The price, outlined from the first frame and filled when it is due. */}
      <rect
        x={78}
        y={456}
        width={1124}
        height={112}
        rx={11}
        fill={costs > 0.5 ? palette.surface : 'none'}
        stroke={palette.border}
        strokeWidth={1.4}
        strokeDasharray={costs > 0.5 ? undefined : '8 7'}
      />
      <Label
        x={96}
        y={478}
        size={14}
        weight={600}
        anchor="start"
        color={palette.textMuted}
        opacity={0.5 + 0.5 * costs}
      >
        {'What you operate, at 500 tenants'}
      </Label>
      {RUNGS.map((rung, i) => (
        <g key={rung.name} opacity={costs}>
          {rung.cost.map((line, j) => (
            <Label
              key={line}
              x={colX(i) + W / 2}
              y={508 + j * 21}
              size={15}
              weight={j === 0 ? 600 : 400}
              color={j === 0 ? palette.text : palette.textMuted}
            >
              {line}
            </Label>
          ))}
        </g>
      ))}
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 3 */

const NOISY_NOTE = [
  'One tenant takes the pool, and everybody else waits behind it.',
  'The global limit was never reached. It never asks which tenant filled the budget.',
  'Per-tenant allowances shed the tenant that went over, not the next arrival.',
] as const;

function NoisyScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const step = stepAt(frame, [0, 6.5, 13]);
  const tenants = [palette.client, palette.edge, palette.queue];
  const SHARE = [0.08, 0.84, 0.08];

  const BAR_X = 110;
  const BAR_W = 1060;

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 12} size={FONT.heading} color={palette.textMuted}>
        {'One pool, one bad neighbour'}
      </Label>

      {/* The shared resource. */}
      <Label x={BAR_X} y={142} size={16} weight={600} anchor="start" color={palette.textMuted}>
        {'The connection pool'}
      </Label>
      {SHARE.map((share, i) => {
        const before = SHARE.slice(0, i).reduce((a, b) => a + b, 0);
        return (
          <g key={i}>
            <rect
              x={BAR_X + BAR_W * before}
              y={158}
              width={BAR_W * share - 3}
              height={46}
              rx={5}
              fill={withAlpha(tenants[i] as string, i === 1 ? 0.45 : 0.3)}
              stroke={tenants[i] as string}
              strokeWidth={1.6}
            />
            <Label
              x={BAR_X + BAR_W * (before + share / 2)}
              y={182}
              size={15}
              weight={600}
              color={palette.text}
            >
              {i === 1 ? 'tenant 2, one unbounded export' : `t${i + 1}`}
            </Label>
          </g>
        );
      })}

      {/* Everyone else, waiting. */}
      <Label x={BAR_X} y={240} size={16} anchor="start" color={palette.textMuted}>
        {'Queued behind it'}
      </Label>
      {Array.from({ length: 22 }, (_, i) => (
        <rect
          key={i}
          x={BAR_X + 190 + i * 26}
          y={228}
          width={18}
          height={24}
          rx={3}
          fill={withAlpha((i % 2 === 0 ? palette.client : palette.queue) as string, 0.5)}
          stroke={i % 2 === 0 ? palette.client : palette.queue}
          strokeWidth={1.1}
          opacity={step === 0 ? 1 : 0.4}
        />
      ))}

      {/* A global limit, which is the wrong instrument. */}
      <g opacity={step === 1 ? 1 : 0.3}>
        <line
          x1={BAR_X}
          y1={296}
          x2={BAR_X + BAR_W}
          y2={296}
          stroke={palette.warn}
          strokeWidth={2}
        />
        <Label x={BAR_X} y={282} size={16} weight={600} anchor="start" color={palette.warn}>
          {'Global rate limit: 2,000 requests per second'}
        </Label>
        <Label x={BAR_X + BAR_W} y={282} size={15} anchor="end" color={palette.warn}>
          {'never reached'}
        </Label>
      </g>

      {/* Per-tenant allowances. */}
      <Label
        x={BAR_X}
        y={340}
        size={16}
        weight={600}
        anchor="start"
        color={palette.textMuted}
        opacity={step === 2 ? 1 : 0.4}
      >
        {'Per-tenant allowances'}
      </Label>
      {[0, 1, 2].map((i) => {
        const y = 362 + i * 62;
        const used = [0.24, 1.0, 0.3][i] as number;
        const allowance = 0.33;
        const over = used > allowance;
        return (
          <g key={i} opacity={step === 2 ? 1 : 0.35}>
            <Label x={BAR_X} y={y + 22} size={15} anchor="start" color={palette.text}>
              {`tenant ${i + 1}`}
            </Label>
            <rect
              x={BAR_X + 96}
              y={y}
              width={BAR_W - 96}
              height={42}
              rx={5}
              fill="none"
              stroke={palette.border}
              strokeWidth={1.2}
            />
            <rect
              x={BAR_X + 96}
              y={y}
              width={(BAR_W - 96) * Math.min(used, allowance)}
              height={42}
              rx={5}
              fill={withAlpha(tenants[i] as string, 0.42)}
            />
            {over ? (
              <g>
                <rect
                  x={BAR_X + 96 + (BAR_W - 96) * allowance}
                  y={y}
                  width={(BAR_W - 96) * (used - allowance)}
                  height={42}
                  rx={5}
                  fill={withAlpha(palette.danger, 0.2)}
                  stroke={palette.danger}
                  strokeWidth={1.6}
                  strokeDasharray="6 5"
                />
                <Label
                  x={BAR_X + 96 + (BAR_W - 96) * ((used + allowance) / 2)}
                  y={y + 22}
                  size={15}
                  weight={600}
                  color={palette.danger}
                >
                  {'shed or queued here, and only here'}
                </Label>
              </g>
            ) : null}
            <line
              x1={BAR_X + 96 + (BAR_W - 96) * allowance}
              y1={y - 5}
              x2={BAR_X + 96 + (BAR_W - 96) * allowance}
              y2={y + 47}
              stroke={palette.ok}
              strokeWidth={2}
            />
          </g>
        );
      })}

      <Label x={CONTENT.centreX} y={566} size={19} color={palette.text}>
        {NOISY_NOTE[step] as string}
      </Label>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 4 */

const GATES = [
  {
    where: 'At the edge',
    body: 'The tenant comes from the authenticated principal, never from a request parameter.',
  },
  {
    where: 'In request context',
    body: 'The data layer reads it for itself, so a query with no tenant is not expressible.',
  },
  {
    where: 'In the database',
    body: 'Row-level security applies the predicate whether or not the caller remembered.',
  },
  {
    where: 'In the test suite',
    body: 'Two tenants of data present; every repository method fails if a row crosses.',
  },
] as const;

function StructuralScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const step = stepAt(frame, [0, 6.5, 13]);
  const lit = (i: number) => (step === 2 ? i >= 2 : step === i);

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 12} size={FONT.heading} color={palette.textMuted}>
        {'Make the bad query impossible to write'}
      </Label>

      <Arrow
        from={{ x: 142, y: 124 }}
        to={{ x: 142, y: 540 }}
        color={palette.textMuted}
        width={2}
        opacity={0.7}
      />
      <Label x={120} y={120} size={15} anchor="end" color={palette.textMuted}>
        {'one request'}
      </Label>

      {GATES.map((gate, i) => {
        const y = 118 + i * 104;
        const on = lit(i);
        return (
          <g key={gate.where} opacity={on ? 1 : 0.46}>
            <rect
              x={176}
              y={y}
              width={1014}
              height={84}
              rx={11}
              fill={on ? withAlpha(palette.accent, 0.1) : palette.surface}
              stroke={on ? palette.accent : palette.border}
              strokeWidth={on ? 2 : 1.4}
            />
            <circle
              cx={142}
              cy={y + 42}
              r={11}
              fill={on ? palette.accent : palette.surfaceAlt}
              stroke={on ? palette.accent : palette.border}
              strokeWidth={1.8}
            />
            <Label
              x={204}
              y={y + 32}
              size={21}
              weight={700}
              anchor="start"
              color={on ? palette.accent : palette.text}
            >
              {gate.where}
            </Label>
            <Label x={204} y={y + 62} size={18} anchor="start" color={palette.text}>
              {gate.body}
            </Label>
          </g>
        );
      })}

      <Label x={683} y={566} size={19} color={palette.textMuted}>
        {
          'A rule every path goes through holds. A rule kept by convention holds until a new path appears.'
        }
      </Label>
    </Stage>
  );
}

/* ------------------------------------------------------------------ scene 5 */

function MoveScene() {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const step = stepAt(frame, [0, 6.5, 12.5]);
  const closing = beat(frame, 12.5, 0.3, 18);
  const tenants = [palette.client, palette.edge, palette.queue, palette.cache];

  const pair = (x: number, colour: string, opacity = 1) => (
    <g opacity={opacity}>
      <rect
        x={x}
        y={292}
        width={88}
        height={34}
        rx={5}
        fill={withAlpha(palette.compute, 0.16)}
        stroke={palette.compute}
        strokeWidth={1.3}
      />
      <rect
        x={x}
        y={336}
        width={88}
        height={42}
        rx={5}
        fill={withAlpha(colour, 0.18)}
        stroke={colour}
        strokeWidth={1.4}
      />
    </g>
  );

  return (
    <Stage width={WIDTH} height={HEIGHT} background={false}>
      <Label x={CONTENT.centreX} y={CONTENT.top + 12} size={FONT.heading} color={palette.textMuted}>
        {'Moving a tenant up the ladder'}
      </Label>

      {/* The lookup that makes the move a data change. */}
      <rect
        x={110}
        y={112}
        width={1060}
        height={76}
        rx={10}
        fill={palette.surface}
        stroke={step >= 1 ? palette.accent : palette.border}
        strokeWidth={step >= 1 ? 2 : 1.4}
      />
      <Label x={134} y={138} size={15} weight={600} anchor="start" color={palette.textMuted}>
        {'Routing lookup: tenant to location'}
      </Label>
      {['tenant 1 -> pool', 'tenant 3 -> pool', 'tenant 4 -> pool'].map((entry, i) => (
        <Label
          key={entry}
          x={134 + i * 268}
          y={168}
          size={17}
          anchor="start"
          color={palette.text}
          mono
        >
          {entry}
        </Label>
      ))}
      <Label
        x={938}
        y={168}
        size={17}
        anchor="start"
        color={step >= 1 ? palette.accent : palette.textMuted}
        mono
      >
        {step >= 1 ? 'tenant 2 -> silo' : 'tenant 2 -> pool'}
      </Label>

      {/* The two homes, built the same way on purpose. */}
      <Region x={110} y={236} width={500} height={166} color={palette.data} solid />
      <Label x={132} y={258} size={14} weight={600} anchor="start" color={palette.data}>
        {'The shared pool'}
      </Label>
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>{pair(136 + i * 112, tenants[i] as string, i === 1 && step >= 1 ? 0.3 : 1)}</g>
      ))}

      <Region x={670} y={236} width={500} height={166} color={palette.edge} solid />
      <Label x={692} y={258} size={14} weight={600} anchor="start" color={palette.edge}>
        {'A silo, same build, same migrations'}
      </Label>
      <g opacity={step >= 1 ? 1 : 0.3}>{pair(856, palette.edge)}</g>
      {step >= 1 ? null : (
        <rect
          x={856}
          y={292}
          width={88}
          height={86}
          rx={6}
          fill="none"
          stroke={palette.edge}
          strokeWidth={1.6}
          strokeDasharray="7 6"
        />
      )}

      <Arrow
        from={{ x: 340, y: 420 }}
        to={{ x: 890, y: 420 }}
        color={step >= 1 ? palette.accent : palette.textMuted}
        width={2}
        opacity={step >= 1 ? 1 : 0.4}
      />
      <Label
        x={CONTENT.centreX}
        y={446}
        size={17}
        color={step >= 1 ? palette.accent : palette.textMuted}
      >
        {'copy, catch up on changes, flip the lookup, keep the old copy readable'}
      </Label>

      <Label
        x={CONTENT.centreX}
        y={508}
        size={25}
        weight={600}
        color={palette.text}
        opacity={0.35 + 0.65 * closing}
      >
        {'Most products do not need the top of the ladder.'}
      </Label>
      <Label
        x={CONTENT.centreX}
        y={548}
        size={25}
        weight={600}
        color={palette.accent}
        opacity={0.25 + 0.75 * closing}
      >
        {'They need the bottom rung to be structurally safe.'}
      </Label>
    </Stage>
  );
}

export default function MultiTenancy() {
  return (
    <LessonVideo title={title} eyebrow="Security and Tenancy" cues={cues}>
      <Scene from={2.4} durationInSeconds={19.6} name="the-page">
        <BreachScene />
      </Scene>

      <Scene from={22} durationInSeconds={39} name="four-rungs">
        <LadderScene />
      </Scene>

      <Scene from={61} durationInSeconds={19.5} name="noisy-neighbour">
        <NoisyScene />
      </Scene>

      <Scene from={80.5} durationInSeconds={19.5} name="structural">
        <StructuralScene />
      </Scene>

      <Scene from={100} durationInSeconds={20.2} name="moving">
        <MoveScene />
      </Scene>
    </LessonVideo>
  );
}
