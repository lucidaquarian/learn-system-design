import type { Cue } from '../../lib/narration';

/** Timed captions for the A Framework for Any Design Question video. Seconds, in
 *  order, non-overlapping. The scene timings in index.tsx are keyed to these, so
 *  changing a cue means checking the scene it belongs to. */
export const cues: Cue[] = [
  { from: 2.4, to: 7.2, text: 'An open design question is not a knowledge test. It is an ordering problem.' },
  {
    from: 7.2,
    to: 12.5,
    text: 'Six phases: requirements, estimation, high-level design, deep dives, bottlenecks, evolution.',
  },
  { from: 12.5, to: 18, text: 'Each one consumes what the phase before it produced.' },
  {
    from: 18,
    to: 24,
    text: 'You cannot pick a partition key before you have an estimate, or find a bottleneck in a design you have not drawn.',
  },
  {
    from: 24,
    to: 30,
    text: 'A quarter of the time goes on the drawing. A third goes on the deep dives.',
  },
  { from: 30, to: 36, text: 'Start with requirements, and separate the two kinds.' },
  {
    from: 36,
    to: 42,
    text: 'Functional requirements say what the system does. Every one of them fits on one machine.',
  },
  {
    from: 42,
    to: 48.5,
    text: 'Non-functional requirements say how fast, how many, how available. Those decide the architecture.',
  },
  {
    from: 48.5,
    to: 55,
    text: 'Propose the numbers rather than asking for them. A guess gets corrected; a question gets a shrug.',
  },
  {
    from: 55,
    to: 61,
    text: 'Then three figures: writes at peak, reads at peak, and storage after retention.',
  },
  { from: 61, to: 67.5, text: 'Each one arrives with its consequence attached, or it is just arithmetic.' },
  {
    from: 67.5,
    to: 73.5,
    text: 'Deep dive two or three mechanisms, chosen where the requirements are won or lost.',
  },
  {
    from: 73.5,
    to: 80,
    text: 'Name what you are not designing. Said out loud it is judgement; left silent it is an omission.',
  },
  { from: 80, to: 86.5, text: 'If you disagree, settle the criterion first and the option follows.' },
  { from: 86.5, to: 93, text: 'And find your own bottleneck before anyone asks you to.' },
  {
    from: 93,
    to: 99,
    text: 'Every decision should come from a requirement that arrived before it.',
  },
];
