import {
  CURRENCY_CODES,
  DEFAULT_CURRENCY,
  DEFAULT_REMINDERS,
  DEFAULT_SETTINGS,
  DEFAULT_THEME,
  EXPENSE_CATEGORY_IDS,
  LIMITS,
  MOOD_IDS,
  SCHEMA_VERSION,
  STORAGE_KEY,
  THEME_IDS,
} from './constants';
import {
  getWeekDays,
  isDateKey,
  isIsoTimestamp,
  isWeekKey,
  isValidTime,
  parseDateKey,
  toDateKey,
} from './dates';

// Control characters are intentionally stripped from every saved text field.
// eslint-disable-next-line no-control-regex
const CONTROL_CHARACTERS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

export function isPlainObject(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function makeId(prefix = 'id') {
  if (typeof globalThis.crypto?.randomUUID === 'function') {
    return `${prefix}_${globalThis.crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

function clampInteger(value, min, max, fallback) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  const integer = Math.round(value);
  if (integer < min) return min;
  if (integer > max) return max;
  return integer;
}

function optionalRating(value) {
  if (value === null || value === undefined) return null;
  if (typeof value !== 'number' || !Number.isInteger(value)) return null;
  return value >= LIMITS.rating.min && value <= LIMITS.rating.max ? value : null;
}

/** Preserves interior whitespace while removing control characters. */
export function cleanLooseText(value, maxLength) {
  if (typeof value !== 'string') return '';
  return value.replace(CONTROL_CHARACTERS, '').slice(0, maxLength);
}

/** Single-line text field: trimmed and whitespace-collapsed. */
export function cleanLine(value, maxLength) {
  if (typeof value !== 'string') return '';
  return value
    .replace(CONTROL_CHARACTERS, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength)
    .trim();
}

/** Multi-line text field: outer whitespace trimmed, line breaks kept. */
export function cleanBlock(value, maxLength) {
  if (typeof value !== 'string') return '';
  return value.replace(CONTROL_CHARACTERS, '').trim().slice(0, maxLength).trim();
}

export function createEmptyState() {
  return {
    version: SCHEMA_VERSION,
    theme: DEFAULT_THEME,
    settings: { ...DEFAULT_SETTINGS },
    days: {},
    weeks: {},
    ideas: [],
    notes: [],
    expenses: [],
    reminders: DEFAULT_REMINDERS.map((reminder) => ({ ...reminder })),
  };
}

export function hasDayData(day) {
  if (!day) return false;
  return (
    day.water > 0 ||
    day.reading > 0 ||
    day.energy !== null ||
    day.focus !== null ||
    day.mood !== null ||
    (typeof day.moodNote === 'string' && day.moodNote.trim().length > 0)
  );
}

function normalizeSettings(raw) {
  const source = isPlainObject(raw) ? raw : {};
  return {
    waterGoal: clampInteger(
      source.waterGoal,
      LIMITS.waterGoal.min,
      LIMITS.waterGoal.max,
      DEFAULT_SETTINGS.waterGoal,
    ),
    readingGoal: clampInteger(
      source.readingGoal,
      LIMITS.readingGoal.min,
      LIMITS.readingGoal.max,
      DEFAULT_SETTINGS.readingGoal,
    ),
    workoutGoal: clampInteger(
      source.workoutGoal,
      LIMITS.workoutGoal.min,
      LIMITS.workoutGoal.max,
      DEFAULT_SETTINGS.workoutGoal,
    ),
    currency: CURRENCY_CODES.includes(source.currency)
      ? source.currency
      : DEFAULT_CURRENCY,
    remindersEnabled:
      typeof source.remindersEnabled === 'boolean'
        ? source.remindersEnabled
        : DEFAULT_SETTINGS.remindersEnabled,
  };
}

export function normalizeDay(raw) {
  if (!isPlainObject(raw)) return null;
  const day = {
    water: clampInteger(raw.water, LIMITS.water.min, LIMITS.water.max, 0),
    reading: clampInteger(raw.reading, LIMITS.reading.min, LIMITS.reading.max, 0),
    energy: optionalRating(raw.energy),
    focus: optionalRating(raw.focus),
    mood: MOOD_IDS.includes(raw.mood) ? raw.mood : null,
    moodNote: cleanLooseText(raw.moodNote, LIMITS.moodNote.max),
  };
  return hasDayData(day) ? day : null;
}

function claimId(rawId, prefix, usedIds) {
  const candidate =
    typeof rawId === 'string' && rawId.trim().length > 0
      ? rawId.trim().slice(0, 100)
      : makeId(prefix);
  let id = candidate;
  while (usedIds.has(id)) {
    id = makeId(prefix);
  }
  usedIds.add(id);
  return id;
}

function normalizeTask(raw, validDays, context) {
  if (!isPlainObject(raw)) return null;
  const title = cleanLine(raw.title, LIMITS.taskTitle.max);
  if (!title) return null;
  if (!validDays.includes(raw.day)) return null;
  return {
    id: claimId(raw.id, 'task', context.taskIds),
    day: raw.day,
    title,
    time: isValidTime(raw.time) ? raw.time : '',
    done: raw.done === true,
    createdAt: isIsoTimestamp(raw.createdAt)
      ? new Date(raw.createdAt).toISOString()
      : context.now,
  };
}

function normalizeWeek(raw, weekKey, context) {
  if (!isPlainObject(raw)) return null;
  const weekDate = parseDateKey(weekKey);
  if (!weekDate) return null;
  const validDays = getWeekDays(weekDate).map(toDateKey);

  const claimedWorkouts = new Set(
    Array.isArray(raw.workouts) ? raw.workouts.filter((key) => validDays.includes(key)) : [],
  );
  const workouts = validDays.filter((key) => claimedWorkouts.has(key));

  const tasks = [];
  if (Array.isArray(raw.tasks)) {
    for (const item of raw.tasks) {
      if (tasks.length >= LIMITS.tasksPerWeek) break;
      const task = normalizeTask(item, validDays, context);
      if (task) tasks.push(task);
    }
  }

  if (workouts.length === 0 && tasks.length === 0) return null;
  return { workouts, tasks };
}

function normalizeIdea(raw, context) {
  if (!isPlainObject(raw)) return null;
  const body = cleanBlock(raw.body, LIMITS.ideaBody.max);
  if (!body) return null;
  return {
    id: claimId(raw.id, 'idea', context.ideaIds),
    title: cleanLine(raw.title, LIMITS.ideaTitle.max),
    body,
    createdAt: isIsoTimestamp(raw.createdAt)
      ? new Date(raw.createdAt).toISOString()
      : context.now,
  };
}

function normalizeNote(raw, context) {
  if (!isPlainObject(raw)) return null;
  const title = cleanLine(raw.title, LIMITS.noteTitle.max);
  const body = cleanBlock(raw.body, LIMITS.noteBody.max);
  if (!title && !body) return null;
  const createdAt = isIsoTimestamp(raw.createdAt)
    ? new Date(raw.createdAt).toISOString()
    : context.now;
  const rawUpdated = isIsoTimestamp(raw.updatedAt)
    ? new Date(raw.updatedAt).toISOString()
    : createdAt;
  return {
    id: claimId(raw.id, 'note', context.noteIds),
    title,
    body,
    pinned: raw.pinned === true,
    createdAt,
    updatedAt: rawUpdated < createdAt ? createdAt : rawUpdated,
  };
}

function normalizeExpense(raw, context) {
  if (!isPlainObject(raw)) return null;
  if (typeof raw.amount !== 'number' || !Number.isFinite(raw.amount)) return null;
  const rounded = Math.round(raw.amount * 100) / 100;
  if (!(rounded > 0)) return null;
  if (!isDateKey(raw.date)) return null;
  return {
    id: claimId(raw.id, 'expense', context.expenseIds),
    amount: Math.min(rounded, LIMITS.expenseAmount.max),
    category: EXPENSE_CATEGORY_IDS.includes(raw.category) ? raw.category : 'other',
    note: cleanLine(raw.note, LIMITS.expenseNote.max),
    date: raw.date,
    createdAt: isIsoTimestamp(raw.createdAt)
      ? new Date(raw.createdAt).toISOString()
      : context.now,
  };
}

function normalizeReminder(raw, context) {
  if (!isPlainObject(raw)) return null;
  const label = cleanLine(raw.label, LIMITS.reminderLabel.max);
  if (!label || !isValidTime(raw.time)) return null;
  return {
    id: claimId(raw.id, 'reminder', context.reminderIds),
    label,
    time: raw.time,
    enabled: raw.enabled !== false,
  };
}

/**
 * Accepts any unknown value and returns a complete, safe planner state.
 * Never throws, never mutates its input, and drops only the parts it cannot trust.
 */
export function normalizeState(raw, options = {}) {
  const empty = createEmptyState();
  if (!isPlainObject(raw)) return empty;

  const now = isIsoTimestamp(options.now) ? new Date(options.now).toISOString() : new Date().toISOString();
  const context = {
    now,
    taskIds: new Set(),
    ideaIds: new Set(),
    noteIds: new Set(),
    expenseIds: new Set(),
    reminderIds: new Set(),
  };

  const days = {};
  if (isPlainObject(raw.days)) {
    for (const [dateKey, value] of Object.entries(raw.days)) {
      if (!isDateKey(dateKey)) continue;
      const day = normalizeDay(value);
      if (day) days[dateKey] = day;
    }
  }

  const weeks = {};
  if (isPlainObject(raw.weeks)) {
    for (const [weekKey, value] of Object.entries(raw.weeks)) {
      if (!isWeekKey(weekKey)) continue;
      const week = normalizeWeek(value, weekKey, context);
      if (week) weeks[weekKey] = week;
    }
  }

  const ideas = [];
  if (Array.isArray(raw.ideas)) {
    for (const item of raw.ideas) {
      if (ideas.length >= LIMITS.ideas) break;
      const idea = normalizeIdea(item, context);
      if (idea) ideas.push(idea);
    }
  }

  const notes = [];
  if (Array.isArray(raw.notes)) {
    for (const item of raw.notes) {
      if (notes.length >= LIMITS.notes) break;
      const note = normalizeNote(item, context);
      if (note) notes.push(note);
    }
  }

  const expenses = [];
  if (Array.isArray(raw.expenses)) {
    for (const item of raw.expenses) {
      if (expenses.length >= LIMITS.expenses) break;
      const expense = normalizeExpense(item, context);
      if (expense) expenses.push(expense);
    }
  }

  // Older (v1) saves have no reminders field at all: seed the starter pair.
  // An explicit empty array stays empty, so deleting every reminder sticks.
  const reminderSource =
    raw.reminders === undefined ? DEFAULT_REMINDERS : Array.isArray(raw.reminders) ? raw.reminders : [];
  const reminders = [];
  for (const item of reminderSource) {
    if (reminders.length >= LIMITS.reminders) break;
    const reminder = normalizeReminder(item, context);
    if (reminder) reminders.push(reminder);
  }

  return {
    version: SCHEMA_VERSION,
    theme: THEME_IDS.includes(raw.theme) ? raw.theme : DEFAULT_THEME,
    settings: normalizeSettings(raw.settings),
    days,
    weeks,
    ideas,
    notes,
    expenses,
    reminders,
  };
}

function getDefaultStorage() {
  try {
    if (typeof window === 'undefined') return null;
    return window.localStorage;
  } catch {
    return null;
  }
}

/**
 * Reads and sanitizes saved data.
 * @returns {{ state: object, status: 'ok' | 'empty' | 'corrupt' | 'unavailable' }}
 */
export function loadState(storage) {
  const store = storage === undefined ? getDefaultStorage() : storage;
  if (!store) {
    return { state: createEmptyState(), status: 'unavailable' };
  }

  let raw;
  try {
    raw = store.getItem(STORAGE_KEY);
  } catch {
    return { state: createEmptyState(), status: 'unavailable' };
  }

  if (raw === null || raw === undefined || raw === '') {
    return { state: createEmptyState(), status: 'empty' };
  }

  try {
    const parsed = JSON.parse(raw);
    if (!isPlainObject(parsed)) {
      return { state: createEmptyState(), status: 'corrupt' };
    }
    return { state: normalizeState(parsed), status: 'ok' };
  } catch {
    return { state: createEmptyState(), status: 'corrupt' };
  }
}

/** Writes the full state. Returns false instead of throwing when storage is blocked or full. */
export function saveState(state, storage) {
  const store = storage === undefined ? getDefaultStorage() : storage;
  if (!store) return false;
  try {
    store.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}
