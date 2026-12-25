import type { Cue } from '../../lib/narration';

/** Timed captions for the Design a News Feed video. Seconds, in order,
 *  non-overlapping. Scene timings in index.tsx are keyed to these. */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 8,
    text: 'A feed is a join between who you follow and what they posted. The design is when you do it.',
  },
  {
    from: 8,
    to: 14,
    text: 'Three billion feed loads a day is thirty-five thousand a second, and a hundred thousand at peak.',
  },
  {
    from: 14,
    to: 20,
    text: 'Posts are three orders of magnitude rarer: about twelve hundred a second.',
  },
  {
    from: 20,
    to: 26,
    text: 'But two hundred followers each turns those into two hundred and forty thousand feed inserts a second.',
  },
  {
    from: 26,
    to: 33,
    text: 'Fan-out on write pays that, and buys a feed load that is one range read.',
  },
  {
    from: 33,
    to: 40,
    text: 'Fan-out on read pays nothing on the write, and makes every load a two-hundred-way merge.',
  },
  {
    from: 40,
    to: 47,
    text: 'Neither number is small. They are the same work, moved.',
  },
  {
    from: 47,
    to: 54,
    text: 'Then an account with fifty million followers posts once.',
  },
  {
    from: 54,
    to: 61,
    text: 'Fifty million inserts from one button. Landing in five seconds means ten million a second.',
  },
  {
    from: 61,
    to: 68,
    text: 'That is several times the whole system\u2019s steady write rate, caused by one person.',
  },
  {
    from: 68,
    to: 75.5,
    text: 'So do not fan out the celebrities. Merge their posts at read time instead.',
  },
  {
    from: 75.5,
    to: 82,
    text: 'The hybrid is arithmetic, not cleverness. Pick the threshold where the two costs cross.',
  },
  {
    from: 82,
    to: 89,
    text: 'And keep ranking out of delivery. Delivery picks the candidates; ranking orders them.',
  },
  {
    from: 89,
    to: 95.5,
    text: 'Bake a score into the stored list and every ranking change rewrites four terabytes of feeds.',
  },
  {
    from: 95.5,
    to: 102,
    text: 'What is the largest fan-out one event can cause, and what happens in the seconds after?',
  },
];
