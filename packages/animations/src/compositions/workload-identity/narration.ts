import type { Cue } from '../../lib/narration';

/** Timed captions for the Service Identity, mTLS, and Short-Lived Credentials video.
 *  Seconds, in order, non-overlapping. Total run time must land between 45 and 120
 *  seconds.
 *
 *  Scene boundaries in index.tsx are keyed to these. */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 9.0,
    text: 'Two services share a token. The caller presents it, the callee compares it, the request is allowed.',
  },
  {
    from: 9.0,
    to: 15.5,
    text: 'Which means every service holding that token can impersonate every other one.',
  },
  {
    from: 15.5,
    to: 22.0,
    text: 'It never expires, so the copy baked into an image eighteen months ago still works.',
  },
  {
    from: 22.0,
    to: 28.5,
    text: 'But a service is not a person. A person needs an identity that survives a holiday.',
  },
  {
    from: 28.5,
    to: 35.0,
    text: 'A process starts, runs, and exits. It can ask for a credential and ask again.',
  },
  {
    from: 35.0,
    to: 41.5,
    text: 'So nothing needs to persist between runs, which means nothing needs to be stored.',
  },
  {
    from: 41.5,
    to: 48.0,
    text: 'Mutual TLS is the usual mechanism: both ends verify a certificate, both get a name.',
  },
  {
    from: 48.0,
    to: 54.5,
    text: 'Be precise about what that name proves. An authority you trust asserted it. That is all.',
  },
  {
    from: 54.5,
    to: 61.0,
    text: 'Not that the holder behaves, and not that it may do what it is asking to do.',
  },
  {
    from: 61.0,
    to: 67.5,
    text: 'Authorization is still a separate decision, made from the name against a policy.',
  },
  {
    from: 67.5,
    to: 74.0,
    text: 'Every scheme has a bootstrap problem: to ask for a credential, you must prove something first.',
  },
  {
    from: 74.0,
    to: 80.5,
    text: 'Attestation solves it by inverting the question. The workload proves nothing.',
  },
  {
    from: 80.5,
    to: 87.0,
    text: 'The platform proves things about it: the instance, the service account, the image hash.',
  },
  {
    from: 87.0,
    to: 93.5,
    text: 'Match a registration entry and a certificate is issued, for hours, renewed in the background.',
  },
  {
    from: 93.5,
    to: 100.0,
    text: 'A mesh can run all of this beside your process, in any language, without the application knowing.',
  },
  {
    from: 100.0,
    to: 106.5,
    text: 'It leaves three things. It knows the calling service, never the customer behind the call.',
  },
  {
    from: 106.5,
    to: 113.0,
    text: 'Policy is still yours to write, and everything outside the mesh is outside all of it.',
  },
  {
    from: 113.0,
    to: 119.0,
    text: 'A credential you must remember to replace will not be. One that expires replaces itself.',
  },
];
