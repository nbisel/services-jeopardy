import { describe, expect, it } from "vitest";
import type { Entry, ResultCode } from "./types";
import { EVENT, eventDates, isEventDate } from "./event";
import { rangeRaceData, rangeRows } from "./stats";
import { maxWager, weekdayMon0 } from "./rules";

let id = 0;
function e(player: string, date: string, result: ResultCode, amount: number): Entry {
  return {
    id: String(++id),
    player_id: player,
    player,
    date,
    result,
    amount,
    wager: null,
    edit_count: 0,
  };
}

describe("event dates", () => {
  it("covers two full Mon–Sun weeks, inclusive of both ends", () => {
    const d = eventDates();
    expect(d).toHaveLength(14);
    expect(d[0]).toBe(EVENT.start);
    expect(d[13]).toBe(EVENT.end);
    expect(weekdayMon0(d[0])).toBe(0);
    expect(weekdayMon0(d[6])).toBe(6);
    expect(weekdayMon0(d[13])).toBe(6);
  });

  it("isEventDate excludes the days either side", () => {
    expect(isEventDate("2026-11-15")).toBe(false);
    expect(isEventDate("2026-11-16")).toBe(true);
    expect(isEventDate("2026-11-29")).toBe(true);
    expect(isEventDate("2026-11-30")).toBe(false);
  });
});

describe("rangeRows", () => {
  const entries = [
    e("A", "2026-11-16", "correct", 200),
    e("A", "2026-11-21", "correct", 2000),
    e("A", "2026-11-22", "correct_wager", 1500),
    e("A", "2026-11-23", "incorrect", -200),
    e("B", "2026-11-18", "correct", 1000),
    e("B", "2026-11-29", "incorrect_wager", -500),
    e("A", "2026-11-15", "correct", 200), // before the event
    e("A", "2026-11-30", "correct", 200), // after the event
    e("C", "2026-12-01", "correct", 200), // not in the event at all
  ];

  it("places results by event day and splits totals per week", () => {
    const rows = rangeRows(entries, eventDates());
    expect(rows.map((r) => r.player)).toEqual(["A", "B"]);
    expect(rows[0].cells[0]).toBe("correct");
    expect(rows[0].cells[6]).toBe("correct_wager");
    expect(rows[0].weekTotals).toEqual([3700, -200]);
    expect(rows[0].total).toBe(3500);
    expect(rows[1].cells[13]).toBe("incorrect_wager");
    expect(rows[1].weekTotals).toEqual([1000, -500]);
  });

  it("breaks total ties alphabetically", () => {
    const rows = rangeRows(
      [e("Zed", "2026-11-16", "correct", 200), e("Amy", "2026-11-16", "correct", 200)],
      eventDates()
    );
    expect(rows.map((r) => r.player)).toEqual(["Amy", "Zed"]);
  });

  it("caps the first Sunday wager at that week's Mon–Sat total only", () => {
    expect(maxWager(entries, "A", "2026-11-22")).toBe(2200);
  });

  it("builds a cumulative race through the last played event day", () => {
    const race = rangeRaceData(entries, eventDates());
    expect(race.series).toEqual(["A", "B"]);
    expect(race.data).toHaveLength(14);
    expect(race.data[0]).toEqual({ day: 1, A: 200, B: 0 });
    expect(race.data[13]).toEqual({ day: 14, A: 3500, B: 500 });
  });

  it("returns nothing when no one has played the event", () => {
    expect(rangeRows([], eventDates())).toEqual([]);
    expect(rangeRaceData([], eventDates())).toEqual({ data: [], series: [] });
  });
});
