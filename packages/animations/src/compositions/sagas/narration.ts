import type { Cue } from '../../lib/narration';

/**
 * Timed captions for the sagas video. Seconds, in order, non-overlapping.
 * The scene timings in index.tsx are keyed to these.
 */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 8.0,
    text: 'Book a trip and you touch four services, each with its own database.',
  },
  { from: 8.0, to: 14.0, text: 'You would like all four to happen, or none of them to.' },
  {
    from: 14.0,
    to: 20.5,
    text: 'Two-phase commit would give you that, and hold locks in four systems to do it.',
  },
  {
    from: 20.5,
    to: 26.0,
    text: 'A saga gives up atomicity instead, and keeps the outcome.',
  },
  {
    from: 26.0,
    to: 32.5,
    text: 'Each step is its own local transaction, committed and visible straight away.',
  },
  {
    from: 32.5,
    to: 39.0,
    text: 'The third step fails. There is nothing to roll back - the first two already happened.',
  },
  {
    from: 39.0,
    to: 45.5,
    text: 'So run compensations backwards. A refund is a new transaction, not an undo.',
  },
  {
    from: 45.5,
    to: 52.0,
    text: 'The statement shows a charge and a refund. A rollback would have shown neither.',
  },
  {
    from: 52.0,
    to: 58.0,
    text: 'So order the steps by reversibility, and put what you cannot undo last.',
  },
  {
    from: 58.0,
    to: 64.5,
    text: 'Choreography: each service listens and emits. Nothing central, and no saga anywhere.',
  },
  {
    from: 64.5,
    to: 71.0,
    text: 'Orchestration: one coordinator holds the sequence, and you can ask where a booking got to.',
  },
  {
    from: 71.0,
    to: 77.5,
    text: 'While it runs, the seat is held, the card is charged, and there is no hotel.',
  },
  {
    from: 77.5,
    to: 84.0,
    text: 'A customer can see that. So decide what to call it, because confirmed is a lie.',
  },
  {
    from: 84.0,
    to: 90.5,
    text: 'And if the refund itself fails, there is no compensation for a compensation.',
  },
  {
    from: 90.5,
    to: 97.0,
    text: 'Ask where a saga that cannot finish goes, and who looks at it.',
  },
];
