import type { Cue } from '../../lib/narration';

/** Timed captions for the Caching and Limiting What You Cannot Count video.
 *  Seconds, in order, non-overlapping. The scene timings in index.tsx are keyed
 *  to these, so changing a cue means checking the scene it belongs to. */
export const cues: Cue[] = [
  { from: 2.4, to: 8.5, text: 'A cache here saves seconds and money, not microseconds.' },
  { from: 8.5, to: 15.0, text: 'Start with exact keys. Real traffic repeats more than it feels.' },
  {
    from: 15.0,
    to: 22.0,
    text: 'The key is the whole prompt, the model, its version, and the parameters.',
  },
  { from: 22.0, to: 28.5, text: 'A semantic cache hits on similar instead of equal.' },
  { from: 28.5, to: 35.0, text: 'That raises the hit rate, and introduces a new failure.' },
  {
    from: 35.0,
    to: 42.0,
    text: 'Two questions a hair apart in the space can have opposite answers.',
  },
  { from: 42.0, to: 48.0, text: 'Every other cache fails by being slow. This one fails by being wrong.' },
  { from: 48.0, to: 54.0, text: 'Prefix reuse is the cheaper win, and it cannot be wrong.' },
  { from: 54.0, to: 60.0, text: 'It only works on an exact prefix, so the stable part goes first.' },
  { from: 60.0, to: 66.0, text: 'Now the limits. Counting requests counts the wrong thing.' },
  { from: 66.0, to: 72.0, text: 'One long prompt costs what a thousand short ones cost.' },
  { from: 72.0, to: 78.5, text: 'So the bucket refills in tokens, with a spend cap behind it.' },
  { from: 78.5, to: 85.0, text: 'You cannot know the cost in advance, so admit on an estimate.' },
  {
    from: 85.0,
    to: 91.0,
    text: 'And enforce per tenant. A global ceiling protects the provider, not your customers.',
  },
  {
    from: 91.0,
    to: 97.5,
    text: 'Shed load to protect latency. Degrade to protect the budget.',
  },
];
