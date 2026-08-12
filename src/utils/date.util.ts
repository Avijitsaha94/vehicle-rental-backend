/**
 * All dates in this system are plain calendar dates ('YYYY-MM-DD'), no time-of-day.
 * We parse them as UTC to avoid local-timezone off-by-one bugs when doing date math.
 */

const MS_PER_DAY = 24 * 60 * 60 * 1000;

/** Parse a 'YYYY-MM-DD' string into a UTC Date at midnight. */
export function parseDateOnly(dateStr: string): Date {
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

/** Format a UTC Date back to 'YYYY-MM-DD'. */
export function formatDateOnly(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/**
 * Inclusive number of days between two date-only strings.
 * Same start/end date counts as 1 day (per assignment spec).
 */
export function inclusiveDaysBetween(startStr: string, endStr: string): number {
  const start = parseDateOnly(startStr);
  const end = parseDateOnly(endStr);
  const diff = Math.round((end.getTime() - start.getTime()) / MS_PER_DAY);
  return diff + 1;
}

/**
 * Given a 'YYYY-MM' string, return the first and last calendar day of that month
 * as 'YYYY-MM-DD' strings.
 */
export function getMonthRange(monthStr: string): { start: string; end: string } {
  const [year, month] = monthStr.split('-').map(Number);
  const firstDay = new Date(Date.UTC(year, month - 1, 1));
  const lastDay = new Date(Date.UTC(year, month, 0)); // day 0 of next month = last day of this month
  return { start: formatDateOnly(firstDay), end: formatDateOnly(lastDay) };
}

/** Later of two date-only strings. */
export function maxDate(a: string, b: string): string {
  return parseDateOnly(a).getTime() >= parseDateOnly(b).getTime() ? a : b;
}

/** Earlier of two date-only strings. */
export function minDate(a: string, b: string): string {
  return parseDateOnly(a).getTime() <= parseDateOnly(b).getTime() ? a : b;
}

/**
 * Clamp a rental's [start,end] range to the requested month's [monthStart,monthEnd].
 * Returns null if the rental does not intersect the month at all.
 */
export function clampRangeToMonth(
  rentalStart: string,
  rentalEnd: string,
  monthStart: string,
  monthEnd: string,
): { start: string; end: string } | null {
  const clampedStart = maxDate(rentalStart, monthStart);
  const clampedEnd = minDate(rentalEnd, monthEnd);

  if (parseDateOnly(clampedStart).getTime() > parseDateOnly(clampedEnd).getTime()) {
    return null; // no overlap with this month
  }
  return { start: clampedStart, end: clampedEnd };
}

/** Validate a 'YYYY-MM' string format and that it represents a real month. */
export function isValidMonthString(monthStr: string): boolean {
  if (!/^\d{4}-\d{2}$/.test(monthStr)) return false;
  const [, month] = monthStr.split('-').map(Number);
  return month >= 1 && month <= 12;
}

/** Validate a 'YYYY-MM-DD' string format and that it represents a real calendar date. */
export function isValidDateString(dateStr: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const d = parseDateOnly(dateStr);
  return formatDateOnly(d) === dateStr;
}
