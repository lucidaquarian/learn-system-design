import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { ThemeRoot } from '@/components/ThemeRoot';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Sidebar } from '@/components/Sidebar';
import { MobileNav } from '@/components/MobileNav';
import { getCompletedSlugs, getThemeMode, getTrack } from '@/lib/learner';
import { TRACK_LABELS } from '@/lib/placement';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'System Design, Animated',
    template: '%s | System Design, Animated',
  },
  description:
    'An animated system design course for engineers, from first principles through staff-level trade-off reasoning.',
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  // Theme and track are resolved on the server so the first paint is already
  // correct and hydration never flips a colour.
  const [mode, track, completed] = await Promise.all([
    getThemeMode(),
    getTrack(),
    getCompletedSlugs(),
  ]);

  return (
    <html lang="en" data-theme={mode} suppressHydrationWarning>
      <body className="min-h-screen bg-app-surface font-sans text-app-ink antialiased">
        <ThemeRoot mode={mode}>
          <div className="flex min-h-screen">
            <aside className="hidden w-64 shrink-0 lg:block">
              <div className="sticky top-0 h-screen">
                <Sidebar track={track} completed={completed} />
              </div>
            </aside>
            <div className="min-w-0 flex-1">
              <header className="flex items-center justify-between gap-3 border-b border-app-border px-4 py-2.5 sm:px-6">
                <div className="flex min-w-0 items-center gap-3">
                  <MobileNav>
                    <Sidebar track={track} completed={completed} />
                  </MobileNav>
                  <a href="/" className="t-label truncate font-semibold lg:hidden">
                    System Design
                  </a>
                </div>
                {/* Sentence case, and a sentence rather than a tracked-out tag. */}
                <span className="t-label hidden text-app-ink-muted lg:inline">
                  You are on the {TRACK_LABELS[track].title.toLowerCase()} track
                </span>
                <ThemeToggle mode={mode} />
              </header>
              <main>{children}</main>
            </div>
          </div>
        </ThemeRoot>
      </body>
    </html>
  );
}
