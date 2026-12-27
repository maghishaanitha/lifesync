import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { getWeekdayLong, getWeekdayShort, parseDateKey } from '../../lib/dates';
import { ProgressBar } from '../ui/ProgressBar';

export function WeekRhythmCard({ weekKey, todayKey, progress, weekRangeLabel }) {
  const monday = parseDateKey(weekKey);
  const dayNames = monday
    ? progress.days.map((day) => ({
        short: getWeekdayShort(day.date),
        long: getWeekdayLong(day.date),
      }))
    : [];

  return (
    <section aria-labelledby="weekly-progress-heading" className="card flex h-full flex-col p-5 md:p-6">
      <div className="panel-head">
        <div className="min-w-0">
          <h2 id="weekly-progress-heading" className="panel-title">
            Weekly task progress
          </h2>
          <p className="panel-kicker mt-1">{weekRangeLabel}</p>
        </div>
        <Link to={`/week?week=${weekKey}`} className="link shrink-0">
          Open My Week
          <ChevronRight className="icon icon--sm" aria-hidden="true" />
        </Link>
      </div>

      <div className="mt-6 flex flex-wrap items-end gap-x-3 gap-y-1">
        <p className="font-display text-4xl font-bold leading-none tracking-tight text-ink">
          {progress.percent}%
        </p>
        <p className="pb-0.5 text-sm text-ink-muted">
          {progress.total === 0
            ? 'No tasks planned yet'
            : `${progress.done} of ${progress.total} tasks done this week`}
        </p>
      </div>
      <ProgressBar
        value={progress.percent}
        label="Weekly task completion"
        color="var(--nv-color-ink)"
        className="mt-4"
      />

      <div className="mt-7 grid flex-1 grid-cols-7 gap-1.5 sm:gap-2">
        {progress.days.map((day, index) => {
          const names = dayNames[index] ?? { short: '', long: '' };
          const barPercent = day.total > 0 ? Math.max(10, day.percent) : 0;
          const isToday = day.dateKey === todayKey;
          return (
            <Link
              key={day.dateKey}
              to={`/week?week=${weekKey}#day-${day.dateKey}`}
              className={`group flex min-w-0 flex-col items-center gap-2 rounded-tile px-1 pb-1 pt-2 transition-colors hover:bg-surface-soft ${
                isToday ? 'bg-surface-soft' : ''
              }`}
              aria-label={`${names.long}: ${day.done} of ${day.total} tasks done. Open ${names.long} in My Week.`}
            >
              <span className={`text-2xs font-semibold ${isToday ? 'text-ink' : 'text-ink-muted'}`}>
                {names.short}
              </span>
              <span
                className="flex h-24 w-full max-w-8 items-end rounded-pill bg-surface-sunk p-1"
                aria-hidden="true"
              >
                <span
                  className="block w-full rounded-pill bg-ink transition-[height] duration-300 ease-out"
                  style={{ height: `${barPercent}%`, opacity: day.total > 0 ? 1 : 0 }}
                />
              </span>
              <span className="text-2xs font-medium tabular-nums text-ink-muted">
                {day.total > 0 ? `${day.done}/${day.total}` : '–'}
              </span>
            </Link>
          );
        })}
      </div>

      <p className="mt-4 text-xs leading-sm text-ink-muted">
        {progress.total === 0
          ? 'Add a few tasks in My Week and each day will start to fill in here.'
          : 'Each bar rises with the share of that day’s tasks you have completed.'}
      </p>
    </section>
  );
}
