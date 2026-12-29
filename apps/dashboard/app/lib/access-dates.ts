const DAY_MS = 24 * 60 * 60 * 1000;

/** Access with this many days left or fewer is shown as ending soon. */
export const ENDING_SOON_DAYS = 7;

/** Whole days left, counting a started day as one (so the last day shows 1, not 0). */
export function daysLeft(expiresAt: string, now = Date.now()): number {
  return Math.max(0, Math.ceil((new Date(expiresAt).getTime() - now) / DAY_MS));
}

/** When access would end after adding `days`: on top of what is running, or from now. */
export function endAfterAdding(days: number, expiresAt?: string, now = Date.now()): Date {
  const from = expiresAt ? Math.max(now, new Date(expiresAt).getTime()) : now;
  return new Date(from + days * DAY_MS);
}

/** "27 Jan 2027": the month as a word, so day and month can't be mixed up. */
export function adminDate(value: string | Date): string {
  return new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function dayCount(n: number): string {
  return n === 1 ? "1 day" : `${n} days`;
}
