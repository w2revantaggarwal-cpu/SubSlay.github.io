import { addDays, differenceInCalendarDays, format, isValid, parseISO, startOfDay } from 'date-fns';

export function relativeIsoDate(daysFromToday: number): string {
  return addDays(startOfDay(new Date()), daysFromToday).toISOString();
}

export function toDateInputValue(isoString: string): string {
  const parsed = parseISO(isoString);
  if (!isValid(parsed)) {
    return format(new Date(), 'yyyy-MM-dd');
  }
  return format(parsed, 'yyyy-MM-dd');
}

export function daysUntil(isoString: string): number {
  const parsed = parseISO(isoString);
  if (!isValid(parsed)) return 0;
  return differenceInCalendarDays(startOfDay(parsed), startOfDay(new Date()));
}

export function isWithinNextDays(isoString: string, maxDays: number): boolean {
  const diff = daysUntil(isoString);
  return diff >= 0 && diff <= maxDays;
}

export function isPastDate(dateInput: string): boolean {
  const parsed = parseISO(dateInput);
  if (!isValid(parsed)) return true;
  return differenceInCalendarDays(startOfDay(parsed), startOfDay(new Date())) < 0;
}

export function formatBillingDate(isoString: string): string {
  const parsed = parseISO(isoString);
  if (!isValid(parsed)) return '—';
  return format(parsed, 'MMM d, yyyy');
}

export function formatShortDate(isoString: string): string {
  const parsed = parseISO(isoString);
  if (!isValid(parsed)) return '—';
  return format(parsed, 'MMM d');
}
