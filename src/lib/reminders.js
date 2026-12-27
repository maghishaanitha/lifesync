import { isValidTime, toDateKey, toTimeKey } from './dates';

/** Stable identity for one reminder firing on one local date. */
export function getReminderFireKey(reminder, dateKey) {
  return `${reminder.id}|${dateKey}|${reminder.time}`;
}

/**
 * Reminders that should fire at `now`. A reminder fires once in its minute;
 * the caller records fire keys so re-renders and ticks cannot double-fire.
 */
export function getDueReminders(reminders, now = new Date(), firedKeys = new Set()) {
  if (!Array.isArray(reminders) || !(now instanceof Date) || Number.isNaN(now.getTime())) {
    return [];
  }
  const timeKey = toTimeKey(now);
  const dateKey = toDateKey(now);
  return reminders.filter(
    (reminder) =>
      reminder &&
      reminder.enabled === true &&
      isValidTime(reminder.time) &&
      reminder.time === timeKey &&
      !firedKeys.has(getReminderFireKey(reminder, dateKey)),
  );
}

/**
 * The next enabled reminder at or after `now`, rolled to tomorrow when
 * today's time has passed. Returns null when nothing is enabled.
 */
export function getNextReminder(reminders, now = new Date()) {
  if (!Array.isArray(reminders) || !(now instanceof Date) || Number.isNaN(now.getTime())) {
    return null;
  }
  let best = null;
  for (const reminder of reminders) {
    if (!reminder || reminder.enabled !== true || !isValidTime(reminder.time)) continue;
    const [hours, minutes] = reminder.time.split(':').map(Number);
    let at = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hours, minutes, 0, 0);
    if (at.getTime() <= now.getTime()) {
      at = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, hours, minutes, 0, 0);
    }
    if (!best || at.getTime() < best.at.getTime()) best = { reminder, at };
  }
  if (!best) return null;
  const inMinutes = Math.max(0, Math.round((best.at.getTime() - now.getTime()) / 60000));
  return {
    reminder: best.reminder,
    at: best.at,
    inMinutes,
    isToday: toDateKey(best.at) === toDateKey(now),
  };
}
