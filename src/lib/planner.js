import {
  ENERGY_LABELS,
  EXPENSE_CATEGORIES,
  EXPENSE_CATEGORY_LABELS,
  FOCUS_LABELS,
  GLASS_ML,
  MOOD_LABELS,
  SIGNAL_KEYS,
} from './constants';
import {
  getWeekDays,
  getWeekKey,
  isMonthKey,
  isWeekKey,
  parseDateKey,
  toDateKey,
} from './dates';

export const EMPTY_DAY = Object.freeze({
  water: 0,
  reading: 0,
  energy: null,
  focus: null,
  mood: null,
  moodNote: '',
});

export const EMPTY_WEEK = Object.freeze({
  workouts: Object.freeze([]),
  tasks: Object.freeze([]),
});

function clamp01(value) {
  if (!Number.isFinite(value)) return 0;
  if (value < 0) return 0;
  if (value > 1) return 1;
  return value;
}

function toPercent(ratio) {
  return Math.round(clamp01(ratio) * 100);
}

export function getDayEntry(state, dateKey) {
  return state.days[dateKey] ?? EMPTY_DAY;
}

export function getWeekEntry(state, weekKey) {
  return state.weeks[weekKey] ?? EMPTY_WEEK;
}

export function getGlassesToLiters(glasses) {
  const liters = (glasses * GLASS_ML) / 1000;
  return `${Number(liters.toFixed(2))} L`;
}

/** Timed tasks come first in clock order; untimed tasks follow in creation order. */
export function sortTasks(tasks) {
  return tasks
    .map((task, index) => ({ task, index }))
    .sort((a, b) => {
      const timeA = a.task.time;
      const timeB = b.task.time;
      if (timeA && timeB && timeA !== timeB) return timeA < timeB ? -1 : 1;
      if (timeA && !timeB) return -1;
      if (!timeA && timeB) return 1;
      if (a.task.createdAt !== b.task.createdAt) {
        return a.task.createdAt < b.task.createdAt ? -1 : 1;
      }
      return a.index - b.index;
    })
    .map(({ task }) => task);
}

export function sortIdeasNewestFirst(ideas) {
  return ideas
    .map((idea, index) => ({ idea, index }))
    .sort((a, b) => {
      if (a.idea.createdAt !== b.idea.createdAt) {
        return a.idea.createdAt < b.idea.createdAt ? 1 : -1;
      }
      return a.index - b.index;
    })
    .map(({ idea }) => idea);
}

export function getTasksForWeek(state, weekKey) {
  return sortTasks(getWeekEntry(state, weekKey).tasks);
}

export function groupTasksByDay(tasks, weekDays) {
  const groups = {};
  for (const date of weekDays) {
    groups[toDateKey(date)] = [];
  }
  for (const task of tasks) {
    if (groups[task.day]) groups[task.day].push(task);
  }
  for (const key of Object.keys(groups)) {
    groups[key] = sortTasks(groups[key]);
  }
  return groups;
}

/**
 * Weekly task progress for a Monday-keyed week.
 * Returns zeros for an empty or invalid week; never throws.
 */
export function getWeekProgress(state, weekKey) {
  const emptyDays = () => [];
  const monday = isWeekKey(weekKey) ? parseDateKey(weekKey) : null;
  if (!monday) {
    return { total: 0, done: 0, percent: 0, days: emptyDays() };
  }

  const week = getWeekEntry(state, weekKey);
  const buckets = new Map(
    getWeekDays(monday).map((date) => [toDateKey(date), { total: 0, done: 0 }]),
  );

  for (const task of week.tasks) {
    const bucket = buckets.get(task.day);
    if (!bucket) continue;
    bucket.total += 1;
    if (task.done) bucket.done += 1;
  }

  let total = 0;
  let done = 0;
  const days = [];
  for (const date of getWeekDays(monday)) {
    const dateKey = toDateKey(date);
    const bucket = buckets.get(dateKey);
    total += bucket.total;
    done += bucket.done;
    days.push({
      dateKey,
      date,
      total: bucket.total,
      done: bucket.done,
      percent: bucket.total > 0 ? toPercent(bucket.done / bucket.total) : 0,
    });
  }

  return {
    total,
    done,
    percent: total > 0 ? toPercent(done / total) : 0,
    days,
  };
}

/** Weekly workout completion against the weekly goal. */
export function getWorkoutProgress(state, weekKey) {
  const monday = isWeekKey(weekKey) ? parseDateKey(weekKey) : null;
  const goal = state.settings.workoutGoal;
  const week = getWeekEntry(state, weekKey);
  let done = 0;
  if (monday) {
    const validDays = new Set(getWeekDays(monday).map(toDateKey));
    done = week.workouts.filter((key) => validDays.has(key)).length;
  }
  return {
    done,
    goal,
    remaining: Math.max(0, goal - done),
    percent: toPercent(goal > 0 ? done / goal : 0),
    met: done >= goal,
  };
}

/**
 * One function produces every statement about a day. Dashboard cells, the
 * orbit dial, and the Daily Planner all read from this summary, so counts and
 * labels can never disagree.
 */
export function getDaySummary(state, dateKey) {
  const date = parseDateKey(dateKey);
  const weekKey = date ? getWeekKey(date) : getWeekKey();
  const day = getDayEntry(state, dateKey);
  const { waterGoal, readingGoal } = state.settings;

  const week = getWeekEntry(state, weekKey);
  const workoutToday = week.workouts.includes(dateKey);
  const workout = getWorkoutProgress(state, weekKey);

  const waterRatio = clamp01(day.water / waterGoal);
  const readingRatio = clamp01(day.reading / readingGoal);
  const energyRatio = day.energy === null ? 0 : day.energy / 5;
  const focusRatio = day.focus === null ? 0 : day.focus / 5;
  const moodRatio = day.mood ? 1 : 0;

  const signals = {
    water: {
      logged: day.water > 0,
      met: day.water >= waterGoal,
      value: day.water,
      goal: waterGoal,
      liters: getGlassesToLiters(day.water),
      goalLiters: getGlassesToLiters(waterGoal),
      ratio: waterRatio,
      remaining: Math.max(0, waterGoal - day.water),
    },
    reading: {
      logged: day.reading > 0,
      met: day.reading >= readingGoal,
      value: day.reading,
      goal: readingGoal,
      ratio: readingRatio,
      remaining: Math.max(0, readingGoal - day.reading),
    },
    workout: {
      logged: workoutToday,
      done: workoutToday,
      ratio: workoutToday ? 1 : 0,
      weeklyDone: workout.done,
      weeklyGoal: workout.goal,
      weeklyRemaining: workout.remaining,
      weeklyPercent: workout.percent,
      weeklyMet: workout.met,
    },
    energy: {
      logged: day.energy !== null,
      value: day.energy,
      ratio: energyRatio,
      label: day.energy === null ? null : ENERGY_LABELS[day.energy],
    },
    focus: {
      logged: day.focus !== null,
      value: day.focus,
      ratio: focusRatio,
      label: day.focus === null ? null : FOCUS_LABELS[day.focus],
    },
    mood: {
      logged: day.mood !== null,
      mood: day.mood,
      label: day.mood === null ? null : MOOD_LABELS[day.mood],
      note: day.moodNote,
      ratio: moodRatio,
    },
  };

  const loggedCount = SIGNAL_KEYS.reduce(
    (count, key) => count + (signals[key].logged ? 1 : 0),
    0,
  );
  const balance = clamp01(
    (waterRatio + readingRatio + (workoutToday ? 1 : 0) + energyRatio + focusRatio + moodRatio) /
      6,
  );

  return {
    dateKey,
    weekKey,
    day,
    signals,
    loggedCount,
    totalSignals: SIGNAL_KEYS.length,
    balance,
    balancePercent: Math.round(balance * 100),
  };
}

/** Short descriptor under a dial or progress meter. */
export function describeDayProgress(loggedCount, total = 6) {
  if (loggedCount <= 0) return 'Nothing logged yet';
  if (loggedCount >= total) return 'All signals logged';
  return `${loggedCount} of ${total} signals logged`;
}

/* ------------------------------------------------------------------ Notes */

/** Pinned notes first, then most recently updated. Never mutates the input. */
export function sortNotes(notes) {
  return notes
    .map((note, index) => ({ note, index }))
    .sort((a, b) => {
      if (a.note.pinned !== b.note.pinned) return a.note.pinned ? -1 : 1;
      if (a.note.updatedAt !== b.note.updatedAt) {
        return a.note.updatedAt < b.note.updatedAt ? 1 : -1;
      }
      return a.index - b.index;
    })
    .map(({ note }) => note);
}

/** Case-insensitive search across note titles and bodies. */
export function filterNotes(notes, query) {
  const needle = String(query ?? '').trim().toLowerCase();
  if (!needle) return notes;
  return notes.filter(
    (note) =>
      note.title.toLowerCase().includes(needle) || note.body.toLowerCase().includes(needle),
  );
}

/* --------------------------------------------------------------- Expenses */

/** Newest spending day first; within a day, most recently added first. */
export function sortExpenses(expenses) {
  return expenses
    .map((expense, index) => ({ expense, index }))
    .sort((a, b) => {
      if (a.expense.date !== b.expense.date) return a.expense.date < b.expense.date ? 1 : -1;
      if (a.expense.createdAt !== b.expense.createdAt) {
        return a.expense.createdAt < b.expense.createdAt ? 1 : -1;
      }
      return a.index - b.index;
    })
    .map(({ expense }) => expense);
}

export function getExpensesForMonth(expenses, monthKey) {
  if (!isMonthKey(monthKey)) return [];
  return expenses.filter((expense) => expense.date.startsWith(`${monthKey}-`));
}

function toCents(amount) {
  return Math.round(amount * 100);
}

/**
 * Month total, category breakdown and average, computed in integer cents so
 * totals never drift by a floating-point cent.
 */
export function getExpenseSummary(expenses, monthKey) {
  const monthExpenses = getExpensesForMonth(expenses, monthKey);
  const totals = new Map();
  let totalCents = 0;

  for (const expense of monthExpenses) {
    const cents = toCents(expense.amount);
    totalCents += cents;
    const bucket = totals.get(expense.category) ?? { cents: 0, count: 0 };
    bucket.cents += cents;
    bucket.count += 1;
    totals.set(expense.category, bucket);
  }

  const byCategory = EXPENSE_CATEGORIES.filter((category) => totals.has(category.id))
    .map((category) => {
      const bucket = totals.get(category.id);
      return {
        category: category.id,
        label: EXPENSE_CATEGORY_LABELS[category.id],
        tone: category.tone,
        total: bucket.cents / 100,
        count: bucket.count,
        sharePercent:
          totalCents > 0 ? Math.round((bucket.cents / totalCents) * 100) : 0,
        cents: bucket.cents,
      };
    })
    .sort((a, b) => b.cents - a.cents)
    .map((item) => ({
      category: item.category,
      label: item.label,
      tone: item.tone,
      total: item.total,
      count: item.count,
      sharePercent: item.sharePercent,
    }));

  const total = totalCents / 100;
  return {
    monthKey,
    total,
    count: monthExpenses.length,
    average: monthExpenses.length > 0 ? total / monthExpenses.length : 0,
    topCategory: byCategory[0] ?? null,
    byCategory,
  };
}
