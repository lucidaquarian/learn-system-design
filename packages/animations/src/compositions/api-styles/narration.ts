import type { Cue } from '../../lib/narration';

/** Timed captions for the REST, RPC, and GraphQL video. Seconds, in order, non-overlapping.
 *  Total run time must land between 45 and 120 seconds.
 *
 *  The scene timings in index.tsx are keyed to these, so changing a cue means
 *  checking the scene it belongs to. */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 8.5,
    text: 'One backend. A partner team, a payments service, and a mobile app, all asking for an interface.',
  },
  {
    from: 8.5,
    to: 14.0,
    text: 'REST is made of nouns: resources with addresses, and a verb set you did not choose.',
  },
  {
    from: 14.0,
    to: 19.0,
    text: 'RPC is made of verbs: named procedures with typed arguments.',
  },
  {
    from: 19.0,
    to: 24.5,
    text: 'GraphQL is a query language, and the caller writes the shape of the response.',
  },
  {
    from: 24.5,
    to: 30.5,
    text: 'The mobile screen needs an order, its customer, and its line items.',
  },
  {
    from: 30.5,
    to: 37.0,
    text: 'Under REST that is three dependent round trips, and most of what comes back is discarded.',
  },
  {
    from: 37.0,
    to: 43.5,
    text: 'One GraphQL query asks for those four fields, and gets four fields, in one trip.',
  },
  {
    from: 43.5,
    to: 49.5,
    text: 'But every field is backed by a resolver, and a resolver fetches.',
  },
  {
    from: 49.5,
    to: 56.0,
    text: 'Fifty orders and their customers is one query for the orders and fifty more for the customers.',
  },
  {
    from: 56.0,
    to: 62.5,
    text: 'Batching collects them and fetches all fifty by id at once. Two queries, not fifty-one.',
  },
  { from: 62.5, to: 68.0, text: 'So choose by caller, not by taste.' },
  {
    from: 68.0,
    to: 74.0,
    text: 'A public API wants REST, because every HTTP client already works and responses cache.',
  },
  {
    from: 74.0,
    to: 80.5,
    text: 'Service to service wants a checked contract. A mobile client wants fewer round trips.',
  },
  {
    from: 80.5,
    to: 87.0,
    text: 'Ask who the caller is, and what they cannot change.',
  },
];
