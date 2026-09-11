import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { ThemeRoot } from '@/components/ThemeRoot';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Sidebar } from '@/components/Sidebar';
import { MobileNav } from '@/components/MobileNav';
import { getCompletedSlugs, getThemeMode, getTrack } from '@/lib/learner';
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
      <body className="min-h-screen bg-[var(--dk-bg)] font-sans text-[var(--dk-text)] antialiased">
        <ThemeRoot mode={mode}>
          <div className="flex min-h-screen">
            <aside className="hidden w-72 shrink-0 lg:block">
              <div className="sticky top-0 h-screen">
                <Sidebar track={track} completed={completed} />
              </div>
            </aside>
            <div className="min-w-0 flex-1">
              <header className="flex items-center justify-between gap-3 border-b border-[var(--dk-border)] px-4 py-3 sm:px-6">
                <div className="flex min-w-0 items-center gap-3">
                  <MobileNav>
                    <Sidebar track={track} completed={completed} />
                  </MobileNav>
                  <a href="/" className="truncate text-sm font-bold lg:hidden">
                    System Design
                  </a>
                </div>
                <span className="hidden text-xs uppercase tracking-wider text-[var(--dk-text-muted)] lg:inline">
                  {track} track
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
