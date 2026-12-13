export const EVENT_CATEGORIES = [
  'Music',
  'Technology',
  'Theatre',
  'Sports',
  'Art',
  'Food',
] as const;

export function formatMoney(minorUnits: number): string {
  if (minorUnits === 0) return 'Free';
  // Older local seed rows stored rupee values in the paise column. Keep those
  // rows readable while newly seeded production values continue to use paise.
  const amount = minorUnits < 10_000 ? minorUnits : minorUnits / 100;
  return Number.isInteger(amount) ? `₹${amount.toLocaleString('en-IN')}` : `₹${amount.toFixed(2)}`;
}

export function formatEventDate(value: string): string {
  return new Date(value).toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export function formatEventTime(value: string): string {
  return new Date(value).toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatFullDateTime(value: string): string {
  return new Date(value).toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export function isWithinDays(value: string, days: number): boolean {
  const target = new Date(value).getTime();
  const now = Date.now();
  return target > now && target <= now + days * 86_400_000;
}

export function isPastEvent(value: string): boolean {
  return new Date(value).getTime() <= Date.now();
}

export function isDemoEvent(eventCode: string): boolean {
  return eventCode.startsWith('GTHR-');
}
