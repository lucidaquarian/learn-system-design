import type { Cue } from '../../lib/narration';

/** Timed captions for the Browser, CDN, App, and DB Cache Tiers video.
 *  Seconds, in order, non-overlapping. The scene timings in index.tsx are keyed
 *  to these, so changing a cue means checking the scene it belongs to. */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 8.5,
    text: 'The same object is usually cached four or five times over between the disk and the user.',
  },
  {
    from: 8.5,
    to: 15.0,
    text: 'Each copy sits further out: faster to serve, and further from your control.',
  },
  { from: 15.0, to: 21.5, text: 'The buffer pool and your own cache are yours. You can delete from them.' },
  {
    from: 21.5,
    to: 28.0,
    text: 'The gateway and the content delivery network take a purge request. The browser takes nothing.',
  },
  { from: 28.0, to: 34.5, text: 'Four tiers, four expiries, chosen by four people who never met.' },
  {
    from: 34.5,
    to: 41.0,
    text: 'The worst case is not the longest of them, because each tier refills from the one behind it.',
  },
  {
    from: 41.0,
    to: 47.0,
    text: 'The edge takes a copy already two hundred and ninety seconds old and calls it fresh for six hundred more.',
  },
  { from: 47.0, to: 53.5, text: 'Chain the tiers and the ages add. Shorten the expiries as you move outward.' },
  { from: 53.5, to: 60.0, text: 'Invalidation gets harder with every hop outward, and at the browser it stops.' },
  { from: 60.0, to: 66.5, text: 'So anything you cannot invalidate, you version. A new build, a new filename.' },
  {
    from: 66.5,
    to: 73.0,
    text: 'Which leaves one document that cannot be versioned: the page that names the others.',
  },
  { from: 73.0, to: 79.5, text: 'When something is stale, locate the tier before you fix it. Work from the outside in.' },
  { from: 79.5, to: 86.0, text: 'An age of four hundred and twelve rules out every tier behind that one.' },
  { from: 86.0, to: 92.5, text: 'Keep those headers on in production, and put the record version in the body.' },
  {
    from: 92.5,
    to: 99.0,
    text: 'For one object in your system: how many copies exist, and how old can the oldest be?',
  },
];
