import type { Track } from '@course/content-schema';

export interface PlacementOption {
  id: string;
  text: string;
  /** Higher means more experience. Summed across answers to pick a track. */
  weight: number;
}

export interface PlacementQuestion {
  id: string;
  prompt: string;
  options: PlacementOption[];
}

/**
 * Six questions, each worth 0-3. The aim is to separate "has not built a
 * distributed system" from "has, and now needs to reason about trade-offs" —
 * not to test knowledge. Learners can override the result, and the override is
 * recorded so a later re-run does not quietly undo it.
 */
export const PLACEMENT_QUESTIONS: PlacementQuestion[] = [
  {
    id: 'q1',
    prompt: 'How would you describe your experience shipping backend services?',
    options: [
      { id: 'a', text: 'I have not deployed a service to production', weight: 0 },
      { id: 'b', text: 'I have deployed apps, mostly following a framework tutorial', weight: 1 },
      { id: 'c', text: 'I own services in production and handle their incidents', weight: 2 },
      { id: 'd', text: 'I set direction for several services across a team or org', weight: 3 },
    ],
  },
  {
    id: 'q2',
    prompt: 'A page is slow. What is your first move?',
    options: [
      { id: 'a', text: 'I am not sure where I would start', weight: 0 },
      { id: 'b', text: 'Add logging and re-run it', weight: 1 },
      { id: 'c', text: 'Look at a trace or profile to find which hop dominates', weight: 2 },
      { id: 'd', text: 'Check the SLO burn rate first, then trace the dominant hop', weight: 3 },
    ],
  },
  {
    id: 'q3',
    prompt: 'Which of these have you personally configured or operated?',
    options: [
      { id: 'a', text: 'None of them yet', weight: 0 },
      { id: 'b', text: 'A database and a cache', weight: 1 },
      { id: 'c', text: 'Replication, sharding, or a message broker', weight: 2 },
      { id: 'd', text: 'A multi-region topology or a live data migration', weight: 3 },
    ],
  },
  {
    id: 'q4',
    prompt: 'How comfortable are you with back-of-envelope estimation?',
    options: [
      { id: 'a', text: 'I have not done it', weight: 0 },
      { id: 'b', text: 'I can do it slowly with a reference table', weight: 1 },
      { id: 'c', text: 'I can size storage and QPS from requirements in a few minutes', weight: 2 },
      { id: 'd', text: 'I use it to challenge requirements before a design starts', weight: 3 },
    ],
  },
  {
    id: 'q5',
    prompt: 'What are you preparing for?',
    options: [
      { id: 'a', text: 'Understanding how the systems I use actually work', weight: 0 },
      { id: 'b', text: 'A mid-level or senior engineering interview', weight: 1 },
      { id: 'c', text: 'Designing systems day to day in my current role', weight: 2 },
      { id: 'd', text: 'A staff engineer or engineering manager loop', weight: 3 },
    ],
  },
  {
    id: 'q6',
    prompt: 'How often do your decisions involve other teams?',
    options: [
      { id: 'a', text: 'Not applicable yet', weight: 0 },
      { id: 'b', text: 'Rarely; I work within one codebase', weight: 1 },
      { id: 'c', text: 'Sometimes; I coordinate on shared interfaces', weight: 2 },
      { id: 'd', text: 'Constantly; alignment across teams is most of the job', weight: 3 },
    ],
  },
];

export const MAX_PLACEMENT_SCORE = PLACEMENT_QUESTIONS.length * 3;

/** Thresholds picked so a learner has to show operational experience to land on
 *  the staff track, and any gap in fundamentals lands on foundations. */
export function trackForScore(score: number): Track {
  if (score <= 5) return 'foundations';
  if (score <= 12) return 'core';
  return 'staff';
}

export function scorePlacement(answers: Record<string, string>): { score: number; track: Track } {
  let score = 0;
  for (const question of PLACEMENT_QUESTIONS) {
    const chosen = question.options.find((o) => o.id === answers[question.id]);
    score += chosen?.weight ?? 0;
  }
  return { score, track: trackForScore(score) };
}

export const TRACK_LABELS: Record<Track, { title: string; blurb: string }> = {
  foundations: {
    title: 'Foundations',
    blurb:
      'Start with what a server, a process and a database actually are, then build and break your first system.',
  },
  core: {
    title: 'Core',
    blurb:
      'The working engineer’s curriculum: networking, storage, caching, async systems, distributed theory, reliability, and ten capstone designs.',
  },
  staff: {
    title: 'Staff',
    blurb:
      'Everything in Core plus migration under load, trade-off reasoning, failure analysis, org design, and constrained senior capstones.',
  },
};
