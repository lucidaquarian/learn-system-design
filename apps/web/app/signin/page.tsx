import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { auth, signIn } from '@/lib/auth';
import { devCredentialsEnabled } from '@/lib/auth-policy';
import { isDatabaseConfigured } from '@/lib/db';

export const metadata: Metadata = { title: 'Sign in' };

/**
 * Dev-only sign-in. Any valid-looking email works and no password is asked for.
 * See the TODO in lib/auth.ts before this goes anywhere public.
 *
 * A production build has no credentials provider, so there is no form to show
 * there — rendering one would post to a provider that does not exist.
 */
export default async function SignInPage() {
  const session = await auth();
  if (session?.user) redirect('/');

  if (!devCredentialsEnabled(process.env)) {
    return (
      <div className="mx-auto max-w-md px-6 py-16">
        <h1 className="t-title font-semibold">Sign in</h1>
        <p className="mt-2 t-body text-app-ink-muted">
          Accounts are not enabled in this build. Every lesson reads the same either way; placement
          and progress are kept in this browser rather than against an account. The TODO in
          apps/web/lib/auth.ts says what a real sign-in provider needs.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md px-6 py-16">
      <h1 className="t-title font-semibold">Sign in</h1>
      <p className="mt-2 t-body text-app-ink-muted">
        Development sign-in: any email address works, and no password is required. Progress is saved{' '}
        {isDatabaseConfigured() ? 'to the local database' : 'only once DATABASE_URL is set'}.
      </p>
      <form
        action={async (formData: FormData) => {
          'use server';
          await signIn('credentials', {
            email: String(formData.get('email') ?? ''),
            redirectTo: '/',
          });
        }}
        className="mt-6 space-y-3"
      >
        <label htmlFor="email" className="block t-body font-semibold">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          placeholder="you@example.com"
          className="w-full rounded-control border border-app-border bg-app-well px-3 py-2 outline-none focus:border-app-ink"
        />
        <button
          type="submit"
          className="w-full rounded-control bg-app-accent px-4 py-2 t-body font-semibold text-app-on-accent"
        >
          Continue
        </button>
      </form>
    </div>
  );
}
