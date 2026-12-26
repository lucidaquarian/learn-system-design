import type { Cue } from '../../lib/narration';

/** Timed captions for the Stampedes, Thundering Herds, and Request Coalescing
 *  video. Seconds, in order, non-overlapping. The scene timings in index.tsx
 *  are keyed to these, so changing a cue means checking the scene it belongs to. */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 8.0,
    text: 'One key. Ten thousand requests a second want it, and the origin sees none of them.',
  },
  { from: 8.0, to: 14.0, text: 'Then the entry expires, and the next request has to go and get it.' },
  {
    from: 14.0,
    to: 20.0,
    text: 'That fetch takes half a second. Five thousand more requests arrive, miss, and go too.',
  },
  {
    from: 20.0,
    to: 26.0,
    text: 'An origin handling two requests a second is handed five thousand in half a second.',
  },
  { from: 26.0, to: 32.5, text: 'Here is that spike, and the four things people do about it.' },
  {
    from: 32.5,
    to: 39.0,
    text: 'Coalescing: the first miss fetches and the rest wait on it. Four hundred fetches become sixteen.',
  },
  {
    from: 39.0,
    to: 45.0,
    text: 'But the same four hundred requests still wait. It saves the origin, not the reader.',
  },
  {
    from: 45.0,
    to: 51.0,
    text: 'Jitter spreads the expiries, so the keys stop coming due all at the same instant.',
  },
  { from: 51.0, to: 57.0, text: 'Use both, and the spike becomes a ripple.' },
  {
    from: 57.0,
    to: 63.5,
    text: 'Refresh ahead of expiry, serving the old value meanwhile, and nobody waits at all.',
  },
  { from: 63.5, to: 70.0, text: 'None of that helps when the cache starts out empty.' },
  {
    from: 70.0,
    to: 76.5,
    text: 'A restart, a failover, a changed key format: the hit rate goes to zero and the origin takes everything.',
  },
  {
    from: 76.5,
    to: 83.0,
    text: 'Warm it before it takes traffic, ramp it in, and bound the concurrent fetches.',
  },
  {
    from: 83.0,
    to: 89.5,
    text: 'Ask of your hottest key: what happens in the half second after it disappears?',
  },
];
