import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { usePlanner } from '../context/PlannerContext';
import { useToday } from '../hooks/useToday';
import { usePageTitle } from '../hooks/usePageTitle';
import { formatFullDate, formatWeekRange, getGreeting, parseDateKey, toDateKey } from '../lib/dates';
import { getDaySummary, getWeekProgress } from '../lib/planner';
import { OrbitDial } from '../components/dashboard/OrbitDial';
import { SignalStrip } from '../components/dashboard/SignalStrip';
import { WeekRhythmCard } from '../components/dashboard/WeekRhythmCard';
import { QuickLinksCard } from '../components/dashboard/QuickLinksCard';

function getHeroMessage(loggedCount, totalSignals) {
  if (loggedCount === 0) {
    return 'A fresh page for today. Start with a glass of water, a few pages, or one slow breath.';
  }
  if (loggedCount < 3) {
    return `${loggedCount} of ${totalSignals} signals logged so far. One small step keeps the rhythm going.`;
  }
  if (loggedCount < totalSignals) {
    return `${loggedCount} of ${totalSignals} signals logged. You’re shaping a balanced day at your own pace.`;
  }
  return 'All six signals are logged. Today has a little of everything.';
}

export function DashboardPage() {
  usePageTitle('Today');
  const today = useToday();
  const todayKey = toDateKey(today);
  const { state } = usePlanner();

  const summary = useMemo(() => getDaySummary(state, todayKey), [state, todayKey]);
  const weekProgress = useMemo(
    () => getWeekProgress(state, summary.weekKey),
    [state, summary.weekKey],
  );

  const monday = parseDateKey(summary.weekKey);
  const weekRangeLabel = monday ? formatWeekRange(monday) : '';
  const greeting = getGreeting();

  return (
    <div className="flex flex-col gap-6 md:gap-8">
      <section className="hero p-6 sm:p-8 lg:p-12" aria-labelledby="hero-heading">
        <div className="hero__stars" aria-hidden="true" />
        <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-6">
          <div className="min-w-0">
            <p className="text-sm font-medium text-on-night-muted">{formatFullDate(today)}</p>
            <h1 id="hero-heading" className="mt-3 text-hero text-on-night">
              {greeting}.
            </h1>
            <p className="mt-4 max-w-lg text-base text-on-night-muted md:text-md">
              {getHeroMessage(summary.loggedCount, summary.totalSignals)}
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link to="/daily" className="btn btn--primary btn--lg">
                Open daily check-in
                <ArrowUpRight className="icon" aria-hidden="true" />
              </Link>
              <Link to="/week" className="btn btn--on-night btn--lg">
                Plan my week
              </Link>
            </div>
            <p className="mt-4 text-xs text-on-night-muted">
              No account, no cloud. Your planner lives in this browser.
            </p>
          </div>

          <div className="min-w-0">
            <OrbitDial summary={summary} />
          </div>
        </div>
      </section>

      <SignalStrip summary={summary} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-7">
          <WeekRhythmCard
            weekKey={summary.weekKey}
            todayKey={todayKey}
            progress={weekProgress}
            weekRangeLabel={weekRangeLabel}
          />
        </div>
        <div className="min-w-0 lg:col-span-5">
          <QuickLinksCard />
        </div>
      </div>
    </div>
  );
}
