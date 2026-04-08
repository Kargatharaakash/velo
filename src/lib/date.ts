import { addMonths, endOfMonth, format, parse, startOfMonth } from 'date-fns';

export function toMonthKey(date: Date | string) {
  const value = typeof date === 'string' ? new Date(date) : date;
  return format(value, 'yyyy-MM');
}

export function shiftMonthKey(monthKey: string, amount: number) {
  return toMonthKey(addMonths(startOfMonthFromKey(monthKey), amount));
}

export function startOfMonthFromKey(monthKey: string) {
  return startOfMonth(parse(monthKey, 'yyyy-MM', new Date()));
}

export function endOfMonthFromKey(monthKey: string) {
  return endOfMonth(parse(monthKey, 'yyyy-MM', new Date()));
}

export function formatMonthLabel(monthKey: string) {
  return format(startOfMonthFromKey(monthKey), 'MMMM yyyy');
}

export function formatDateLabel(date: string) {
  return format(new Date(date), 'EEE, d MMM');
}

export function toStorageDate(date: Date) {
  return format(date, "yyyy-MM-dd'T'HH:mm:ss.SSSxxx");
}

export function todayStorageDate() {
  return toStorageDate(new Date());
}
