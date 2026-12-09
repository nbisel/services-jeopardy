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

/**
 * Event-only build: every page shows just the event's dates and scores, the
 * Today page opens on Day 1 and can only log event dates, and features tied to
 * "today" (Catch Up, the weekly/monthly/annual tabs, Solo Trivia) are hidden.
 * Set on the `holiday-party-event-only` branch only. Keep false on main.
 */
export const EVENT_ONLY: boolean = true;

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
