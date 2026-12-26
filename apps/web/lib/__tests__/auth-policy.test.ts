import { describe, expect, it } from 'vitest';
import {
  DEV_CREDENTIALS_ENV,
  DEV_SECRET,
  MISSING_SECRET_MESSAGE,
  devCredentialsEnabled,
  isProduction,
  resolveAuthSecret,
} from '../auth-policy';

/**
 * The guards that keep `lib/auth.ts` — any email, no password, a committed
 * signing secret — out of a deployment. They are tested here rather than
 * through `lib/auth.ts` itself because that module pulls in `next-auth` and
 * `./db`, and `./db` imports `server-only`, which throws outside a React Server
 * Component. The policy module is deliberately free of both so this file can
 * import it directly.
 */

const dev = { NODE_ENV: 'development' } as const;
const prod = { NODE_ENV: 'production' } as const;

describe('isProduction', () => {
  it('is true only for NODE_ENV=production', () => {
    expect(isProduction(prod)).toBe(true);
    expect(isProduction(dev)).toBe(false);
    expect(isProduction({ NODE_ENV: 'test' })).toBe(false);
    expect(isProduction({})).toBe(false);
  });

  it('does not treat a near miss as production', () => {
    // `next build` sets the exact string; anything else is somebody's guess,
    // and guessing wrong in the permissive direction is the bug being fixed.
    expect(isProduction({ NODE_ENV: 'Production' })).toBe(false);
    expect(isProduction({ NODE_ENV: 'prod' })).toBe(false);
  });
});

describe('resolveAuthSecret', () => {
  it('throws in production when AUTH_SECRET is unset', () => {
    expect(() => resolveAuthSecret(prod)).toThrow(MISSING_SECRET_MESSAGE);
  });

  it('names the variable to set and how to generate a value', () => {
    expect(MISSING_SECRET_MESSAGE).toContain('AUTH_SECRET');
    expect(MISSING_SECRET_MESSAGE).toContain('openssl rand -base64 32');
  });

  it('throws in production when AUTH_SECRET is blank or whitespace', () => {
    // `AUTH_SECRET=` in a deployment config is the same mistake as not setting
    // it, and an empty string is falsy to Auth.js in a way nothing reports.
    expect(() => resolveAuthSecret({ ...prod, AUTH_SECRET: '' })).toThrow(MISSING_SECRET_MESSAGE);
    expect(() => resolveAuthSecret({ ...prod, AUTH_SECRET: '   ' })).toThrow(
      MISSING_SECRET_MESSAGE,
    );
  });

  it('returns the configured secret in production', () => {
    expect(resolveAuthSecret({ ...prod, AUTH_SECRET: 'a-real-secret' })).toBe('a-real-secret');
  });

  it('never returns the committed fallback in production', () => {
    expect(resolveAuthSecret({ ...prod, AUTH_SECRET: 'a-real-secret' })).not.toBe(DEV_SECRET);
  });

  it('trims a secret that picked up surrounding whitespace', () => {
    expect(resolveAuthSecret({ ...prod, AUTH_SECRET: '  a-real-secret\n' })).toBe('a-real-secret');
  });

  it('falls back to the dev secret outside production, so pnpm dev needs no setup', () => {
    expect(resolveAuthSecret(dev)).toBe(DEV_SECRET);
    expect(resolveAuthSecret({})).toBe(DEV_SECRET);
    expect(resolveAuthSecret({ NODE_ENV: 'test' })).toBe(DEV_SECRET);
  });

  it('prefers a configured secret outside production too', () => {
    expect(resolveAuthSecret({ ...dev, AUTH_SECRET: 'mine' })).toBe('mine');
  });
});

describe('devCredentialsEnabled', () => {
  it('is on outside production, so the dev sign-in form still works', () => {
    expect(devCredentialsEnabled(dev)).toBe(true);
    expect(devCredentialsEnabled({})).toBe(true);
    expect(devCredentialsEnabled({ NODE_ENV: 'test' })).toBe(true);
  });

  it('is off in production', () => {
    expect(devCredentialsEnabled(prod)).toBe(false);
  });

  it('cannot be switched back on in production by any value of the env var', () => {
    // The point of the guard: a stray variable in a deployment config must not
    // be able to restore passwordless sign-in.
    for (const value of ['on', '1', 'true', 'yes', 'off', '0', '']) {
      expect(devCredentialsEnabled({ ...prod, [DEV_CREDENTIALS_ENV]: value })).toBe(false);
    }
  });

  it('can be switched off locally to see the production provider list', () => {
    expect(devCredentialsEnabled({ ...dev, AUTH_DEV_CREDENTIALS: 'off' })).toBe(false);
    expect(devCredentialsEnabled({ ...dev, AUTH_DEV_CREDENTIALS: 'OFF' })).toBe(false);
    expect(devCredentialsEnabled({ ...dev, AUTH_DEV_CREDENTIALS: ' off ' })).toBe(false);
  });

  it('stays on for any other value of the switch', () => {
    expect(devCredentialsEnabled({ ...dev, AUTH_DEV_CREDENTIALS: 'on' })).toBe(true);
    expect(devCredentialsEnabled({ ...dev, AUTH_DEV_CREDENTIALS: '' })).toBe(true);
  });

  it('exports the switch under the name the comment and the docs use', () => {
    expect(DEV_CREDENTIALS_ENV).toBe('AUTH_DEV_CREDENTIALS');
  });
});
