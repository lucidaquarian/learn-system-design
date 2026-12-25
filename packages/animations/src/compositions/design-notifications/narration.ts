import type { Cue } from '../../lib/narration';

/** Timed captions for the Design a Notification Service video. Seconds, in
 *  order, non-overlapping. Scene timings in index.tsx are keyed to these. */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 8.5,
    text: 'A notification service is unusual in one way: the last hop is not yours.',
  },
  {
    from: 8.5,
    to: 15,
    text: 'Five stages. A trigger names the user and the category, and never the channel.',
  },
  {
    from: 15,
    to: 21.5,
    text: 'Resolve looks up preferences, channels, addresses and quiet hours, and decides how many messages this becomes.',
  },
  {
    from: 21.5,
    to: 28,
    text: 'Template renders each channel deterministically, so a retry produces an identical message.',
  },
  {
    from: 28,
    to: 35,
    text: 'Then one queue per provider, because a slow mail provider must not block push.',
  },
  {
    from: 35,
    to: 41.5,
    text: 'Keeping resolve out of the trigger is what stops any product team bypassing a preference.',
  },
  {
    from: 41.5,
    to: 48,
    text: 'Three mechanisms stop you flooding someone, and they do different jobs.',
  },
  {
    from: 48,
    to: 54.5,
    text: 'Deduplication is correctness. The same event must not send twice.',
  },
  {
    from: 54.5,
    to: 61,
    text: 'Batching is attention: five buzzes become one line. Digesting is volume, over hours.',
  },
  {
    from: 61,
    to: 68,
    text: 'Priority decides which apply. A login code is deduplicated and never batched.',
  },
  {
    from: 68,
    to: 75,
    text: 'The provider fails in three ways, and each needs a different answer.',
  },
  {
    from: 75,
    to: 81.5,
    text: 'Retry the transient ones with backoff. Never retry a hard bounce; update state instead.',
  },
  {
    from: 81.5,
    to: 88.5,
    text: 'Slow is the dangerous one. It eats your workers while appearing to work.',
  },
  {
    from: 88.5,
    to: 95.5,
    text: 'And delivered from a provider means accepted by the provider. The real receipt arrives minutes later.',
  },
  {
    from: 95.5,
    to: 102,
    text: 'So ask what their acknowledgement means, and what is true if it never arrives.',
  },
];
