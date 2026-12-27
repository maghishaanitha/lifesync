import { describe, expect, it } from 'vitest';
import { plannerReducer } from '../context/plannerReducer';
import { createEmptyState } from '../lib/storage';

const TODAY = '2026-12-27';
const WEEK = '2026-12-21';

describe('plannerReducer', () => {
  it('sanitizes every day patch through normalizeState', () => {
    const start = createEmptyState();
    const next = plannerReducer(start, {
      type: 'day/patch',
      dateKey: TODAY,
      patch: {
        water: 99,
        reading: -10,
        energy: 4.2,
        focus: 5,
        mood: 'moody',
        moodNote: 'a'.repeat(400),
      },
    });

    expect(next.days[TODAY]).toMatchObject({
      water: 16,
      reading: 0,
      energy: null,
      focus: 5,
      mood: null,
    });
    expect(next.days[TODAY].moodNote).toHaveLength(280);

    const merged = plannerReducer(next, {
      type: 'day/patch',
      dateKey: TODAY,
      patch: { mood: 'calm', moodNote: 'slow morning ' },
    });
    expect(merged.days[TODAY]).toMatchObject({ water: 16, focus: 5, mood: 'calm', moodNote: 'slow morning ' });
  });

  it('drops day patches for invalid dates', () => {
    const start = createEmptyState();
    const next = plannerReducer(start, {
      type: 'day/patch',
      dateKey: '2026-02-30',
      patch: { water: 4 },
    });
    expect(next.days).toEqual({});
  });

  it('clamps settings updates', () => {
    const next = plannerReducer(createEmptyState(), {
      type: 'settings/update',
      patch: { waterGoal: 50, readingGoal: 0, workoutGoal: 6 },
    });
    expect(next.settings).toEqual({ waterGoal: 16, readingGoal: 1, workoutGoal: 6 });
  });

  it('toggles workouts on and off within a week', () => {
    const added = plannerReducer(createEmptyState(), {
      type: 'workout/toggle',
      weekKey: WEEK,
      dateKey: TODAY,
    });
    expect(added.weeks[WEEK].workouts).toEqual([TODAY]);

    const removed = plannerReducer(added, {
      type: 'workout/toggle',
      weekKey: WEEK,
      dateKey: TODAY,
    });
    expect(removed.weeks[WEEK]).toBeUndefined();

    const invalid = plannerReducer(createEmptyState(), {
      type: 'workout/toggle',
      weekKey: WEEK,
      dateKey: '2026-12-28',
    });
    expect(invalid.weeks).toEqual({});
  });

  it('adds, updates, toggles and deletes tasks', () => {
    const added = plannerReducer(createEmptyState(), {
      type: 'task/add',
      weekKey: WEEK,
      task: {
        id: 'task_1',
        day: '2026-12-22',
        title: '  Write   the plan ',
        time: '',
        done: false,
        createdAt: '2026-12-20T08:00:00.000Z',
      },
    });
    expect(added.weeks[WEEK].tasks).toHaveLength(1);
    expect(added.weeks[WEEK].tasks[0].title).toBe('Write the plan');

    const updated = plannerReducer(added, {
      type: 'task/update',
      weekKey: WEEK,
      taskId: 'task_1',
      patch: { id: 'hijacked', title: 'Write the plan v2', day: '2026-12-24', time: '08:15' },
    });
    expect(updated.weeks[WEEK].tasks[0]).toMatchObject({
      id: 'task_1',
      title: 'Write the plan v2',
      day: '2026-12-24',
      time: '08:15',
      done: false,
    });

    const toggled = plannerReducer(updated, {
      type: 'task/toggle',
      weekKey: WEEK,
      taskId: 'task_1',
    });
    expect(toggled.weeks[WEEK].tasks[0].done).toBe(true);

    const deleted = plannerReducer(toggled, {
      type: 'task/delete',
      weekKey: WEEK,
      taskId: 'task_1',
    });
    expect(deleted.weeks[WEEK]).toBeUndefined();
  });

  it('drops tasks scheduled outside their week', () => {
    const next = plannerReducer(createEmptyState(), {
      type: 'task/add',
      weekKey: WEEK,
      task: {
        id: 'task_outside',
        day: '2026-12-28',
        title: 'Next week task',
        time: '',
        done: false,
        createdAt: '2026-12-20T08:00:00.000Z',
      },
    });
    expect(next.weeks).toEqual({});
  });

  it('adds and deletes ideas, ignoring empty bodies', () => {
    const base = createEmptyState();
    const rejected = plannerReducer(base, {
      type: 'idea/add',
      idea: { id: 'i0', title: 'Title only', body: '   ', createdAt: '2026-12-27T10:00:00.000Z' },
    });
    expect(rejected.ideas).toEqual([]);

    const added = plannerReducer(base, {
      type: 'idea/add',
      idea: { id: 'i1', title: '', body: 'A real idea', createdAt: '2026-12-27T10:00:00.000Z' },
    });
    expect(added.ideas).toHaveLength(1);
    expect(added.ideas[0].title).toBe('');

    const deleted = plannerReducer(added, { type: 'idea/delete', id: 'i1' });
    expect(deleted.ideas).toEqual([]);
  });

  it('ignores unknown actions and returns the same state object', () => {
    const state = createEmptyState();
    expect(plannerReducer(state, { type: 'nope' })).toBe(state);
  });
});
