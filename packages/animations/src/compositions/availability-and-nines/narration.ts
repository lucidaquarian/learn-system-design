import type { Cue } from '../../lib/narration';

/**
 * Timed captions for Availability and the Nines. Seconds, in order,
 * non-overlapping. The budget scene steps one target per cue between 16s and
 * 38s; moving a cue there means moving a beat in TARGET_BEATS.
 */
export const cues: Cue[] = [
  { from: 2.4, to: 7.5, text: 'It needs four nines, someone says, and everybody nods.' },
  { from: 7.5, to: 12.0, text: 'Four nines is fifty-two minutes of downtime a year.' },
  { from: 12.0, to: 16.0, text: 'That covers one bad deploy. It does not cover two.' },
  { from: 16.0, to: 21.5, text: 'Two nines is about three and a half days a year.' },
  {
    from: 21.5,
    to: 27.0,
    text: 'Three nines is about nine hours, or forty-three minutes a month.',
  },
  { from: 27.0, to: 32.5, text: 'Four nines is fifty-two minutes for the whole year.' },
  {
    from: 32.5,
    to: 38.0,
    text: 'Five nines is five minutes, which is less than most teams take to notice.',
  },
  {
    from: 38.0,
    to: 44.0,
    text: 'Now chain five components, each available ninety-nine point nine per cent of the time.',
  },
  {
    from: 44.0,
    to: 50.0,
    text: 'The path needs all five, so the availabilities multiply down to ninety-nine point five.',
  },
  { from: 50.0, to: 56.0, text: 'Put two side by side instead, and the arithmetic inverts.' },
  {
    from: 56.0,
    to: 62.0,
    text: 'Which is wrong, unless the two failures are genuinely independent.',
  },
  { from: 62.0, to: 68.5, text: 'Each nine removes ninety per cent of the downtime that is left.' },
  {
    from: 68.5,
    to: 75.0,
    text: 'The first nine fixes the obvious. The last one buys unattended failover.',
  },
  {
    from: 75.0,
    to: 82.0,
    text: 'So the right target is rarely the highest one. Price it instead.',
  },
  { from: 82.0, to: 88.5, text: 'And answering is not the same thing as answering correctly.' },
];
