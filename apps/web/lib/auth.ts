import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import { eq } from 'drizzle-orm';
import { getDb } from './db';
import { users } from './db/schema';

/**
 * DEV-ONLY AUTH.
 *
 * A credentials provider that accepts any well-formed email and no password.
 * It exists so progress tracking, placement and exercise submission have a
 * stable user id to key on while the course is being built.
 *
 * TODO(auth): before any public deployment, replace the provider list with a
 * real one (email magic link or an OAuth provider), add the Drizzle adapter,
 * switch the session strategy to "database", and delete `DEV_SECRET`.
 */
const DEV_SECRET = 'dev-only-not-a-secret-change-before-deploy';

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

export const { handlers, auth, signIn, signOut } = NextAuth({
  secret: process.env.AUTH_SECRET ?? DEV_SECRET,
  session: { strategy: 'jwt' },
  trustHost: true,
  pages: { signIn: '/signin' },
  providers: [
    Credentials({
      name: 'Dev sign-in',
      credentials: { email: { label: 'Email', type: 'email' } },
      async authorize(credentials) {
        const email = typeof credentials?.email === 'string' ? credentials.email.trim() : '';
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return null;
        const user = await findOrCreateUser(email);
        return { id: user.id, email: user.email, name: email.split('@')[0] };
      },
    }),
  ],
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
