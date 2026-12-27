const DATE_KEY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

export const WEEKDAY_SHORT = Object.freeze(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']);
export const WEEKDAY_LONG = Object.freeze([
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
]);

const fullDateFormatter = new Intl.DateTimeFormat('en-US', {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
});
const monthDayFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
});
const monthLongFormatter = new Intl.DateTimeFormat('en-US', { month: 'long' });
const monthShortFormatter = new Intl.DateTimeFormat('en-US', { month: 'short' });
const yearFormatter = new Intl.DateTimeFormat('en-US', { year: 'numeric' });
const monthYearFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  year: 'numeric',
});
const monthYearShortFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  year: 'numeric',
});
const timestampFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
});
const timeFormatter = new Intl.DateTimeFormat('en-US', {
  hour: 'numeric',
  minute: '2-digit',
});

function pad2(value) {
  return String(value).padStart(2, '0');
}

/** Local-midnight copy of a date. */
export function startOfDay(date = new Date()) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

/** Local YYYY-MM-DD key. Never use toISOString(): it shifts the day in many time zones. */
export function toDateKey(date = new Date()) {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function parseDateKey(value) {
  if (typeof value !== 'string') return null;
  const match = DATE_KEY_PATTERN.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }
  return date;
}

export function isDateKey(value) {
  return parseDateKey(value) !== null;
}

export function addDays(date, amount) {
  const next = startOfDay(date);
  next.setDate(next.getDate() + amount);
  return next;
}

export function addMonths(date, amount) {
  const next = startOfDay(date);
  next.setMonth(next.getMonth() + amount, 1);
  return next;
}

/** Monday, local midnight, of the week that contains `date`. */
export function startOfWeek(date = new Date()) {
  const base = startOfDay(date);
  const offset = (base.getDay() + 6) % 7;
  return addDays(base, -offset);
}

export function getWeekKey(date = new Date()) {
  return toDateKey(startOfWeek(date));
}

export function getWeekDays(date = new Date()) {
  const monday = startOfWeek(date);
  return Array.from({ length: 7 }, (_, index) => addDays(monday, index));
}

export function isWeekKey(value) {
  const date = parseDateKey(value);
  if (!date) return false;
  return date.getDay() === 1;
}

export function getWeekKeyFromParam(value) {
  const date = parseDateKey(value);
  return date ? getWeekKey(date) : null;
}

export function formatFullDate(date) {
  return fullDateFormatter.format(date);
}

export function formatMonthDay(date) {
  return monthDayFormatter.format(date);
}

export function formatMonthLong(date) {
  return monthLongFormatter.format(date);
}

export function formatMonthShort(date) {
  return monthShortFormatter.format(date);
}

export function formatYear(date) {
  return yearFormatter.format(date);
}

/** "December 21 – 27, 2026", "December 28, 2026 – January 3, 2027". */
export function formatWeekRange(dateOrMonday) {
  const monday = startOfWeek(dateOrMonday);
  const sunday = addDays(monday, 6);
  const sameYear = monday.getFullYear() === sunday.getFullYear();
  const sameMonth = sameYear && monday.getMonth() === sunday.getMonth();

  if (sameMonth) {
    return `${formatMonthLong(monday)} ${monday.getDate()} – ${sunday.getDate()}, ${sunday.getFullYear()}`;
  }
  if (sameYear) {
    return `${formatMonthLong(monday)} ${monday.getDate()} – ${formatMonthLong(sunday)} ${sunday.getDate()}, ${sunday.getFullYear()}`;
  }
  return `${formatMonthLong(monday)} ${monday.getDate()}, ${monday.getFullYear()} – ${formatMonthLong(sunday)} ${sunday.getDate()}, ${sunday.getFullYear()}`;
}

export function getWeekdayIndex(date) {
  return (date.getDay() + 6) % 7;
}

export function getWeekdayShort(date) {
  return WEEKDAY_SHORT[getWeekdayIndex(date)];
}

export function getWeekdayLong(date) {
  return WEEKDAY_LONG[getWeekdayIndex(date)];
}

export function isValidTime(value) {
  return typeof value === 'string' && TIME_PATTERN.test(value);
}

export function formatTime(value) {
  if (!isValidTime(value)) return '';
  const [hours, minutes] = value.split(':').map(Number);
  const date = new Date(2000, 0, 1, hours, minutes);
  return timeFormatter.format(date);
}

export function formatTimestamp(iso) {
  if (typeof iso !== 'string') return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return timestampFormatter.format(date);
}

export function isIsoTimestamp(value) {
  return typeof value === 'string' && !Number.isNaN(new Date(value).getTime());
}

/** Local time-of-day greeting. */
export function getGreeting(date = new Date()) {
  const hour = date.getHours();
  if (hour >= 5 && hour < 12) return 'Good morning';
  if (hour >= 12 && hour < 17) return 'Good afternoon';
  return 'Good evening';
}

/** Milliseconds from `now` until the next local midnight. */
export function msUntilNextDay(now = new Date()) {
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 50);
  return Math.max(1000, next.getTime() - now.getTime());
}

/** Local YYYY-MM-DD plus day offset, used for date pickers. */
export function shiftDateKey(dateKey, amount) {
  const date = parseDateKey(dateKey);
  if (!date) return null;
  return toDateKey(addDays(date, amount));
}

/** Local YYYY-MM month key. */
export function getMonthKey(date = new Date()) {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}`;
}

export function parseMonthKey(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}$/.test(value)) return null;
  const [year, month] = value.split('-').map(Number);
  if (month < 1 || month > 12) return null;
  const date = new Date(year, month - 1, 1);
  return date.getFullYear() === year && date.getMonth() === month - 1 ? date : null;
}

export function isMonthKey(value) {
  return parseMonthKey(value) !== null;
}

export function formatMonthYear(date) {
  return monthYearFormatter.format(date);
}

export function formatMonthYearShort(date) {
  return monthYearShortFormatter.format(date);
}

/** Local HH:MM for reminder matching. */
export function toTimeKey(date = new Date()) {
  return `${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}
