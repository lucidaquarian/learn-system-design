import type { Cue } from '../../lib/narration';

/**
 * Timed captions for Scaling Up vs Scaling Out. Seconds, in order,
 * non-overlapping. The simulation scene steps its beats between 50s and 68s;
 * moving a cue there means moving the matching entry in SIM_BEATS.
 */
export const cues: Cue[] = [
  { from: 2.4, to: 7.0, text: 'Your system fell over, and there are two directions out of it.' },
  {
    from: 7.0,
    to: 11.5,
    text: 'A bigger machine, or more machines. Not the same kind of decision.',
  },
  {
    from: 11.5,
    to: 16.0,
    text: 'One is a dropdown and a restart. The other changes how the system is built.',
  },
  {
    from: 16.0,
    to: 21.5,
    text: 'A bigger machine changes no code, which is worth more than it sounds.',
  },
  { from: 21.5, to: 27.5, text: 'But doubling a machine rarely doubles throughput.' },
  {
    from: 27.5,
    to: 34.0,
    text: 'And there is a largest machine. After that there is nowhere to go.',
  },
  { from: 34.0, to: 39.5, text: 'More machines has no ceiling. It charges admission instead.' },
  {
    from: 39.5,
    to: 44.5,
    text: 'Statelessness: nothing that matters can live in the memory of one instance.',
  },
  {
    from: 44.5,
    to: 50.0,
    text: 'Partitioning, and coordination: who is healthy, who owns what, who leads.',
  },
  {
    from: 50.0,
    to: 56.0,
    text: 'A bigger machine holds a fixed ceiling, and drops everything above it.',
  },
  { from: 56.0, to: 62.0, text: 'A fleet follows demand in steps, but only after it notices.' },
  {
    from: 62.0,
    to: 68.0,
    text: 'A fleet that reacts too slowly is a bigger machine with extra steps.',
  },
  {
    from: 68.0,
    to: 74.0,
    text: 'Two cost curves: one gentle and then vertical, one a big step and then flat.',
  },
  {
    from: 74.0,
    to: 82.0,
    text: 'Below the crossing, up is cheaper. Above it, up is impossible at any price.',
  },
  {
    from: 82.0,
    to: 88.5,
    text: 'So ask first whether this load is real work, or work the system does to itself.',
  },
];
