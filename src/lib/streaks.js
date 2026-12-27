import { addDays, getWeekKey, isDateKey, parseDateKey, toDateKey } from './dates';
import { getWorkoutProgress } from './planner';

const MAX_DAY_LOOKBACK = 3660;
const MAX_WEEK_LOOKBACK = 520;

/**
 * Current streak counts consecutive local dates ending today (or yesterday
 * when today is still open). One missed full day resets it to zero.
 * Best is the longest run of meeting days on or before today.
 */
export function getDailyStreak(metDateKeys, todayKey) {
  if (!isDateKey(todayKey) || !(metDateKeys instanceof Set)) {
    return { current: 0, best: 0 };
  }
  const today = parseDateKey(todayKey);

  let current = 0;
  let cursor = today;
  if (!metDateKeys.has(toDateKey(cursor))) {
    cursor = addDays(cursor, -1);
  }
  while (metDateKeys.has(toDateKey(cursor)) && current < MAX_DAY_LOOKBACK) {
    current += 1;
    cursor = addDays(cursor, -1);
  }

  const pastKeys = [...metDateKeys].filter((key) => isDateKey(key) && key <= todayKey).sort();
  let best = 0;
  let run = 0;
  let previous = null;
  for (const key of pastKeys) {
    const date = parseDateKey(key);
    if (previous && toDateKey(addDays(previous, 1)) === key) run += 1;
    else run = 1;
    if (run > best) best = run;
    previous = date;
  }

  return { current, best: Math.max(best, current) };
}

/**
 * Weekly streak over Monday-keyed weeks. The current week only breaks the
 * streak once it has fully passed; an unfinished week is treated as open.
 */
export function getWeeklyStreak(metWeekKeys, todayKey) {
  if (!isDateKey(todayKey) || !(metWeekKeys instanceof Set)) {
    return { current: 0, best: 0 };
  }
  const thisMonday = parseDateKey(getWeekKey(parseDateKey(todayKey)));
  if (!thisMonday) return { current: 0, best: 0 };

  let current = 0;
  let cursor = thisMonday;
  if (!metWeekKeys.has(toDateKey(cursor))) {
    cursor = addDays(cursor, -7);
  }
  while (metWeekKeys.has(toDateKey(cursor)) && current < MAX_WEEK_LOOKBACK) {
    current += 1;
    cursor = addDays(cursor, -7);
  }

  const currentWeekKey = toDateKey(thisMonday);
  const pastKeys = [...metWeekKeys]
    .filter((key) => isDateKey(key) && key <= currentWeekKey)
    .sort();
  let best = 0;
  let run = 0;
  let previous = null;
  for (const key of pastKeys) {
    const date = parseDateKey(key);
    if (previous && toDateKey(addDays(previous, 7)) === key) run += 1;
    else run = 1;
    if (run > best) best = run;
    previous = date;
  }

  return { current, best: Math.max(best, current) };
}

/**
 * Four habit streaks, all keyed by local YYYY-MM-DD dates so a streak never
 * shifts because of UTC offsets. Goals are read from the current settings.
 */
export function getHabitStreaks(state, todayKey = toDateKey(new Date())) {
  const { waterGoal, readingGoal } = state.settings;

  const waterDays = new Set();
  const readingDays = new Set();
  const moodDays = new Set();
  for (const [dateKey, day] of Object.entries(state.days ?? {})) {
    if (!day) continue;
    if (day.water >= waterGoal) waterDays.add(dateKey);
    if (day.reading >= readingGoal) readingDays.add(dateKey);
    if (day.mood !== null && day.mood !== undefined) moodDays.add(dateKey);
  }

  const workoutWeeks = new Set();
  for (const weekKey of Object.keys(state.weeks ?? {})) {
    if (getWorkoutProgress(state, weekKey).met) workoutWeeks.add(weekKey);
  }

  const water = getDailyStreak(waterDays, todayKey);
  const reading = getDailyStreak(readingDays, todayKey);
  const workout = getWeeklyStreak(workoutWeeks, todayKey);
  const mood = getDailyStreak(moodDays, todayKey);
  const currentWeekKey = isDateKey(todayKey) ? getWeekKey(parseDateKey(todayKey)) : null;

  return [
    {
      id: 'water',
      label: 'Water goal',
      tone: 'water',
      unit: 'day',
      targetLabel: `${waterGoal} glasses a day`,
      current: water.current,
      best: water.best,
      doneToday: waterDays.has(todayKey),
    },
    {
      id: 'reading',
      label: 'Reading goal',
      tone: 'iris',
      unit: 'day',
      targetLabel: `${readingGoal} pages a day`,
      current: reading.current,
      best: reading.best,
      doneToday: readingDays.has(todayKey),
    },
    {
      id: 'workout',
      label: 'Workout goal',
      tone: 'leaf',
      unit: 'week',
      targetLabel: `${state.settings.workoutGoal} workouts a week`,
      current: workout.current,
      best: workout.best,
      doneToday: currentWeekKey ? workoutWeeks.has(currentWeekKey) : false,
    },
    {
      id: 'mood',
      label: 'Mood check-in',
      tone: 'rose',
      unit: 'day',
      targetLabel: 'Mood logged daily',
      current: mood.current,
      best: mood.best,
      doneToday: moodDays.has(todayKey),
    },
  ];
}
