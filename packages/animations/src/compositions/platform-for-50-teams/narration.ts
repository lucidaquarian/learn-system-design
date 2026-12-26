import type { Cue } from '../../lib/narration';

/** Timed captions for the Design a Platform for 50 Teams video. Seconds, in
 *  order, non-overlapping. Scene timings in index.tsx are keyed to these. */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 8.0,
    text: 'Fifty teams, four hundred and twenty engineers, and eleven ways to get code into production.',
  },
  {
    from: 8.0,
    to: 14.0,
    text: 'There will be no mandate. Teams move if the platform is better, and not otherwise.',
  },
  {
    from: 14.0,
    to: 20.0,
    text: 'So it is not competing with chaos. It is competing, fifty times, with something that works.',
  },
  {
    from: 20.0,
    to: 25.4,
    text: 'The bar: better than what this team already has, by enough to repay switching, within a quarter.',
  },
  {
    from: 25.4,
    to: 31.0,
    text: 'Which makes coverage beat elegance, and makes the switching cost the number to attack.',
  },
  {
    from: 31.0,
    to: 37.0,
    text: 'And it makes reversibility a feature. Nobody makes a commitment to a version one.',
  },
  {
    from: 37.0,
    to: 43.0,
    text: 'Day one, then, is narrower than you want: build, deploy, promotion and secrets.',
  },
  {
    from: 43.0,
    to: 48.4,
    text: 'Not a runtime, a mesh or a framework. Each raises adoption from an afternoon to a quarter.',
  },
  {
    from: 48.4,
    to: 54.0,
    text: 'Now the half most plans skip. Fifty teams on one build farm is a multi-tenant system.',
  },
  {
    from: 54.0,
    to: 60.0,
    text: 'One monorepo fanning out to four hundred jobs starves the other forty-nine.',
  },
  {
    from: 60.0,
    to: 66.0,
    text: 'Quotas, fair queueing, a published capacity model, and rings for the platform\u2019s own releases.',
  },
  {
    from: 66.0,
    to: 70.4,
    text: 'And settle now which failures are the tenant\u2019s and which are yours.',
  },
  {
    from: 70.4,
    to: 76.0,
    text: 'Migrate by cohort: new services by default, the teams in pain by hand, the rest left alone.',
  },
  {
    from: 76.0,
    to: 84.4,
    text: 'Then say what a team that never moves does not get. An unwritten second tier reads as punishment.',
  },
  {
    from: 84.4,
    to: 91.6,
    text: 'And watch for the platform team quietly becoming the deploy team.',
  },
];
