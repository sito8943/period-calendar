import { describe, expect, it } from "vitest";

import {
  diffInDays,
  formatDate,
  getDaysInMonth,
  getMonthDays,
  isSameDay,
  parseLocalDate,
  toISODateString,
} from "../dates";

describe("dates", () => {
  it("round-trips a local date through parse and format", () => {
    expect(toISODateString(parseLocalDate("2026-03-09"))).toBe("2026-03-09");
  });

  it("pads month and day", () => {
    expect(toISODateString(new Date(2026, 0, 5))).toBe("2026-01-05");
  });

  it("parses as local midnight", () => {
    const date = parseLocalDate("2026-12-21");
    expect([date.getFullYear(), date.getMonth(), date.getDate()]).toEqual([
      2026, 11, 21,
    ]);
    expect(date.getHours()).toBe(0);
  });

  it("compares days ignoring time", () => {
    expect(
      isSameDay(new Date(2026, 4, 1, 1), new Date(2026, 4, 1, 23, 59)),
    ).toBe(true);
    expect(isSameDay(new Date(2026, 4, 1), new Date(2026, 4, 2))).toBe(false);
    expect(isSameDay(new Date(2026, 4, 1), new Date(2027, 4, 1))).toBe(false);
  });

  it("diffs days, signed, across month and leap boundaries", () => {
    expect(diffInDays("2026-01-01", "2026-01-29")).toBe(28);
    expect(diffInDays("2026-01-29", "2026-01-01")).toBe(-28);
    expect(diffInDays("2028-02-28", "2028-03-01")).toBe(2);
    expect(diffInDays("2026-05-05", "2026-05-05")).toBe(0);
  });

  it("returns the days of a month", () => {
    expect(getDaysInMonth(2026, 1)).toBe(28);
    expect(getDaysInMonth(2028, 1)).toBe(29);
    expect(getDaysInMonth(2026, 11)).toBe(31);
    const days = getMonthDays(2026, 3);
    expect(days).toHaveLength(30);
    expect(toISODateString(days[0])).toBe("2026-04-01");
    expect(toISODateString(days[29])).toBe("2026-04-30");
  });

  it("formats with the given locale", () => {
    expect(formatDate("2026-03-09", "en-US")).toBe("Mar 9, 2026");
    expect(formatDate("2026-03-09", "es-ES")).toContain("2026");
  });
});
