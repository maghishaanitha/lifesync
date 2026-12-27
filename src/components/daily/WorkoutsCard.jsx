import { Check, Dumbbell } from 'lucide-react';
import {
  formatMonthDay,
  formatWeekRange,
  getWeekDays,
  getWeekdayLong,
  getWeekdayShort,
  parseDateKey,
  toDateKey,
} from '../../lib/dates';
import { ProgressBar } from '../ui/ProgressBar';

export function WorkoutsCard({ weekKey, workouts, progress, todayKey, onToggle }) {
  const monday = parseDateKey(weekKey);
  const weekDates = monday ? getWeekDays(monday) : [];
  const doneSet = new Set(workouts);
  const { done, goal, remaining, percent, met } = progress;

  const helperText =
    done === 0
      ? 'Select a day when you move your body. Future days unlock on the day.'
      : met
        ? 'Weekly movement goal reached. Anything more is a bonus.'
        : `${remaining} workout${remaining === 1 ? '' : 's'} left to reach your weekly goal.`;

  return (
    <section
      id="workouts"
      className="card flex h-full flex-col p-5 md:p-6"
      aria-labelledby="workouts-heading"
    >
      <div className="panel-head flex-wrap">
        <div className="flex min-w-0 items-center gap-3">
          <span
            className="icon-tile"
            style={{
              '--nv-tile-bg': 'var(--nv-color-leaf-tint)',
              '--nv-tile-fg': 'var(--nv-color-leaf-deep)',
            }}
            aria-hidden="true"
          >
            <Dumbbell className="icon" />
          </span>
          <div className="min-w-0">
            <h2 id="workouts-heading" className="panel-title">
              Workouts
            </h2>
            <p className="panel-kicker mt-0.5">
              {monday ? formatWeekRange(monday) : 'This week'}
            </p>
          </div>
        </div>
        <span
          className={`tag ${met ? 'tag--leaf' : 'tag--outline'}`}
          aria-label={
            met ? 'Weekly workout goal met' : `${remaining} workout${remaining === 1 ? '' : 's'} left to reach the weekly goal`
          }
        >
          {met ? 'Goal met' : `${remaining} to go`}
        </span>
      </div>

      <div className="mt-5 flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <p className="font-display text-4xl font-bold leading-none tracking-tight text-ink">
          {done}
          <span className="text-xl font-semibold tracking-normal text-ink-muted"> / {goal}</span>
        </p>
        <p className="text-sm text-ink-muted">workouts this week</p>
      </div>

      <ProgressBar
        value={percent}
        label={`Weekly workout progress: ${done} of ${goal} workouts`}
        color="var(--nv-color-leaf)"
        className="mt-4"
      />

      <div
        className="mt-4 grid grid-cols-4 gap-2 sm:grid-cols-7"
        role="group"
        aria-label="Workout days for this week"
      >
        {weekDates.map((date) => {
          const dateKey = toDateKey(date);
          const isDone = doneSet.has(dateKey);
          const isToday = dateKey === todayKey;
          const isFuture = dateKey > todayKey;
          const longDay = getWeekdayLong(date);
          const readableDate = formatMonthDay(date);
          const stateLabel = isDone
            ? 'workout logged. Select to remove it.'
            : isFuture
              ? 'future day. You can log this workout on the day.'
              : 'not logged. Select to log a workout.';

          return (
            <button
              key={dateKey}
              type="button"
              className="workout-day"
              aria-pressed={isDone}
              aria-label={`${longDay}, ${readableDate}: ${stateLabel}`}
              data-today={isToday ? 'true' : 'false'}
              disabled={isFuture}
              onClick={() => onToggle(dateKey)}
            >
              <span className="workout-day__label">{getWeekdayShort(date)}</span>
              <span className="workout-day__date" aria-hidden="true">
                {isDone ? <Check className="icon icon--sm" /> : date.getDate()}
              </span>
            </button>
          );
        })}
      </div>

      <p className="mt-auto pt-4 text-xs leading-xs text-ink-muted">{helperText}</p>
    </section>
  );
}
