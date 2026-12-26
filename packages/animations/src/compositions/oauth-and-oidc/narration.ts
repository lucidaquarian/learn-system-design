import type { Cue } from '../../lib/narration';

/** Timed captions for the OAuth 2 and OIDC Flows video. Seconds, in order, non-overlapping.
 *  Total run time must land between 45 and 120 seconds.
 *
 *  Scene boundaries in index.tsx are keyed to these. */
export const cues: Cue[] = [
  {
    from: 2.4,
    to: 8.5,
    text: 'A scheduling tool wants to add events to your work calendar.',
  },
  {
    from: 8.5,
    to: 15.0,
    text: 'Give it your password and it has your mail, your contacts, and your password.',
  },
  {
    from: 15.0,
    to: 21.5,
    text: 'OAuth replaces that with one narrow permission that expires.',
  },
  {
    from: 21.5,
    to: 28.0,
    text: 'An access token says what may be done. It never says who you are.',
  },
  {
    from: 28.0,
    to: 34.5,
    text: 'OIDC is the layer that adds identity: one extra scope, one extra token.',
  },
  {
    from: 34.5,
    to: 41.0,
    text: '"Sign in with" is the question OIDC answers. "Connect your account" is OAuth.',
  },
  {
    from: 41.0,
    to: 47.5,
    text: 'The app sends your browser onward, carrying a hash of a secret it keeps.',
  },
  {
    from: 47.5,
    to: 54.0,
    text: 'You sign in at the authorization server, not at the app. Back comes a code.',
  },
  {
    from: 54.0,
    to: 60.5,
    text: 'The code is a voucher, redeemed server to server. Your browser is not in that call.',
  },
  {
    from: 60.5,
    to: 67.0,
    text: 'The app presents the original secret. Only then does the server issue tokens.',
  },
  {
    from: 67.0,
    to: 73.5,
    text: 'So a stolen code without the secret buys nothing: four hundred, invalid grant.',
  },
  {
    from: 73.5,
    to: 80.0,
    text: 'Three tokens come back, and they are not interchangeable.',
  },
  {
    from: 80.0,
    to: 86.5,
    text: 'The access token goes to the API, and it lives for minutes rather than weeks.',
  },
  {
    from: 86.5,
    to: 93.0,
    text: 'The refresh token stays on a back end. The ID token is never sent to an API.',
  },
  {
    from: 93.0,
    to: 99.5,
    text: 'A service checks the signature, the issuer, the expiry, the scope — and the audience.',
  },
  {
    from: 99.5,
    to: 106.0,
    text: 'Skip the audience and one token is accepted by every service trusting that issuer.',
  },
  {
    from: 106.0,
    to: 113.0,
    text: 'So ask: if this token leaked now, what could the finder do, where, and for how long?',
  },
];
