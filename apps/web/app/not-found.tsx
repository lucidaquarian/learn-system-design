import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-6 py-24 text-center">
      <h1 className="text-3xl font-bold">Not found</h1>
      <p className="mt-3 text-[var(--dk-text-muted)]">
        That lesson does not exist yet — or the slug changed.
      </p>
      <Link href="/" className="mt-6 inline-block font-semibold text-[var(--dk-accent)]">
        Back to the course
      </Link>
    </div>
  );
}
