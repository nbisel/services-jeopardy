import { addDaysStr } from "./rules";

/**
 * A one-off team event played on a fixed run of past calendar dates.
 * To run a future event, change these three values.
 * `start` should be a Monday so each week ends on a Sunday wager day.
 */
export const EVENT = {
  name: "Services Holiday Party Event",
  start: "2026-11-16", // Monday
  end: "2026-11-29", // Sunday (inclusive)
} as const;

/** Every date in the event, in order (inclusive of start and end). */
export function eventDates(): string[] {
  const dates: string[] = [];
  for (let d: string = EVENT.start; d <= EVENT.end; d = addDaysStr(d, 1)) dates.push(d);
  return dates;
}

export function isEventDate(date: string): boolean {
  return date >= EVENT.start && date <= EVENT.end;
}

/** True when the page URL carries `?event`, used by the shareable event links. */
export function urlHasEventFlag(): boolean {
  if (typeof window === "undefined") return false;
  return new URLSearchParams(window.location.search).has("event");
}
