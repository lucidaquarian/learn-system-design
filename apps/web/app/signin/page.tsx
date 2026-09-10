import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { auth, signIn } from '@/lib/auth';
import { isDatabaseConfigured } from '@/lib/db';

export const metadata: Metadata = { title: 'Sign in' };

/**
 * Dev-only sign-in. Any valid-looking email works and no password is asked for.
 * See the TODO in lib/auth.ts before this goes anywhere public.
 */
export default async function SignInPage() {
  const session = await auth();
  if (session?.user) redirect('/');

  return (
    <div className="mx-auto max-w-md px-6 py-16">
      <h1 className="text-2xl font-bold">Sign in</h1>
      <p className="mt-2 text-sm text-[var(--dk-text-muted)]">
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
        <label htmlFor="email" className="block text-sm font-semibold">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          placeholder="you@example.com"
          className="w-full rounded-lg border border-[var(--dk-border)] bg-[var(--dk-surface)] px-3 py-2 outline-none focus:border-[var(--dk-accent)]"
        />
        <button
          type="submit"
          className="w-full rounded-lg bg-[var(--dk-accent)] px-4 py-2 text-sm font-semibold text-[var(--dk-bg)]"
        >
          Continue
        </button>
      </form>
    </div>
  );
}
