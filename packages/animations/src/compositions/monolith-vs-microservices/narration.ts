import type { Cue } from '../../lib/narration';

/**
 * Timed captions for the Monolith, Modular Monolith, Microservices video.
 * Seconds, in order, non-overlapping. Scene boundaries are keyed to these.
 */
export const cues: Cue[] = [
  { from: 2.4, to: 7.6, text: 'Six teams, one repository, one deploy. A change is ready on Tuesday.' },
  { from: 7.6, to: 13.0, text: 'It ships on Thursday, with everything else that merged this week.' },
  {
    from: 13.0,
    to: 20.0,
    text: 'Thursday is rolled back, for a change nobody on the shipping team has read.',
  },
  {
    from: 20.0,
    to: 26.0,
    text: 'A service boundary buys three things. The first is an independent deploy.',
  },
  { from: 26.0, to: 32.0, text: 'The second is scaling one capability without scaling the rest.' },
  {
    from: 32.0,
    to: 38.0,
    text: 'The third is a licence to survive a failure. A licence, not the thing itself.',
  },
  {
    from: 38.0,
    to: 44.0,
    text: 'In one process, four modules share a store and anything can read any table.',
  },
  {
    from: 44.0,
    to: 50.0,
    text: 'A modular monolith keeps the single deploy and enforces the boundaries inside it.',
  },
  {
    from: 50.0,
    to: 56.0,
    text: 'Splitting buys the independence, and turns every call into a network call.',
  },
  {
    from: 56.0,
    to: 62.0,
    text: 'Eight components at 99.95 percent each is three hours a month, not forty minutes.',
  },
  { from: 62.0, to: 68.0, text: 'So where do the boundaries go? Not down the list of nouns.' },
  { from: 68.0, to: 74.0, text: 'One service per entity means no service can answer anything alone.' },
  {
    from: 74.0,
    to: 80.0,
    text: 'Follow the data. What must two sides never need to read inside one transaction?',
  },
  {
    from: 80.0,
    to: 86.0,
    text: 'And follow the teams, because a boundary both sides want is cheap to keep.',
  },
  {
    from: 86.0,
    to: 92.0,
    text: 'Modularise first. Split when teams are blocked and you can name the data that moves.',
  },
  { from: 92.0, to: 97.8, text: 'Then ask it of every boundary you are about to draw.' },
];
