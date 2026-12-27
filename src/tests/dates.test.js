import { describe, expect, it } from 'vitest';
import {
  addDays,
  formatMonthDay,
  formatTime,
  formatTimestamp,
  formatWeekRange,
  getGreeting,
  getWeekDays,
  getWeekKey,
  getWeekKeyFromParam,
  getWeekdayLong,
  getWeekdayShort,
  isDateKey,
  isIsoTimestamp,
  isWeekKey,
  isValidTime,
  msUntilNextDay,
  parseDateKey,
  shiftDateKey,
  startOfDay,
  startOfWeek,
  toDateKey,
} from '../lib/dates';

describe('local date keys', () => {
  it('formats local dates without UTC shifting', () => {
    expect(toDateKey(new Date(2026, 0, 5))).toBe('2026-01-05');
    expect(toDateKey(new Date(2026, 11, 31, 23, 59))).toBe('2026-12-31');
    expect(toDateKey(new Date(2026, 0, 1, 0, 1))).toBe('2026-01-01');
  });

  it('round-trips date keys at local midnight', () => {
    const date = parseDateKey('2026-12-27');
    expect(date).not.toBeNull();
    expect(date.getFullYear()).toBe(2026);
    expect(date.getMonth()).toBe(11);
    expect(date.getDate()).toBe(27);
    expect(date.getHours()).toBe(0);
    expect(toDateKey(date)).toBe('2026-12-27');
  });

  it('rejects malformed and impossible dates', () => {
    for (const bad of [
      '',
      '2026-1-1',
      '2026-02-30',
      '2025-02-29',
      '2026-13-01',
      '2026-00-10',
      'not-a-date',
      null,
      undefined,
      20261227,
    ]) {
      expect(isDateKey(bad)).toBe(false);
      expect(parseDateKey(bad)).toBeNull();
    }
    expect(isDateKey('2024-02-29')).toBe(true);
  });

  it('shifts date keys across month and year boundaries', () => {
    expect(shiftDateKey('2026-12-31', 1)).toBe('2027-01-01');
    expect(shiftDateKey('2027-01-01', -1)).toBe('2026-12-31');
    expect(shiftDateKey('2026-03-01', -1)).toBe('2026-02-28');
    expect(shiftDateKey('bad', 1)).toBeNull();
  });
});

describe('Monday-based weeks', () => {
  it('finds Monday for any day of the week', () => {
    // 2026-12-21 is a Monday, 2026-12-27 a Sunday.
    expect(toDateKey(startOfWeek(new Date(2026, 11, 27)))).toBe('2026-12-21');
    expect(toDateKey(startOfWeek(new Date(2026, 11, 21)))).toBe('2026-12-21');
    expect(toDateKey(startOfWeek(new Date(2026, 11, 23)))).toBe('2026-12-21');
    expect(getWeekKey(new Date(2026, 11, 27, 18, 30))).toBe('2026-12-21');
  });

  it('returns seven days Monday through Sunday', () => {
    const days = getWeekDays(new Date(2026, 11, 27));
    expect(days.map(toDateKey)).toEqual([
      '2026-12-21',
      '2026-12-22',
      '2026-12-23',
      '2026-12-24',
      '2026-12-25',
      '2026-12-26',
      '2026-12-27',
    ]);
    expect(days.map(getWeekdayShort)).toEqual([
      'Mon',
      'Tue',
      'Wed',
      'Thu',
      'Fri',
      'Sat',
      'Sun',
    ]);
    expect(getWeekdayLong(days[0])).toBe('Monday');
    expect(getWeekdayLong(days[6])).toBe('Sunday');
  });

  it('accepts only Mondays as week keys', () => {
    expect(isWeekKey('2026-12-21')).toBe(true);
    expect(isWeekKey('2026-12-28')).toBe(true);
    expect(isWeekKey('2026-12-27')).toBe(false);
    expect(isWeekKey('2026-12-22')).toBe(false);
    expect(isWeekKey('nope')).toBe(false);
  });

  it('snaps any date param to its Monday and rejects garbage', () => {
    expect(getWeekKeyFromParam('2026-12-23')).toBe('2026-12-21');
    expect(getWeekKeyFromParam('2026-12-21')).toBe('2026-12-21');
    expect(getWeekKeyFromParam('2026-12-27')).toBe('2026-12-21');
    expect(getWeekKeyFromParam('')).toBeNull();
    expect(getWeekKeyFromParam(null)).toBeNull();
    expect(getWeekKeyFromParam('2026-02-30')).toBeNull();
  });

  it('adds days across DST boundaries without losing the date', () => {
    const start = startOfDay(new Date(2026, 2, 7));
    expect(toDateKey(addDays(start, 2))).toBe('2026-03-09');
    expect(toDateKey(addDays(new Date(2026, 11, 31), 1))).toBe('2027-01-01');
  });
});

describe('formatting', () => {
  it('formats week ranges within a month, across months, and across years', () => {
    expect(formatWeekRange(parseDateKey('2026-12-21'))).toBe('December 21 – 27, 2026');
    expect(formatWeekRange(new Date(2026, 11, 27))).toBe('December 21 – 27, 2026');
    expect(formatWeekRange(parseDateKey('2026-12-28'))).toBe(
      'December 28, 2026 – January 3, 2027',
    );
    expect(formatWeekRange(parseDateKey('2025-12-29'))).toBe(
      'December 29, 2025 – January 4, 2026',
    );
  });

  it('validates 24-hour times and formats them for people', () => {
    expect(isValidTime('00:00')).toBe(true);
    expect(isValidTime('09:30')).toBe(true);
    expect(isValidTime('23:59')).toBe(true);
    expect(isValidTime('24:00')).toBe(false);
    expect(isValidTime('9:30')).toBe(false);
    expect(isValidTime('12:60')).toBe(false);
    expect(isValidTime('')).toBe(false);
    expect(isValidTime(null)).toBe(false);

    const formatted = formatTime('13:05').replace(/\s/g, ' ');
    expect(formatted).toBe('1:05 PM');
    expect(formatTime('00:15').replace(/\s/g, ' ')).toBe('12:15 AM');
    expect(formatTime('invalid')).toBe('');
  });

  it('formats month and day', () => {
    expect(formatMonthDay(new Date(2026, 11, 21))).toBe('Dec 21');
  });

  it('timestamps reject garbage and format valid ISO strings', () => {
    expect(isIsoTimestamp('2026-12-27T10:00:00.000Z')).toBe(true);
    expect(isIsoTimestamp('not a date')).toBe(false);
    expect(isIsoTimestamp('')).toBe(false);
    expect(formatTimestamp(new Date(Date.UTC(2026, 11, 27, 12, 0)).toISOString())).not.toBe('');
    expect(formatTimestamp('not a date')).toBe('');
    expect(formatTimestamp(123)).toBe('');
  });

  it('greets by local time of day', () => {
    expect(getGreeting(new Date(2026, 11, 27, 5, 0))).toBe('Good morning');
    expect(getGreeting(new Date(2026, 11, 27, 11, 59))).toBe('Good morning');
    expect(getGreeting(new Date(2026, 11, 27, 12, 0))).toBe('Good afternoon');
    expect(getGreeting(new Date(2026, 11, 27, 16, 59))).toBe('Good afternoon');
    expect(getGreeting(new Date(2026, 11, 27, 17, 0))).toBe('Good evening');
    expect(getGreeting(new Date(2026, 11, 27, 23, 59))).toBe('Good evening');
  });

  it('waits until the next local midnight', () => {
    const lateEvening = new Date(2026, 11, 27, 23, 59, 30);
    const wait = msUntilNextDay(lateEvening);
    expect(wait).toBeGreaterThanOrEqual(1000);
    expect(wait).toBeLessThanOrEqual(31000);
    expect(msUntilNextDay(new Date(2026, 11, 27, 12, 0))).toBeGreaterThan(12 * 3600 * 1000);
  });
});
