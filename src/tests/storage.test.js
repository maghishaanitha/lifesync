import { describe, expect, it } from 'vitest';
import { LIMITS, MOOD_IDS, STORAGE_KEY } from '../lib/constants';
import {
  createEmptyState,
  loadState,
  normalizeDay,
  normalizeState,
  saveState,
} from '../lib/storage';

function memoryStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem(key) {
      return map.has(key) ? map.get(key) : null;
    },
    setItem(key, value) {
      map.set(key, String(value));
    },
    removeItem(key) {
      map.delete(key);
    },
    dump() {
      return Object.fromEntries(map);
    },
  };
}

describe('createEmptyState', () => {
  it('returns fresh defaults with every collection present', () => {
    const a = createEmptyState();
    const b = createEmptyState();
    expect(a).toEqual({
      version: 1,
      settings: { waterGoal: 8, readingGoal: 20, workoutGoal: 4 },
      days: {},
      weeks: {},
      ideas: [],
    });
    expect(a).not.toBe(b);
    expect(a.settings).not.toBe(b.settings);
  });
});

describe('normalizeDay', () => {
  it('clamps counters and ratings, and drops invalid moods', () => {
    expect(
      normalizeDay({
        water: 99,
        reading: -4,
        energy: 7,
        focus: 3.5,
        mood: 'ecstatic',
        moodNote: 'hello',
      }),
    ).toEqual({ water: 16, reading: 0, energy: null, focus: null, mood: null, moodNote: 'hello' });

    expect(normalizeDay({ energy: 5, focus: 1, mood: 'calm', moodNote: '' })).toEqual({
      water: 0,
      reading: 0,
      energy: 5,
      focus: 1,
      mood: 'calm',
      moodNote: '',
    });
  });

  it('returns null for empty or non-object days', () => {
    expect(normalizeDay({ water: 0, reading: 0 })).toBeNull();
    expect(normalizeDay({ moodNote: '   ' })).toBeNull();
    expect(normalizeDay(null)).toBeNull();
    expect(normalizeDay('day')).toBeNull();
    expect(normalizeDay([])).toBeNull();
  });

  it('keeps every supported mood id', () => {
    for (const mood of MOOD_IDS) {
      expect(normalizeDay({ mood })?.mood).toBe(mood);
    }
  });

  it('preserves typed whitespace in notes, strips control characters, and caps length', () => {
    const day = normalizeDay({ moodNote: `  a\u0000b\tc  \n` });
    expect(day.moodNote).toBe('  ab\tc  \n');
    const long = normalizeDay({ moodNote: 'x'.repeat(LIMITS.moodNote.max + 50) });
    expect(long.moodNote).toHaveLength(LIMITS.moodNote.max);
  });
});

describe('normalizeState', () => {
  it('never throws and returns a complete empty state for hostile input', () => {
    const empty = createEmptyState();
    for (const raw of [null, undefined, 'text', 42, [], true, { days: 'nope' }]) {
      const result = normalizeState(raw);
      expect(result).toEqual(empty);
    }
  });

  it('does not mutate its input', () => {
    const raw = {
      settings: { waterGoal: 999, readingGoal: -5, workoutGoal: 'four' },
      days: { '2026-12-21': { water: 4, reading: 10, mood: 'tired', moodNote: 'rest day' } },
      weeks: {},
      ideas: [],
    };
    const snapshot = JSON.stringify(raw);
    normalizeState(raw);
    expect(JSON.stringify(raw)).toBe(snapshot);
  });

  it('clamps settings into their supported ranges and falls back to defaults', () => {
    expect(
      normalizeState({
        settings: { waterGoal: 0, readingGoal: 99999, workoutGoal: 3.6 },
      }).settings,
    ).toEqual({ waterGoal: 1, readingGoal: 1000, workoutGoal: 4 });

    expect(
      normalizeState({
        settings: { waterGoal: 'x', readingGoal: null, workoutGoal: Number.NaN },
      }).settings,
    ).toEqual({ waterGoal: 8, readingGoal: 20, workoutGoal: 4 });

    expect(normalizeState({ settings: { waterGoal: 12, readingGoal: 35, workoutGoal: 5 } }).settings)
      .toEqual({ waterGoal: 12, readingGoal: 35, workoutGoal: 5 });
  });

  it('drops invalid day keys and empty days', () => {
    const state = normalizeState({
      days: {
        '2026-12-21': { water: 2 },
        '2026-02-30': { water: 5 },
        'tomorrow': { water: 5 },
        '2026-12-22': { water: 0, reading: 0, energy: null, mood: null, moodNote: '' },
      },
    });
    expect(Object.keys(state.days)).toEqual(['2026-12-21']);
    expect(state.days['2026-12-21'].water).toBe(2);
  });

  it('keeps only Monday-keyed weeks, drops non-week days, and cleans tasks', () => {
    const task = (overrides) => ({
      id: 'shared',
      day: '2026-12-21',
      title: '  Walk   the dog ',
      time: '07:30',
      done: true,
      createdAt: '2026-12-20T08:00:00.000Z',
      ...overrides,
    });

    const state = normalizeState(
      {
        weeks: {
          '2026-12-21': {
            workouts: [
              '2026-12-22',
              '2026-12-28', // Monday of the following week: outside this week
              '2026-12-22', // duplicate
              '2026-12-27', // Sunday of the same week: valid
            ],
            tasks: [
              task({}),
              task({ id: 'shared', day: '2026-12-28', title: 'Outside the week' }),
              task({ id: 'shared', day: '2026-12-23', title: '   ' }),
              task({
                id: 'shared',
                day: '2026-12-24',
                title: 'Stretch\u0000  before\u0007 bed',
                time: '25:00',
                done: 'yes',
                createdAt: 'garbage',
              }),
              'not a task',
            ],
          },
          '2026-12-27': { workouts: ['2026-12-27'], tasks: [] },
          '2026-12-30': { workouts: ['2026-12-30'] },
          'not-a-week': { workouts: ['2026-12-21'] },
        },
      },
      { now: '2026-12-27T12:00:00.000Z' },
    );

    expect(Object.keys(state.weeks)).toEqual(['2026-12-21']);
    const week = state.weeks['2026-12-21'];
    expect(week.workouts).toEqual(['2026-12-22', '2026-12-27']);
    expect(week.tasks).toHaveLength(2);

    const [first, second] = week.tasks;
    expect(first.id).toBe('shared');
    expect(first.title).toBe('Walk the dog');
    expect(first.time).toBe('07:30');
    expect(first.done).toBe(true);

    // Duplicate ids are replaced, invalid values fall back safely.
    expect(second.id).not.toBe('shared');
    expect(second.id).toMatch(/^task_/);
    expect(second.title).toBe('Stretch before bed');
    expect(second.time).toBe('');
    expect(second.done).toBe(false);
    expect(second.createdAt).toBe('2026-12-27T12:00:00.000Z');
  });

  it('drops workouts for days outside the week and empties the week when nothing is left', () => {
    const state = normalizeState({
      weeks: {
        '2026-12-21': { workouts: ['2026-12-28'], tasks: [] },
        '2026-12-28': { workouts: ['2026-12-28'], tasks: [] },
      },
    });
    expect(state.weeks['2026-12-21']).toBeUndefined();
    expect(state.weeks['2026-12-28'].workouts).toEqual(['2026-12-28']);
  });

  it('caps the number of tasks in a week', () => {
    const tasks = Array.from({ length: LIMITS.tasksPerWeek + 5 }, (_, index) => ({
      id: `task-${index}`,
      day: '2026-12-21',
      title: `Task ${index}`,
    }));
    const state = normalizeState({ weeks: { '2026-12-21': { workouts: [], tasks } } });
    expect(state.weeks['2026-12-21'].tasks).toHaveLength(LIMITS.tasksPerWeek);
  });

  it('cleans ideas: trims outer whitespace, keeps inner line breaks, drops empty bodies, dedupes ids', () => {
    const state = normalizeState(
      {
        ideas: [
          { id: 'dup', title: '  First   idea ', body: '\n line one\nline two \n', createdAt: '2026-12-01T09:00:00.000Z' },
          { id: 'dup', title: 42, body: 'Second body', createdAt: 'garbage' },
          { id: 'empty', title: 'Only a title', body: '   \n ' },
          { id: 'body', body: 'No title needed' },
          null,
          'string idea',
        ],
      },
      { now: '2026-12-27T12:00:00.000Z' },
    );

    expect(state.ideas).toHaveLength(3);
    expect(state.ideas[0]).toEqual({
      id: 'dup',
      title: 'First idea',
      body: 'line one\nline two',
      createdAt: '2026-12-01T09:00:00.000Z',
    });
    expect(state.ideas[1].id).not.toBe('dup');
    expect(state.ideas[1].title).toBe('');
    expect(state.ideas[1].createdAt).toBe('2026-12-27T12:00:00.000Z');
    expect(state.ideas[2].title).toBe('');
    expect(state.ideas[2].body).toBe('No title needed');
  });

  it('caps title, body and list sizes', () => {
    const state = normalizeState({
      ideas: Array.from({ length: LIMITS.ideas + 10 }, (_, index) => ({
        id: `idea-${index}`,
        title: 'T'.repeat(500),
        body: 'B'.repeat(5000),
        createdAt: '2026-12-01T09:00:00.000Z',
      })),
    });
    expect(state.ideas).toHaveLength(LIMITS.ideas);
    expect(state.ideas[0].title).toHaveLength(LIMITS.ideaTitle.max);
    expect(state.ideas[0].body).toHaveLength(LIMITS.ideaBody.max);
  });
});

describe('loadState and saveState', () => {
  it('reports unavailable storage instead of throwing', () => {
    expect(loadState(null).status).toBe('unavailable');
    expect(loadState(null).state).toEqual(createEmptyState());

    const throwing = {
      getItem() {
        throw new Error('blocked');
      },
    };
    expect(loadState(throwing).status).toBe('unavailable');
    expect(saveState(createEmptyState(), throwing)).toBe(false);
    expect(saveState(createEmptyState(), null)).toBe(false);
  });

  it('treats missing or blank data as an empty planner', () => {
    expect(loadState(memoryStorage()).status).toBe('empty');
    expect(loadState(memoryStorage({ [STORAGE_KEY]: '' })).status).toBe('empty');
    expect(loadState(memoryStorage()).state).toEqual(createEmptyState());
  });

  it('recovers from corrupt JSON without crashing', () => {
    for (const value of ['{not json', 'undefined', '"just a string"', '42', 'null', '[1,2]']) {
      const result = loadState(memoryStorage({ [STORAGE_KEY]: value }));
      expect(result.status).toBe('corrupt');
      expect(result.state).toEqual(createEmptyState());
    }
  });

  it('loads valid data, sanitizing anything suspicious', () => {
    const stored = JSON.stringify({
      version: 99,
      settings: { waterGoal: 10, readingGoal: 30, workoutGoal: 5 },
      days: { '2026-12-27': { water: 3, reading: 12, energy: 4, focus: 2, mood: 'calm', moodNote: 'easy start' } },
      weeks: {
        '2026-12-21': {
          workouts: ['2026-12-21'],
          tasks: [{ id: 't1', day: '2026-12-22', title: 'Plan the week', time: '09:00', done: false, createdAt: '2026-12-20T08:00:00.000Z' }],
        },
      },
      ideas: [{ id: 'i1', title: 'Read more', body: 'Twenty minutes after lunch.', createdAt: '2026-12-26T08:00:00.000Z' }],
      unknownField: { anything: true },
    });

    const { state, status } = loadState(memoryStorage({ [STORAGE_KEY]: stored }));
    expect(status).toBe('ok');
    expect(state.version).toBe(1);
    expect(state.settings).toEqual({ waterGoal: 10, readingGoal: 30, workoutGoal: 5 });
    expect(state.days['2026-12-27'].water).toBe(3);
    expect(state.weeks['2026-12-21'].tasks[0].title).toBe('Plan the week');
    expect(state.ideas).toHaveLength(1);
    expect(state).not.toHaveProperty('unknownField');
  });

  it('saves the state as JSON under the versioned key', () => {
    const storage = memoryStorage();
    const state = createEmptyState();
    state.days['2026-12-27'] = { water: 5, reading: 0, energy: null, focus: null, mood: null, moodNote: '' };

    expect(saveState(state, storage)).toBe(true);
    const saved = JSON.parse(storage.getItem(STORAGE_KEY));
    expect(saved.days['2026-12-27'].water).toBe(5);
    expect(loadState(storage)).toMatchObject({ status: 'ok' });
  });

  it('returns false when storage refuses the write (quota or private mode)', () => {
    const full = {
      getItem() {
        return null;
      },
      setItem() {
        throw new Error('QuotaExceededError');
      },
    };
    expect(saveState(createEmptyState(), full)).toBe(false);
  });
});
