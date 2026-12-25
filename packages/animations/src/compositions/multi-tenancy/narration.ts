import type { Cue } from '../../lib/narration';

/** Timed captions for the Multi-Tenancy Isolation Models video. Seconds, in order,
 *  non-overlapping. Total run time must land between 45 and 120 seconds.
 *
 *  Scene boundaries in index.tsx are keyed to these. */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 9.0,
    text: 'A report page loads with the right logo at the top and the wrong invoices below it.',
  },
  {
    from: 9.0,
    to: 15.5,
    text: 'The query was correct in every way except one. It never said whose invoices.',
  },
  {
    from: 15.5,
    to: 22.0,
    text: 'So the question is not whether tenants are separated. It is which layer refuses that query.',
  },
  {
    from: 22.0,
    to: 28.5,
    text: 'At the bottom of the ladder, everything is shared and the application is the only guard.',
  },
  {
    from: 28.5,
    to: 35.0,
    text: 'One rung up, the database carries the predicate, so forgetting it is a bug, not a disclosure.',
  },
  {
    from: 35.0,
    to: 41.5,
    text: 'Then a database each, where the connection you opened is the boundary.',
  },
  {
    from: 41.5,
    to: 48.0,
    text: 'And at the top a cluster each: the only shape where a bad deploy reaches one customer.',
  },
  {
    from: 48.0,
    to: 54.5,
    text: 'Every rung up is paid for. Five hundred tenants pooled is one migration.',
  },
  {
    from: 54.5,
    to: 61.0,
    text: 'Five hundred databases is five hundred migrations that can each fail on their own.',
  },
  {
    from: 61.0,
    to: 67.5,
    text: 'Sharing compute also means sharing its bad days. One unbounded export, and everyone queues.',
  },
  {
    from: 67.5,
    to: 74.0,
    text: 'A global rate limit does not help: it never asks which tenant filled the budget.',
  },
  {
    from: 74.0,
    to: 80.5,
    text: 'Account for work per tenant, and shed the one that went over rather than the next arrival.',
  },
  {
    from: 80.5,
    to: 87.0,
    text: 'To make the bad query impossible, set the tenant once at the edge, from the authenticated caller.',
  },
  {
    from: 87.0,
    to: 93.5,
    text: 'Carry it in context the data layer reads, so a query with no tenant cannot be written.',
  },
  {
    from: 93.5,
    to: 100.0,
    text: 'Keep row-level security underneath, and a test that fails when a row crosses over.',
  },
  {
    from: 100.0,
    to: 106.5,
    text: 'Some tenants will outgrow their rung, so keep the shapes identical and the location a lookup.',
  },
  {
    from: 106.5,
    to: 113.0,
    text: 'Then moving one is a day of copying, not a quarter of rewriting.',
  },
  {
    from: 113.0,
    to: 119.0,
    text: 'Most products do not need the top of the ladder. They need the bottom rung to be safe.',
  },
];
