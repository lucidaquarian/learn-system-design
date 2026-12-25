import type { Cue } from '../../lib/narration';

/**
 * Timed captions for Finding the Single Point of Failure. Seconds, in order,
 * non-overlapping. Cues 7.0 to 22.0 each cover one box in the opening diagram;
 * moving one means moving the matching entry in COVERS.
 */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 7.0,
    text: 'Ask one question of every box: if this disappeared, what would still work?',
  },
  { from: 7.0, to: 12.0, text: 'Cover the load balancer, and nothing arrives at all.' },
  { from: 12.0, to: 17.0, text: 'Cover one application server, and the other two carry it.' },
  {
    from: 17.0,
    to: 22.0,
    text: 'Cover the cache: slower, still correct, if the database can take the load.',
  },
  { from: 22.0, to: 27.5, text: 'Cover the one primary, and every write in the system fails.' },
  { from: 27.5, to: 33.0, text: 'Then ask the question again at full load, rather than at idle.' },
  {
    from: 33.0,
    to: 38.5,
    text: 'Two instances at eighty per cent are two single points of failure.',
  },
  {
    from: 38.5,
    to: 44.0,
    text: 'And ask what promotes the survivor, and whether somebody has to be awake.',
  },
  {
    from: 44.0,
    to: 50.0,
    text: 'The dangerous ones are not boxes. They are what every box shares.',
  },
  {
    from: 50.0,
    to: 56.5,
    text: 'A config store, a DNS record, a certificate, a deploy pipeline, one engineer.',
  },
  { from: 56.5, to: 63.0, text: 'Three replicas in one rack share a power feed and a switch.' },
  { from: 63.0, to: 69.0, text: 'Two instances running the same build share every bug in it.' },
  {
    from: 69.0,
    to: 75.0,
    text: 'So stop counting copies, and list what the copies have in common.',
  },
  { from: 75.0, to: 82.0, text: 'Not every single point of failure is worth removing. Price it.' },
  { from: 82.0, to: 88.5, text: 'What is never acceptable is not knowing which one you have.' },
];
