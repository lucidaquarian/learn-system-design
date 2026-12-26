import type { Cue } from '../../lib/narration';

/** Timed captions for the TCP, UDP, and TLS Handshakes video. Seconds, in
 *  order, non-overlapping. The scene timings in index.tsx are keyed to these. */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 8.0,
    text: 'Before a connection carries a byte of your data, it spends round trips agreeing how to talk.',
  },
  {
    from: 8.0,
    to: 14.0,
    text: 'TCP takes one. SYN, SYN-ACK, and then the request rides along with the ACK.',
  },
  {
    from: 14.0,
    to: 20.5,
    text: 'That round trip buys sequence numbers, and sequence numbers buy retransmission and ordering.',
  },
  {
    from: 20.5,
    to: 27.0,
    text: 'TLS adds one more: key shares out, certificate back, and everything after that is encrypted.',
  },
  {
    from: 27.0,
    to: 33.5,
    text: 'Two round trips before the server sees your request. Between continents, that is most of the latency.',
  },
  {
    from: 33.5,
    to: 40.0,
    text: 'Resumption plus early data removes one of them. A ticket from last time lets the data go in the first flight.',
  },
  {
    from: 40.0,
    to: 46.0,
    text: 'Early data can be replayed, though, so it is for requests that are safe to repeat.',
  },
  {
    from: 46.0,
    to: 52.0,
    text: 'UDP has no handshake. You send a datagram and hope.',
  },
  {
    from: 52.0,
    to: 58.5,
    text: 'No ordering, no retransmission, no congestion control, no state at either end.',
  },
  {
    from: 58.5,
    to: 65.0,
    text: 'In return: no setup cost, your own choice about loss, and no head-of-line blocking.',
  },
  {
    from: 65.0,
    to: 71.5,
    text: 'QUIC takes that trade and rebuilds the guarantees per stream, over UDP.',
  },
  {
    from: 71.5,
    to: 78.0,
    text: 'So HTTP one point one and HTTP two sit on TCP, and HTTP three sits on QUIC.',
  },
  {
    from: 78.0,
    to: 84.5,
    text: 'Which leaves one lever worth more than all the tuning: reuse the connection.',
  },
  {
    from: 84.5,
    to: 91.0,
    text: 'Six calls on six connections pay for twelve round trips. On one connection they pay for two.',
  },
  {
    from: 91.0,
    to: 96.5,
    text: 'Ask it of every slow call: how many crossings happened before your code ran?',
  },
];
