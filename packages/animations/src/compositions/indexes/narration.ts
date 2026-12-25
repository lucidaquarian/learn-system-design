import type { Cue } from '../../lib/narration';

/** Timed captions for the Indexes video. Seconds, in order, non-overlapping.
 *  The scene boundaries in index.tsx are keyed to these. */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 8.0,
    text: 'A table holds its rows in whatever order they arrived. A filter has to look at all of them.',
  },
  {
    from: 8.0,
    to: 13.5,
    text: 'An index is a second structure, kept sorted, so finding a value is a search.',
  },
  {
    from: 13.5,
    to: 20.0,
    text: 'It costs a write on every insert, space on disk, and it only helps queries it matches.',
  },
  {
    from: 20.0,
    to: 26.5,
    text: 'A B-tree is pages of keys. Three or four levels cover an enormous table.',
  },
  {
    from: 26.5,
    to: 32.5,
    text: 'A lookup reads one page per level, and that stays true however large the table gets.',
  },
  {
    from: 32.5,
    to: 38.5,
    text: 'The leaves are linked in key order, so a range scan seeks once and then walks sideways.',
  },
  {
    from: 38.5,
    to: 45.0,
    text: 'A write finds its leaf and rewrites that whole page, in place, at a random offset.',
  },
  {
    from: 45.0,
    to: 51.5,
    text: 'An LSM tree inverts the trade. A write is an append to memory and to a log.',
  },
  {
    from: 51.5,
    to: 58.0,
    text: 'When memory fills, it is flushed whole to a file that is never modified again.',
  },
  { from: 58.0, to: 64.0, text: 'So a read may have to check every file, newest first.' },
  {
    from: 64.0,
    to: 70.0,
    text: 'A small filter on each file answers "definitely not here", and most reads skip it.',
  },
  {
    from: 70.0,
    to: 76.5,
    text: 'Compaction merges the files later. That is where the cheap write gets paid for.',
  },
  {
    from: 76.5,
    to: 83.0,
    text: 'A composite index is sorted by its first column, and then by the second inside it.',
  },
  {
    from: 83.0,
    to: 89.5,
    text: 'So it serves anything that starts at the left, and nothing that starts in the middle.',
  },
  {
    from: 89.5,
    to: 95.5,
    text: 'Ask which queries an index serves, and what every write to that table now costs.',
  },
];
