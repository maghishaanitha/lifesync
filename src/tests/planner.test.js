import { describe, expect, it } from 'vitest';
import { getWeekDays, toDateKey } from '../lib/dates';
import {
  EMPTY_DAY,
  getDayEntry,
  getDaySummary,
  getGlassesToLiters,
  getTasksForWeek,
  getWeekEntry,
  getWeekProgress,
  getWorkoutProgress,
  groupTasksByDay,
  sortIdeasNewestFirst,
  sortTasks,
} from '../lib/planner';
import { createEmptyState } from '../lib/storage';

const WEEK = '2026-12-21';

function stateWith(overrides = {}) {
  return {
    ...createEmptyState(),
    ...overrides,
    settings: { ...createEmptyState().settings, ...(overrides.settings ?? {}) },
  };
}

describe('lookups', () => {
  it('returns stable empty defaults for missing days and weeks', () => {
    const state = createEmptyState();
    expect(getDayEntry(state, '2026-12-27')).toBe(EMPTY_DAY);
    expect(getWeekEntry(state, WEEK).workouts).toEqual([]);
    expect(getWeekEntry(state, WEEK).tasks).toEqual([]);
    // The same frozen default is returned every time, so selectors stay cheap.
    expect(getWeekEntry(state, WEEK)).toBe(getWeekEntry(state, WEEK));
    expect(getDayEntry(state, '2026-12-27')).toBe(getDayEntry(state, '2026-12-27'));
  });

  it('converts glasses to liters without trailing zeros', () => {
    expect(getGlassesToLiters(0)).toBe('0 L');
    expect(getGlassesToLiters(1)).toBe('0.25 L');
    expect(getGlassesToLiters(8)).toBe('2 L');
    expect(getGlassesToLiters(9)).toBe('2.25 L');
  });
});

describe('getDaySummary', () => {
  it('describes an empty day honestly', () => {
    const summary = getDaySummary(createEmptyState(), '2026-12-27');
    expect(summary.loggedCount).toBe(0);
    expect(summary.totalSignals).toBe(6);
    expect(summary.balance).toBe(0);
    expect(summary.balancePercent).toBe(0);
    expect(summary.weekKey).toBe(WEEK);
    expect(summary.signals.water).toMatchObject({
      logged: false,
      met: false,
      value: 0,
      goal: 8,
      remaining: 8,
      liters: '0 L',
    });
    expect(summary.signals.workout).toMatchObject({
      logged: false,
      done: false,
      weeklyDone: 0,
      weeklyGoal: 4,
      weeklyRemaining: 4,
    });
    expect(summary.signals.energy.value).toBeNull();
    expect(summary.signals.mood.logged).toBe(false);
  });

  it('counts each logged signal once and separates logging from meeting a goal', () => {
    const state = stateWith({
      days: {
        '2026-12-27': {
          water: 3,
          reading: 25,
          energy: 4,
          focus: null,
          mood: 'calm',
          moodNote: 'long walk',
        },
      },
      weeks: { [WEEK]: { workouts: ['2026-12-27'], tasks: [] } },
    });
    const summary = getDaySummary(state, '2026-12-27');

    expect(summary.loggedCount).toBe(5);
    expect(summary.signals.water.logged).toBe(true);
    expect(summary.signals.water.met).toBe(false);
    expect(summary.signals.water.remaining).toBe(5);
    expect(summary.signals.reading.logged).toBe(true);
    expect(summary.signals.reading.met).toBe(true);
    expect(summary.signals.reading.remaining).toBe(0);
    expect(summary.signals.workout.logged).toBe(true);
    expect(summary.signals.workout.weeklyDone).toBe(1);
    expect(summary.signals.energy).toMatchObject({ logged: true, value: 4, label: 'Good' });
    expect(summary.signals.focus.logged).toBe(false);
    expect(summary.signals.mood).toMatchObject({ logged: true, mood: 'calm', label: 'Calm', note: 'long walk' });

    // (3/8 + 1 + 1 + 4/5 + 0 + 1) / 6 = 0.69583...
    expect(summary.balance).toBeCloseTo(0.6958333333, 6);
    expect(summary.balancePercent).toBe(70);
  });

  it('reports a fully logged, fully met day at 100%', () => {
    const state = stateWith({
      days: {
        '2026-12-27': { water: 8, reading: 20, energy: 5, focus: 5, mood: 'joyful', moodNote: '' },
      },
      weeks: { [WEEK]: { workouts: ['2026-12-23', '2026-12-27'], tasks: [] } },
    });
    const summary = getDaySummary(state, '2026-12-27');
    expect(summary.loggedCount).toBe(6);
    expect(summary.balance).toBe(1);
    expect(summary.balancePercent).toBe(100);
    expect(summary.signals.workout.weeklyDone).toBe(2);
    expect(summary.signals.workout.weeklyMet).toBe(false);
  });

  it('clamps ratios when a day goes over its goals and reflects a lowered target', () => {
    const state = stateWith({
      settings: { waterGoal: 4, readingGoal: 100 },
      days: {
        '2026-12-27': { water: 10, reading: 150, energy: 5, focus: 5, mood: 'calm', moodNote: '' },
      },
      weeks: { [WEEK]: { workouts: ['2026-12-27'], tasks: [] } },
    });
    const summary = getDaySummary(state, '2026-12-27');
    expect(summary.signals.water.ratio).toBe(1);
    expect(summary.signals.water.met).toBe(true);
    expect(summary.signals.water.remaining).toBe(0);
    expect(summary.signals.reading.ratio).toBe(1);
    expect(summary.signals.reading.remaining).toBe(0);
    expect(summary.balance).toBe(1);
  });

  it('uses the selected day, not today, for the daily workout flag', () => {
    const state = stateWith({
      weeks: { [WEEK]: { workouts: ['2026-12-22'], tasks: [] } },
    });
    const tuesday = getDaySummary(state, '2026-12-22');
    const wednesday = getDaySummary(state, '2026-12-23');
    expect(tuesday.signals.workout.logged).toBe(true);
    expect(tuesday.signals.workout.weeklyDone).toBe(1);
    expect(wednesday.signals.workout.logged).toBe(false);
    expect(wednesday.signals.workout.weeklyDone).toBe(1);
  });
});

describe('workout progress', () => {
  it('counts only days that belong to the week and caps the percentage at 100', () => {
    const state = stateWith({
      weeks: {
        [WEEK]: {
          workouts: ['2026-12-21', '2026-12-23', '2026-12-25', '2026-12-27'],
          tasks: [],
        },
      },
    });
    const progress = getWorkoutProgress(state, WEEK);
    expect(progress).toEqual({ done: 4, goal: 4, remaining: 0, percent: 100, met: true });

    const partial = stateWith({ weeks: { [WEEK]: { workouts: ['2026-12-22'], tasks: [] } } });
    expect(getWorkoutProgress(partial, WEEK)).toEqual({
      done: 1,
      goal: 4,
      remaining: 3,
      percent: 25,
      met: false,
    });
  });

  it('ignores stray days and invalid week keys', () => {
    const state = stateWith({
      weeks: { [WEEK]: { workouts: ['2026-12-22', '2026-12-28'], tasks: [] } },
    });
    expect(getWorkoutProgress(state, WEEK).done).toBe(1);
    expect(getWorkoutProgress(state, 'not-a-week')).toEqual({
      done: 0,
      goal: 4,
      remaining: 4,
      percent: 0,
      met: false,
    });
  });
});

describe('sorting and grouping', () => {
  const task = (id, time, createdAt, extra = {}) => ({
    id,
    day: '2026-12-21',
    title: `Task ${id}`,
    time,
    done: false,
    createdAt,
    ...extra,
  });

  it('sorts timed tasks first by clock time, then untimed tasks by creation order', () => {
    const tasks = [
      task('late', '18:00', '2026-12-20T10:00:00.000Z'),
      task('untimed-b', '', '2026-12-20T09:00:00.000Z'),
      task('early', '07:30', '2026-12-20T11:00:00.000Z'),
      task('untimed-a', '', '2026-12-20T09:00:00.000Z'),
      task('mid', '09:00', '2026-12-20T08:00:00.000Z'),
      task('early-2', '07:30', '2026-12-20T08:00:00.000Z'),
    ];
    expect(sortTasks(tasks).map((item) => item.id)).toEqual([
      'early-2',
      'early',
      'mid',
      'late',
      'untimed-b',
      'untimed-a',
    ]);
    expect(sortTasks(tasks)).not.toBe(tasks);
    expect(tasks[0].id).toBe('late');
  });

  it('groups every day of the week even when empty', () => {
    const days = getWeekDays(new Date(2026, 11, 23));
    const groups = groupTasksByDay(
      [task('a', '09:00', 'x', { day: '2026-12-23' }), task('b', '', 'y', { day: '2026-12-21' })],
      days,
    );
    expect(Object.keys(groups)).toEqual(days.map(toDateKey));
    expect(groups['2026-12-21'].map((item) => item.id)).toEqual(['b']);
    expect(groups['2026-12-23'].map((item) => item.id)).toEqual(['a']);
    expect(groups['2026-12-27']).toEqual([]);
  });

  it('returns a sorted copy of the week tasks and never mutates the state', () => {
    const original = [
      task('b', '', '2026-12-20T10:00:00.000Z'),
      task('a', '08:00', '2026-12-20T11:00:00.000Z'),
    ];
    const state = stateWith({ weeks: { [WEEK]: { workouts: [], tasks: original } } });
    expect(getTasksForWeek(state, WEEK).map((item) => item.id)).toEqual(['a', 'b']);
    expect(state.weeks[WEEK].tasks.map((item) => item.id)).toEqual(['b', 'a']);
    expect(getTasksForWeek(state, '2026-12-28')).toEqual([]);
  });

  it('sorts ideas newest first and keeps ties stable', () => {
    const ideas = [
      { id: 'old', createdAt: '2026-12-01T08:00:00.000Z' },
      { id: 'new-a', createdAt: '2026-12-20T08:00:00.000Z' },
      { id: 'mid', createdAt: '2026-12-10T08:00:00.000Z' },
      { id: 'new-b', createdAt: '2026-12-20T08:00:00.000Z' },
    ];
    expect(sortIdeasNewestFirst(ideas).map((idea) => idea.id)).toEqual([
      'new-a',
      'new-b',
      'mid',
      'old',
    ]);
    expect(ideas.map((idea) => idea.id)).toEqual(['old', 'new-a', 'mid', 'new-b']);
  });
});

describe('weekly task progress', () => {
  const days = getWeekDays(new Date(2026, 11, 21)).map(toDateKey);

  it('returns zeros and seven day buckets for an empty week', () => {
    const progress = getWeekProgress(createEmptyState(), WEEK);
    expect(progress.total).toBe(0);
    expect(progress.done).toBe(0);
    expect(progress.percent).toBe(0);
    expect(progress.days).toHaveLength(7);
    expect(progress.days.every((day) => day.total === 0 && day.done === 0 && day.percent === 0)).toBe(true);
  });

  it('returns safe zeros for a malformed week key', () => {
    expect(getWeekProgress(createEmptyState(), 'not-a-week')).toEqual({
      total: 0,
      done: 0,
      percent: 0,
      days: [],
    });
    expect(getWeekProgress(createEmptyState(), '2026-12-27').days).toEqual([]);
  });

  it('aggregates daily and weekly completion per day, including partial days', () => {
    const tasks = [
      { id: '1', day: '2026-12-21', title: 'A', time: '', done: true, createdAt: 'a' },
      { id: '2', day: '2026-12-21', title: 'B', time: '', done: false, createdAt: 'b' },
      { id: '3', day: '2026-12-23', title: 'C', time: '', done: true, createdAt: 'c' },
      { id: '4', day: '2026-12-23', title: 'D', time: '', done: true, createdAt: 'd' },
      { id: '5', day: '2026-12-23', title: 'E', time: '', done: true, createdAt: 'e' },
      { id: '6', day: '2026-12-28', title: 'Outside', time: '', done: true, createdAt: 'f' },
    ];
    const state = stateWith({ weeks: { [WEEK]: { workouts: [], tasks } } });
    const progress = getWeekProgress(state, WEEK);

    expect(progress.total).toBe(5);
    expect(progress.done).toBe(4);
    expect(progress.percent).toBe(80);
    expect(progress.days.map((day) => day.dateKey)).toEqual(days);
    expect(progress.days.map((day) => `${day.done}/${day.total}`)).toEqual([
      '1/2',
      '0/0',
      '3/3',
      '0/0',
      '0/0',
      '0/0',
      '0/0',
    ]);
    expect(progress.days[0].percent).toBe(50);
    expect(progress.days[2].percent).toBe(100);
  });
});
