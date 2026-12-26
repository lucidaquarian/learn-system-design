/**
 * DEV-ONLY AUTH, and it cannot be shipped by accident.
 *
 * `devCredentials()` below accepts any well-formed email and no password at
 * all. It exists so progress tracking, placement and exercise submission have a
 * stable user id to key on while the course is being built. Two guards in
 * `lib/auth-policy.ts` keep it off a deployment:
 *
 *   - In production the provider list is empty. Nobody can sign in, and there
 *     is no environment variable that puts the provider back.
 *   - In production an unset `AUTH_SECRET` throws here, at module load, rather
 *     than signing session JWTs with a secret that is committed to this
 *     repository. `next build` fails outright with the reason; a build carried
 *     to a host that has no secret boots but serves 500 on every page, since
 *     every page reads the session. Either way nothing runs insecurely, and a
 *     production build of this app genuinely requires a real secret —
 *     `scripts/smoke.ts` generates a throwaway one for the smoke run.
 *
 * TODO(auth): before any public deployment, add a real provider (email magic
 * link or an OAuth provider) and the Drizzle adapter, and switch the session
 * strategy to "database". That is what makes production signable-in at all;
 * until it lands, a deployment is a read-only course with no accounts.
 * `devCredentials()` here and `DEV_SECRET` in `auth-policy.ts` go with it.
 */
import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import { eq } from 'drizzle-orm';
import { getDb } from './db';
import { users } from './db/schema';
import { devCredentialsEnabled, resolveAuthSecret } from './auth-policy';

/** Stable synthetic id when no database is configured, so the UI still works. */
function syntheticId(email: string): string {
  let hash = 0;
  for (let i = 0; i < email.length; i += 1) {
    hash = (hash * 31 + email.charCodeAt(i)) >>> 0;
  }
  const hex = hash.toString(16).padStart(8, '0');
  return `00000000-0000-4000-8000-0000${hex}`;
}

async function findOrCreateUser(email: string): Promise<{ id: string; email: string }> {
  const db = getDb();
  if (!db) return { id: syntheticId(email), email };

  const existing = await db.select().from(users).where(eq(users.email, email)).limit(1);
  const found = existing.at(0);
  if (found) return { id: found.id, email: found.email };

  const [created] = await db.insert(users).values({ email }).returning();
  if (!created) throw new Error('failed to create user');
  return { id: created.id, email: created.email };
}

/** Any well-formed email, no password. Only ever reached outside production. */
const devCredentials = () =>
  Credentials({
    name: 'Dev sign-in',
    credentials: { email: { label: 'Email', type: 'email' } },
    async authorize(credentials) {
      const email = typeof credentials?.email === 'string' ? credentials.email.trim() : '';
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return null;
      const user = await findOrCreateUser(email);
      return { id: user.id, email: user.email, name: email.split('@')[0] };
    },
  });

export const { handlers, auth, signIn, signOut } = NextAuth({
  secret: resolveAuthSecret(process.env),
  session: { strategy: 'jwt' },
  trustHost: true,
  pages: { signIn: '/signin' },
  providers: devCredentialsEnabled(process.env) ? [devCredentials()] : [],
  callbacks: {
    jwt({ token, user }) {
      if (user?.id) token.sub = user.id;
      return token;
    },
    session({ session, token }) {
      if (token.sub) session.user.id = token.sub;
      return session;
    },
  },
});

/** The signed-in learner's id, or null for an anonymous visitor. */
export async function getCurrentUserId(): Promise<string | null> {
  const session = await auth();
  return session?.user?.id ?? null;
}
