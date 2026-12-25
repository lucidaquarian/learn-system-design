import type { Cue } from '../../lib/narration';

/** Timed captions for the Reverse Proxies and API Gateways video. Seconds, in
 *  order, non-overlapping. The scene timings in index.tsx are keyed to these. */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 8.0,
    text: 'Eight services. The mobile app needs four of them, and so does everything else.',
  },
  {
    from: 8.0,
    to: 14.0,
    text: 'If every client knows every address, one rename is a release across all of them.',
  },
  {
    from: 14.0,
    to: 20.5,
    text: 'So put one server in front. Clients hold one address; it decides who handles each request.',
  },
  {
    from: 20.5,
    to: 27.0,
    text: 'Now services can move, split and be renamed without anybody shipping a client.',
  },
  {
    from: 27.0,
    to: 33.5,
    text: 'A gateway is that proxy, carrying the work every service behind it would otherwise repeat.',
  },
  {
    from: 33.5,
    to: 40.0,
    text: 'Check the token once at the edge. Count what one client sends across all of them, not inside one.',
  },
  {
    from: 40.0,
    to: 46.5,
    text: 'Route versions apart. Add an identifier. Shape one response out of four internal calls.',
  },
  {
    from: 46.5,
    to: 53.0,
    text: 'The trade is real. In the gateway it is consistent, and far from the code that relies on it.',
  },
  {
    from: 53.0,
    to: 59.5,
    text: 'In each service it sits beside its own tests — and eight copies of it will drift apart.',
  },
  {
    from: 59.5,
    to: 66.0,
    text: 'So split by kind. Is this a valid user has one answer. May they do this has one per object.',
  },
  {
    from: 66.0,
    to: 72.5,
    text: 'Then remember everything passes through it. If it is down, healthy services are down too.',
  },
  {
    from: 72.5,
    to: 79.0,
    text: 'And it becomes the queue every team waits in, which is how a platform team becomes a bottleneck.',
  },
  {
    from: 79.0,
    to: 85.5,
    text: 'Let each team declare its own routes, so the gateway runs configuration rather than owning it.',
  },
  {
    from: 85.5,
    to: 91.0,
    text: 'Ask it of anything proposed for the gateway: would every service want this?',
  },
];
