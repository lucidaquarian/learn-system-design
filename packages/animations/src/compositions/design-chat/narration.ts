import type { Cue } from '../../lib/narration';

/** Timed captions for the Design a Chat System video. Seconds, in order,
 *  non-overlapping. Scene timings in index.tsx are keyed to these. */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 8,
    text: 'Every design so far was request and response. Here a message arrives for someone who did not ask.',
  },
  {
    from: 8,
    to: 14,
    text: 'Ten million concurrent sockets, at a hundred thousand per server, is about a hundred connection servers.',
  },
  {
    from: 14,
    to: 20.5,
    text: 'The message rate would fit on ten machines. You are sizing against sockets, not messages.',
  },
  {
    from: 20.5,
    to: 27,
    text: 'So split the tiers. Connections hold no durable state; the message tier holds everything.',
  },
  {
    from: 27,
    to: 33.5,
    text: 'To deliver to Ana, you first have to know which server is holding Ana\u2019s socket.',
  },
  {
    from: 33.5,
    to: 40,
    text: 'That is the session registry: user to connection server, written on connect, expiring on its own.',
  },
  {
    from: 40,
    to: 46.5,
    text: 'If nobody is connected, store the message and notify out of band.',
  },
  {
    from: 46.5,
    to: 53,
    text: 'Every message carries a sequence number, assigned per conversation by the shard that owns it.',
  },
  {
    from: 53,
    to: 60,
    text: 'So reconnecting is one question: give me everything above the number I already hold.',
  },
  {
    from: 60,
    to: 66.5,
    text: 'A small group is delivered eagerly. One send becomes a few hundred cheap frames.',
  },
  {
    from: 66.5,
    to: 73.5,
    text: 'A hundred-thousand-member channel is not. Write once, and tell clients the conversation advanced.',
  },
  {
    from: 73.5,
    to: 80,
    text: 'They already know how to read the range they are missing. That is the reconnect protocol again.',
  },
  {
    from: 80,
    to: 86.5,
    text: 'Receipts are a cursor per conversation, not a flag per message.',
  },
  {
    from: 86.5,
    to: 94,
    text: 'Presence is the expensive one. A flapping train connection can publish a thousand changes a minute.',
  },
  {
    from: 94,
    to: 100.5,
    text: 'Where is the recipient, who knows that, and what happens while nobody does?',
  },
];
