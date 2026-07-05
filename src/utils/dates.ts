import {
  addDays,
  differenceInCalendarDays,
  eachDayOfInterval,
  format,
  isAfter,
  isValid,
  parseISO,
} from 'date-fns';

export const ISO_DATE_FORMAT = 'yyyy-MM-dd';
export const DISPLAY_DATE_FORMAT = 'MMM d, yyyy';

export function toISODate(date: Date) {
  return format(date, ISO_DATE_FORMAT);
}

export function todayISO() {
  return toISODate(new Date());
}

export function formatDisplayDate(isoDate?: string | null) {
  if (!isoDate) {
    return 'Not set';
  }

  const parsed = parseISO(isoDate);
  return isValid(parsed) ? format(parsed, DISPLAY_DATE_FORMAT) : 'Invalid date';
}

export function isValidISODate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const parsed = parseISO(value);
  return isValid(parsed) && toISODate(parsed) === value;
}

export function getISODateRange(startDate: string, endDate: string) {
  const start = parseISO(startDate);
  const end = parseISO(endDate);

  if (!isValid(start) || !isValid(end) || isAfter(start, end)) {
    return [];
  }

  return eachDayOfInterval({ start, end }).map(toISODate);
}

export function inclusiveLength(startDate?: string | null, endDate?: string | null) {
  if (!startDate || !endDate) {
    return undefined;
  }

  const start = parseISO(startDate);
  const end = parseISO(endDate);

  if (!isValid(start) || !isValid(end) || isAfter(start, end)) {
    return undefined;
  }

  return differenceInCalendarDays(end, start) + 1;
}

export function addISODateDays(isoDate: string, days: number) {
  return toISODate(addDays(parseISO(isoDate), days));
}
