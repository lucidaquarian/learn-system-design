import { describe, expect, it } from 'vitest';
import {
  RATE_ARRIVALS,
  RATE_LIMIT,
  RATE_WINDOW_SECONDS,
  simulateLimiter,
  type LimiterAlgorithm,
} from '../widgets/RateLimiterCompare';
import { BREAKER_CALLS, BREAKER_OUTAGE, simulateBreaker } from '../widgets/CircuitBreaker';
import {
  RETRY_CAPACITY_RPS,
  RETRIES_PER_REQUEST,
  cohortProfile,
  simulateRetries,
  type RetryPolicy,
} from '../widgets/RetryStorm';

const ALGORITHMS: LimiterAlgorithm[] = ['fixed', 'sliding', 'token', 'leaky'];

describe('simulateLimiter', () => {
  it('accounts for every arrival as admitted, waiting, or refused', () => {
    for (const pattern of ['steady', 'burst', 'boundary'] as const) {
      const offered = RATE_ARRIVALS[pattern].reduce((n: number, a: number) => n + a, 0);
      for (const algorithm of ALGORITHMS) {
        const result = simulateLimiter(pattern, algorithm);
        expect(result.admitted + result.rejected + result.waiting).toBe(offered);
      }
    }
  });

  it('lets a steady stream at the limit through whatever the algorithm', () => {
    for (const algorithm of ALGORITHMS) {
      const result = simulateLimiter('steady', algorithm);
      expect(result.rejected).toBe(0);
      expect(result.worstWindow).toBe(RATE_LIMIT);
    }
  });

  it('shows a fixed window admitting twice its limit across the boundary', () => {
    expect(simulateLimiter('boundary', 'fixed').worstWindow).toBe(2 * RATE_LIMIT);
    // The sliding window is the one that keeps the promise it advertises.
    expect(simulateLimiter('boundary', 'sliding').worstWindow).toBe(RATE_LIMIT);
  });

  it('gives a token bucket burst tolerance a leaky bucket does not', () => {
    const token = simulateLimiter('burst', 'token');
    const leaky = simulateLimiter('burst', 'leaky');
    expect(token.admitted).toBeGreaterThan(leaky.admitted);
    // The leaky bucket turns the burst into delay rather than into refusals.
    expect(leaky.waiting).toBeGreaterThan(0);
    expect(leaky.rejected).toBeLessThan(simulateLimiter('burst', 'fixed').rejected);
  });

  it('never admits more than a window of arrivals in a single second', () => {
    for (const pattern of ['steady', 'burst', 'boundary'] as const) {
      for (const second of simulateLimiter(pattern, 'leaky').seconds) {
        expect(second.admitted).toBeLessThanOrEqual(RATE_LIMIT / RATE_WINDOW_SECONDS);
      }
    }
  });
});

describe('simulateBreaker', () => {
  it('spares the caller most of the waiting a bare dependency would cost', () => {
    const withBreaker = simulateBreaker({ threshold: 5, cooldownSeconds: 5, enabled: true });
    const without = simulateBreaker({ threshold: 5, cooldownSeconds: 5, enabled: false });
    expect(withBreaker.waitingSeconds).toBeLessThan(without.waitingSeconds / 2);
    expect(withBreaker.reached).toBeLessThan(BREAKER_CALLS);
    expect(without.reached).toBe(BREAKER_CALLS);
    expect(without.shortCircuited).toBe(0);
  });

  it('opens after the threshold is met and not before', () => {
    const { calls } = simulateBreaker({ threshold: 5, cooldownSeconds: 5, enabled: true });
    const firstRefused = calls.findIndex((c) => c.outcome === 'rejected');
    expect(firstRefused).toBe(BREAKER_OUTAGE.from + 5);
    // Everything before the outage was served.
    expect(calls.slice(0, BREAKER_OUTAGE.from).every((c) => c.outcome === 'ok')).toBe(true);
  });

  it('closes again only after a probe succeeds, which costs a lag', () => {
    const result = simulateBreaker({ threshold: 5, cooldownSeconds: 5, enabled: true });
    expect(result.recoveredAt).not.toBeNull();
    expect(result.recoveredAt as number).toBeGreaterThan(BREAKER_OUTAGE.to);
    expect(result.calls.filter((c) => c.probe).length).toBeGreaterThanOrEqual(2);
  });

  it('wastes less caller time the lower the threshold', () => {
    const tight = simulateBreaker({ threshold: 3, cooldownSeconds: 5, enabled: true });
    const loose = simulateBreaker({ threshold: 10, cooldownSeconds: 5, enabled: true });
    expect(tight.waitingSeconds).toBeLessThan(loose.waitingSeconds);
    // Both reach the dependency the same number of times: a tight threshold
    // trips sooner and so also finishes its cooldowns sooner. The threshold
    // buys waiting time, not call count.
    expect(tight.reached).toBe(loose.reached);
  });

  it('a short cooldown probes more often, so it recovers sooner and pays more', () => {
    const quick = simulateBreaker({ threshold: 5, cooldownSeconds: 2, enabled: true });
    const slow = simulateBreaker({ threshold: 5, cooldownSeconds: 10, enabled: true });
    expect(quick.reached).toBeGreaterThan(slow.reached);
    expect(quick.waitingSeconds).toBeGreaterThan(slow.waitingSeconds);
  });
});

describe('simulateRetries', () => {
  const peak = (policy: RetryPolicy) => simulateRetries(policy).peakMultiple;

  it('amplifies load most when retries are immediate', () => {
    expect(peak('immediate')).toBeGreaterThan(peak('backoff'));
    expect(peak('immediate')).toBeGreaterThan(peak('jitter'));
    expect(peak('budget')).toBeLessThan(peak('backoff'));
    expect(peak('none')).toBeLessThan(1);
  });

  it('keeps a budgeted policy near one attempt per request', () => {
    expect(simulateRetries('budget').amplification).toBeLessThan(1.1);
    expect(simulateRetries('immediate').amplification).toBeGreaterThan(1.4);
    expect(simulateRetries('none').amplification).toBeCloseTo(1, 5);
  });

  it('retries land where there is capacity only once they back off', () => {
    const immediate = simulateRetries('immediate');
    const backoff = simulateRetries('backoff');
    // Immediate retries cost a third again in load and buy two points of
    // success, because every one of them lands inside the outage.
    expect(immediate.eventualSuccess).toBeLessThan(0.9);
    expect(backoff.eventualSuccess).toBeGreaterThan(0.98);
    expect(backoff.amplification).toBeLessThan(immediate.amplification);
  });

  it('retries buy success, which is why anyone pays for them', () => {
    expect(simulateRetries('jitter').eventualSuccess).toBeGreaterThan(
      simulateRetries('none').eventualSuccess,
    );
  });

  it('never serves more than the dependency can serve', () => {
    for (const policy of ['none', 'immediate', 'backoff', 'jitter', 'budget'] as const) {
      for (const tick of simulateRetries(policy).ticks) {
        expect(tick.served).toBeLessThanOrEqual(RETRY_CAPACITY_RPS + 1e-9);
        expect(tick.served).toBeLessThanOrEqual(tick.attempts + 1e-9);
      }
    }
  });
});

describe('cohortProfile', () => {
  it('sends every retry of a cohort that keeps failing', () => {
    for (const policy of ['immediate', 'backoff', 'jitter'] as const) {
      const total = cohortProfile(policy).reduce((n, m) => n + m, 0);
      expect(total).toBeCloseTo(RETRIES_PER_REQUEST, 6);
    }
    expect(cohortProfile('none').reduce((n, m) => n + m, 0)).toBe(0);
  });

  it('is what separates backoff from backoff with jitter', () => {
    const spikes = (policy: RetryPolicy) => cohortProfile(policy).filter((m) => m > 0.001).length;
    // Without jitter the whole cohort returns in three instants; with it, the
    // same three retries are spread across the waits they were doing anyway.
    expect(spikes('backoff')).toBe(RETRIES_PER_REQUEST);
    expect(spikes('jitter')).toBeGreaterThan(20);
    expect(Math.max(...cohortProfile('jitter'))).toBeLessThan(
      Math.max(...cohortProfile('backoff')) / 2,
    );
  });
});
