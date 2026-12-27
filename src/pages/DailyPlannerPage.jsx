import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Settings2 } from 'lucide-react';
import { usePlanner } from '../context/PlannerContext';
import { useToast } from '../context/ToastContext';
import { useToday } from '../hooks/useToday';
import { usePageTitle } from '../hooks/usePageTitle';
import { LIMITS } from '../lib/constants';
import {
  formatFullDate,
  isDateKey,
  parseDateKey,
  shiftDateKey,
  toDateKey,
} from '../lib/dates';
import { getDaySummary, getWorkoutProgress } from '../lib/planner';
import { PageHeading } from '../components/ui/PageHeading';
import { GoalsDialog } from '../components/daily/GoalsDialog';
import { WaterCard } from '../components/daily/WaterCard';
import { ReadingCard } from '../components/daily/ReadingCard';
import { WorkoutsCard } from '../components/daily/WorkoutsCard';
import { EnergyFocusCard } from '../components/daily/EnergyFocusCard';
import { BreathingCard } from '../components/daily/BreathingCard';
import { MoodCard } from '../components/daily/MoodCard';

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export function DailyPlannerPage() {
  usePageTitle('Daily Planner');
  const today = useToday();
  const todayKey = toDateKey(today);

  const [searchParams, setSearchParams] = useSearchParams();
  const rawDate = searchParams.get('date');
  const parsedParam = parseDateKey(rawDate);
  const requestedKey = parsedParam ? toDateKey(parsedParam) : todayKey;
  // Days in the future cannot be logged ahead of time.
  const selectedKey = requestedKey > todayKey ? todayKey : requestedKey;
  const selectedDate = parseDateKey(selectedKey) ?? today;
  const isToday = selectedKey === todayKey;

  // Keep the address bar honest: bad or future dates snap back to a real day.
  useEffect(() => {
    if (rawDate !== null && rawDate !== selectedKey) {
      setSearchParams({ date: selectedKey }, { replace: true });
    }
  }, [rawDate, selectedKey, setSearchParams]);

  const {
    state,
    updateSettings,
    updateDay,
    toggleWorkout,
  } = usePlanner();
  const { notify } = useToast();
  const [goalsOpen, setGoalsOpen] = useState(false);

  const summary = useMemo(() => getDaySummary(state, selectedKey), [state, selectedKey]);
  const week = state.weeks[summary.weekKey];
  const workouts = week?.workouts ?? [];
  const workoutProgress = useMemo(
    () => getWorkoutProgress(state, summary.weekKey),
    [state, summary.weekKey],
  );

  const { day, signals } = summary;

  const goToDate = (nextKey) => {
    if (!isDateKey(nextKey) || nextKey > todayKey) return;
    if (nextKey === todayKey) setSearchParams({});
    else setSearchParams({ date: nextKey });
  };

  const previousKey = shiftDateKey(selectedKey, -1);
  const nextKey = shiftDateKey(selectedKey, 1);
  const canGoNext = nextKey !== null && nextKey <= todayKey;

  const handleDateInput = (event) => {
    const value = event.target.value;
    if (!isDateKey(value)) return;
    goToDate(value > todayKey ? todayKey : value);
  };

  const handleSaveGoals = (nextSettings) => {
    updateSettings(nextSettings);
    setGoalsOpen(false);
    notify('Daily goals updated.');
  };

  return (
    <div className="flex flex-col gap-6 md:gap-8">
      <PageHeading
        title="Daily Planner"
        description="Small check-ins that add up to a steadier day. Everything saves the moment you change it."
      >
        <button
          type="button"
          className="btn btn--secondary"
          onClick={() => setGoalsOpen(true)}
        >
          <Settings2 className="icon" aria-hidden="true" />
          Edit goals
        </button>
      </PageHeading>

      <section className="card p-4 sm:p-5" aria-label="Choose a day">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <p className="font-display text-xl font-bold leading-tight text-ink md:text-2xl">
                {formatFullDate(selectedDate)}
              </p>
              {isToday ? (
                <span className="tag tag--sun">Today</span>
              ) : (
                <span className="tag tag--outline">Past day</span>
              )}
            </div>
            <p className="mt-1.5 text-sm text-ink-muted">
              {isToday
                ? 'Check in as your day unfolds.'
                : 'You’re looking back at an earlier day. Changes still save right away.'}{' '}
              <span className="font-medium text-ink-soft">
                {summary.loggedCount} of {summary.totalSignals} signals logged.
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              className="btn btn--secondary btn--icon"
              aria-label="Previous day"
              onClick={() => goToDate(previousKey)}
            >
              <ChevronLeft className="icon" aria-hidden="true" />
            </button>

            <div className="min-w-0">
              <label htmlFor="daily-date" className="sr-only">
                Jump to a date (today or earlier)
              </label>
              <input
                id="daily-date"
                className="field__control w-auto"
                type="date"
                value={selectedKey}
                max={todayKey}
                onChange={handleDateInput}
              />
            </div>

            <button
              type="button"
              className="btn btn--secondary btn--icon"
              aria-label="Next day"
              onClick={() => goToDate(nextKey)}
              disabled={!canGoNext}
            >
              <ChevronRight className="icon" aria-hidden="true" />
            </button>

            <button
              type="button"
              className="btn btn--secondary"
              onClick={() => goToDate(todayKey)}
              disabled={isToday}
            >
              Today
            </button>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-6">
        <div className="min-w-0 lg:col-span-7">
          <WaterCard
            water={day.water}
            goal={state.settings.waterGoal}
            onSetWater={(value) =>
              updateDay(selectedKey, {
                water: clamp(value, LIMITS.water.min, LIMITS.water.max),
              })
            }
          />
        </div>

        <div className="min-w-0 lg:col-span-5">
          <ReadingCard
            pages={day.reading}
            goal={state.settings.readingGoal}
            onPagesChange={(value) =>
              updateDay(selectedKey, {
                reading: clamp(value, LIMITS.reading.min, LIMITS.reading.max),
              })
            }
          />
        </div>

        <div className="min-w-0 lg:col-span-5">
          <WorkoutsCard
            weekKey={summary.weekKey}
            workouts={workouts}
            progress={workoutProgress}
            todayKey={todayKey}
            onToggle={(dateKey) => toggleWorkout(summary.weekKey, dateKey)}
          />
        </div>

        <div className="min-w-0 lg:col-span-7">
          <EnergyFocusCard
            dateKey={selectedKey}
            energy={day.energy}
            focus={day.focus}
            onEnergyChange={(rating) => updateDay(selectedKey, { energy: rating })}
            onFocusChange={(rating) => updateDay(selectedKey, { focus: rating })}
          />
        </div>

        <div className="min-w-0 lg:col-span-5">
          <BreathingCard />
        </div>

        <div className="min-w-0 lg:col-span-7">
          <MoodCard
            dateKey={selectedKey}
            mood={day.mood}
            note={signals.mood.note}
            onMoodChange={(moodId) => updateDay(selectedKey, { mood: moodId })}
            onNoteChange={(note) => updateDay(selectedKey, { moodNote: note })}
          />
        </div>
      </div>

      {goalsOpen ? (
        <GoalsDialog
          settings={state.settings}
          onSave={handleSaveGoals}
          onClose={() => setGoalsOpen(false)}
        />
      ) : null}
    </div>
  );
}
