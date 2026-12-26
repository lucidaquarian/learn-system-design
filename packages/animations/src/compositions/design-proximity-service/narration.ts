import type { Cue } from '../../lib/narration';

/** Timed captions for the Design a Proximity Service video. Seconds, in order,
 *  non-overlapping. The scene timings in index.tsx are keyed to these. */
export const cues: Cue[] = [
  { from: 2.4, to: 8.0, text: 'A rider opens the app. Which drivers are within two kilometres?' },
  {
    from: 8.0,
    to: 13.5,
    text: 'A B-tree sorts along one line, so an index on latitude and longitude uses only the first.',
  },
  {
    from: 13.5,
    to: 20.0,
    text: 'The scan is a band four kilometres tall that wraps the entire planet.',
  },
  {
    from: 20.0,
    to: 25.5,
    text: 'So flatten the map onto a line that keeps neighbours near each other.',
  },
  {
    from: 25.5,
    to: 31.0,
    text: 'Interleave the bits of the two coordinates, and every prefix names a cell.',
  },
  {
    from: 31.0,
    to: 38.0,
    text: 'The query is a prefix match now - one contiguous run of an ordinary index.',
  },
  {
    from: 38.0,
    to: 43.5,
    text: 'Three schemes do that, and they differ in what they do to the query.',
  },
  {
    from: 43.5,
    to: 48.5,
    text: 'A geohash needs nothing but a string column. A quadtree splits where the data is dense.',
  },
  {
    from: 48.5,
    to: 54.0,
    text: 'S2 numbers cells along a Hilbert curve, so areas are even and a circle is covered tightly.',
  },
  {
    from: 54.0,
    to: 60.0,
    text: 'Every scheme has a boundary, and two points thirty metres apart can fall either side.',
  },
  {
    from: 60.0,
    to: 66.0,
    text: 'So scan the cell and its eight neighbours, sized so that nine of them cover the radius.',
  },
  {
    from: 66.0,
    to: 72.0,
    text: 'Then measure the real distance, because nine cells are a box and the question is a circle.',
  },
  {
    from: 72.0,
    to: 78.0,
    text: 'Fixed cells assume people are spread evenly. Manhattan and Montana disagree.',
  },
  {
    from: 78.0,
    to: 84.0,
    text: 'Vary the precision with density, and split the ranges that run hot.',
  },
  {
    from: 84.0,
    to: 91.0,
    text: 'And notice which number is largest: three million drivers reporting every four seconds.',
  },
  {
    from: 91.0,
    to: 97.0,
    text: 'A position is worthless in thirty seconds, so the serving grid is memory, written through slowly.',
  },
  {
    from: 97.0,
    to: 103.5,
    text: 'Ask how many cells the densest query touches, and how old an answer it may give.',
  },
];
