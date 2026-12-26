import type { Cue } from '../../lib/narration';

/** Timed captions for the Cache-Aside, Write-Through, Write-Back video.
 *  Seconds, in order, non-overlapping. The scene timings in index.tsx are keyed
 *  to these, so changing a cue means checking the scene it belongs to. */
export const cues: Cue[] = [
  { from: 2.4, to: 7.5, text: 'Every way of placing a cache answers the same two questions.' },
  {
    from: 7.5,
    to: 13.5,
    text: 'On a miss, who goes to the origin — the application, or the cache itself?',
  },
  {
    from: 13.5,
    to: 20.0,
    text: 'And on a write, what is written first, and when is the caller told it succeeded?',
  },
  { from: 20.0, to: 25.5, text: 'Five named answers. The boxes never change; only the sequence.' },
  {
    from: 25.5,
    to: 32.0,
    text: 'Cache-aside: the application looks, misses, reads the origin, and stores the answer itself.',
  },
  {
    from: 32.0,
    to: 38.5,
    text: 'On a write it updates the origin and deletes the key, rather than overwriting it.',
  },
  {
    from: 38.5,
    to: 45.0,
    text: 'Read-through moves the fetch inside the cache, so the application talks to one thing.',
  },
  {
    from: 45.0,
    to: 51.5,
    text: 'Write-through writes the cache, which writes the origin, and acknowledges after both.',
  },
  {
    from: 51.5,
    to: 58.5,
    text: 'Write-back acknowledges as soon as the cache holds it, and flushes to the origin later.',
  },
  {
    from: 58.5,
    to: 65.0,
    text: 'That is the one that can lose an acknowledged write, if the cache dies before the flush.',
  },
  {
    from: 65.0,
    to: 71.5,
    text: 'Write-around skips the cache, so data written once and rarely read evicts nothing.',
  },
  {
    from: 71.5,
    to: 78.0,
    text: 'Match it to the traffic: reads to cache-aside, many writes on few keys to write-back.',
  },
  { from: 78.0, to: 84.5, text: 'Cache-aside is still the default, and it is the one that races.' },
  {
    from: 84.5,
    to: 91.0,
    text: 'It wins because it asks nothing of the cache, and degrades to merely slower.',
  },
  {
    from: 91.0,
    to: 97.5,
    text: 'So ask of any cache: what happens on a miss, and what happens on a write?',
  },
];
