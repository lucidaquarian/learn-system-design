/**
 * Who may sign in, and what signs the session JWT.
 *
 * This is the whole of the decision, kept in its own module and deliberately
 * free of `next-auth` and of anything that reaches `./db` (which imports
 * `server-only` and therefore cannot be loaded outside a React Server
 * Component). That is what makes the policy unit-testable — see
 * `lib/__tests__/auth-policy.test.ts`. `lib/auth.ts` calls both functions at
 * module load, so a wrong answer stops the process rather than shipping.
 */

/** The switch that takes the dev provider away locally. See `devCredentialsEnabled`. */
export const DEV_CREDENTIALS_ENV = 'AUTH_DEV_CREDENTIALS';

/**
 * The stand-in signing secret, committed on purpose so `pnpm dev` needs no
 * setup. `resolveAuthSecret` never returns it in production.
 */
export const DEV_SECRET = 'dev-only-not-a-secret-change-before-deploy';

/** Thrown at module load rather than shipping a build that signs JWTs with `DEV_SECRET`. */
export const MISSING_SECRET_MESSAGE =
  'AUTH_SECRET is not set. A production build signs session JWTs with it, and the development ' +
  'fallback secret is committed to this repository, so falling back to it here is refused. Set ' +
  'AUTH_SECRET in the deployment environment to a random 32-byte value — generate one with ' +
  '`openssl rand -base64 32`.';

/** The slice of `process.env` this policy reads. `process.env` satisfies it. */
export interface AuthEnv {
  readonly NODE_ENV?: string | undefined;
  readonly AUTH_SECRET?: string | undefined;
  readonly AUTH_DEV_CREDENTIALS?: string | undefined;
}

/**
 * `next build` and `next start` both set this, so a Next.js deployment is
 * production by construction — there is nothing to remember to turn on.
 */
export function isProduction(env: AuthEnv): boolean {
  return env.NODE_ENV === 'production';
}

/**
 * The value for Auth.js's `secret`.
 *
 * Throws in production when `AUTH_SECRET` is unset: a build that cannot run is
 * better than one that signs sessions with a secret anybody can read off the
 * repository and use to forge a token for any account.
 */
export function resolveAuthSecret(env: AuthEnv): string {
  const secret = env.AUTH_SECRET?.trim();
  if (secret) return secret;
  if (isProduction(env)) throw new Error(MISSING_SECRET_MESSAGE);
  return DEV_SECRET;
}

/**
 * Whether the passwordless dev credentials provider is in the provider list.
 *
 * Never in production, and there is deliberately no environment variable that
 * can put it back: a flag that could be set by accident in a deployment is the
 * accident this guard exists to prevent, so the only way to have passwordless
 * sign-in is to run a non-production build. Outside production it is on by
 * default, which keeps `pnpm dev` exactly as it was, and
 * `AUTH_DEV_CREDENTIALS=off` takes it away so the production provider list can
 * be seen locally without a deploy.
 */
export function devCredentialsEnabled(env: AuthEnv): boolean {
  if (isProduction(env)) return false;
  return env.AUTH_DEV_CREDENTIALS?.trim().toLowerCase() !== 'off';
}
