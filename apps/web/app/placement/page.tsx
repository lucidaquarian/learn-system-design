import type { Metadata } from 'next';
import { PlacementForm } from '@/components/PlacementForm';
import { getTrack } from '@/lib/learner';

export const metadata: Metadata = {
  title: 'Placement',
  description: 'Six questions to place you on the foundations, core, or staff track.',
};

export default async function PlacementPage() {
  const track = await getTrack();
  return (
    <div className="mx-auto max-w-2xl px-6 py-12">
      <h1 className="text-3xl font-bold tracking-tight">Where should you start?</h1>
      <p className="mt-3 text-[var(--dk-text-muted)]">
        Six questions, about a minute. This picks a starting track and decides which prerequisite
        and go-deeper panels you see on each lesson. You can override the result, and you can change
        it again at any time.
      </p>
      <PlacementForm currentTrack={track} />
    </div>
  );
}
