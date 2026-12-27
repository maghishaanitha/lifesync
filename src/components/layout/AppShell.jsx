import { Outlet, NavLink, useLocation } from 'react-router-dom';
import { CalendarDays, House, Lightbulb, ListChecks, LockKeyhole, Palette } from 'lucide-react';
import { useState, useEffect } from 'react';
import { ROUTES } from '../../lib/constants';
import { usePlanner } from '../../context/PlannerContext';
import { Brand } from './Brand';
import { ThemeCustomizerDialog } from '../ui/ThemeCustomizerDialog';

const NAV_ITEMS = [
  { to: ROUTES.dashboard, label: 'Today', icon: House, end: true },
  { to: ROUTES.daily, label: 'Daily Planner', icon: ListChecks },
  { to: ROUTES.week, label: 'My Week', icon: CalendarDays },
  { to: ROUTES.ideas, label: 'Ideas', icon: Lightbulb },
];

const ISSUE_MESSAGES = {
  corrupt:
    "Saved data in this browser couldn't be read, so Nova opened with a clean planner. New changes will save normally.",
  unavailable:
    "This browser is blocking local storage. You can use Nova now, but changes won't be kept after you close this tab.",
  write:
    "This change couldn't be saved. Browser storage may be full or blocked. Free some space or check site permissions, then try again.",
};

function DeviceBadge({ onPaletteClick }) {
  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        className="btn btn--secondary btn--sm gap-1.5"
        onClick={onPaletteClick}
        title="Customize colors"
      >
        <Palette className="icon icon--sm" aria-hidden="true" />
        <span className="hidden sm:inline">Theme</span>
      </button>
      <span
        className="device-badge"
        title="Nova saves everything in this browser only."
      >
        <LockKeyhole className="icon icon--sm" aria-hidden="true" />
        <span className="hidden xl:inline">Stored on this device</span>
        <span className="xl:hidden">Local</span>
      </span>
    </div>
  );
}

function AppHeader({ onPaletteClick }) {
  return (
    <header className="app-header">
      <div className="mx-auto flex h-[var(--nv-header-h)] w-full max-w-[var(--nv-content-max)] items-center justify-between gap-3 px-5 md:px-8">
        <div className="flex min-w-0 items-center gap-2 lg:gap-6">
          <Brand withSub />
          <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
            {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
              <NavLink key={to} to={to} end={end} className="nav-link">
                <Icon className="icon icon--sm hidden lg:block" aria-hidden="true" />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
        </div>
        <DeviceBadge onPaletteClick={onPaletteClick} />
      </div>
    </header>
  );
}

function BottomNav() {
  return (
    <nav aria-label="Primary" className="bottom-nav md:hidden">
      {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
        <NavLink key={to} to={to} end={end} className="bottom-nav__link">
          <span className="bottom-nav__icon">
            <Icon className="icon" aria-hidden="true" />
          </span>
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}

function StorageNotice() {
  const { issue, dismissIssue } = usePlanner();
  if (!issue) return null;

  return (
    <div className="notice mb-6" role="alert">
      <svg
        viewBox="0 0 24 24"
        className="icon notice__icon"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M12 9v4" />
        <path d="M12 17h.01" />
        <path d="M10.3 3.9 2.4 17.5A2 2 0 0 0 4.1 20.5h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
      </svg>
      <p className="notice__text">{ISSUE_MESSAGES[issue]}</p>
      <button
        type="button"
        className="btn btn--quiet notice__close"
        aria-label="Dismiss storage notice"
        onClick={dismissIssue}
      >
        <svg
          viewBox="0 0 24 24"
          className="icon icon--sm"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="M6 6l12 12M18 6 6 18" />
        </svg>
      </button>
    </div>
  );
}

function AppFooter() {
  return (
    <footer className="mt-12 flex flex-col gap-2 border-t border-line pt-6 text-xs text-ink-muted sm:flex-row sm:items-center sm:justify-between">
      <p>Plan Your Day, Improve Your Life.</p>
      <p>Everything stays in this browser.</p>
    </footer>
  );
}

export function AppShell() {
  const location = useLocation();
  const [paletteOpen, setPaletteOpen] = useState(false);

  return (
    <div className="flex min-h-dvh flex-col">
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>
      <AppHeader onPaletteClick={() => setPaletteOpen(true)} />
      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto w-full max-w-[var(--nv-content-max)] flex-1 px-5 pb-28 pt-6 outline-none md:px-8 md:pb-12 md:pt-10"
      >
        <StorageNotice />
        <div key={location.pathname} className="page-enter">
          <Outlet />
        </div>
        <AppFooter />
      </main>
      <BottomNav />
      {paletteOpen ? (
        <ThemeCustomizerDialog onClose={() => setPaletteOpen(false)} />
      ) : null}
    </div>
  );
}
