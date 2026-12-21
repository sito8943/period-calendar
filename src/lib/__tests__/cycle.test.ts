import { describe, expect, it } from "vitest";

import {
  calculateAverageCycleLength,
  calculateAveragePeriodDuration,
  calculateCycleLengthStdDev,
  getCycleLengths,
  getFertilityPredictionForMonth,
  getFertilityPredictionForPeriodStart,
  getLatestCycleVariation,
  getPeriodDurationDays,
  getPredictedPeriodDays,
  getPredictedPeriodDaysForMonth,
  hasReportedPeriodInMonth,
  isDateInPeriod,
  predictNextPeriodStart,
} from "../cycle";
import { toISODateString } from "../dates";
import type { Period } from "../types";

const period = (
  id: string,
  startDate: string,
  endDate: string | null,
): Period => ({
  id,
  startDate,
  endDate,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
});

// starts 28 and 30 days apart; first lasts 5 days, second 3 days
const periods = [
  period("1", "2026-01-01", "2026-01-05"),
  period("2", "2026-01-29", "2026-01-31"),
  period("3", "2026-02-28", null),
];

const iso = (date: Date | undefined) => (date ? toISODateString(date) : null);

describe("cycle lengths", () => {
  it("is empty with fewer than two periods", () => {
    expect(getCycleLengths([])).toEqual([]);
    expect(getCycleLengths([periods[0]])).toEqual([]);
    expect(calculateAverageCycleLength([periods[0]])).toBeNull();
  });

  it("sorts by start date and measures gaps", () => {
    expect(getCycleLengths([periods[2], periods[0], periods[1]])).toEqual([
      28, 30,
    ]);
  });

  it("ignores non-positive gaps (same start date)", () => {
    expect(
      getCycleLengths([
        period("a", "2026-01-01", null),
        period("b", "2026-01-01", null),
      ]),
    ).toEqual([]);
  });

  it("averages and rounds", () => {
    expect(calculateAverageCycleLength(periods)).toBe(29);
  });

  it("needs two cycles for a standard deviation", () => {
    expect(calculateCycleLengthStdDev(periods.slice(0, 2))).toBeNull();
    expect(calculateCycleLengthStdDev(periods)).toBe(1);
  });
});

describe("period duration", () => {
  it("counts days inclusively and is null while open", () => {
    expect(getPeriodDurationDays(periods[0])).toBe(5);
    expect(getPeriodDurationDays(periods[2])).toBeNull();
  });

  it("averages only closed periods", () => {
    expect(calculateAveragePeriodDuration(periods)).toBe(4);
    expect(calculateAveragePeriodDuration([periods[2]])).toBeNull();
  });
});

describe("cycle variation", () => {
  it("is null without cycles", () => {
    expect(getLatestCycleVariation([periods[0]])).toBeNull();
  });

  it("is stable with a single cycle", () => {
    expect(getLatestCycleVariation(periods.slice(0, 2))).toEqual({
      latestCycleLength: 28,
      previousCycleLength: null,
      baselineCycleLength: null,
      deltaVsPrevious: null,
      deltaVsBaseline: null,
      trend: "stable",
    });
  });

  it("reports longer / shorter against the previous cycle", () => {
    expect(getLatestCycleVariation(periods)).toMatchObject({
      latestCycleLength: 30,
      previousCycleLength: 28,
      deltaVsPrevious: 2,
      trend: "longer",
    });
    const shorter = [periods[0], periods[2], period("4", "2026-03-20", null)];
    expect(getLatestCycleVariation(shorter)?.trend).toBe("shorter");
  });
});

describe("predictions", () => {
  it("has nothing to predict without periods", () => {
    expect(predictNextPeriodStart([], 28)).toBeNull();
    expect(getPredictedPeriodDays([], 28, 5)).toBeNull();
    expect(getPredictedPeriodDaysForMonth([], 28, 5, 2026, 3)).toBeNull();
    expect(getFertilityPredictionForMonth([], 28, 2026, 3)).toBeNull();
  });

  it("predicts from the latest start plus the average cycle", () => {
    expect(iso(predictNextPeriodStart(periods, 28) ?? undefined)).toBe(
      "2026-03-29",
    );
  });

  it("falls back to the default cycle with a single period", () => {
    expect(iso(predictNextPeriodStart([periods[0]], 28) ?? undefined)).toBe(
      "2026-01-29",
    );
  });

  it("predicts the next period range using the average duration", () => {
    const range = getPredictedPeriodDays(periods, 28, 5);
    expect(iso(range?.start)).toBe("2026-03-29");
    expect(iso(range?.end)).toBe("2026-04-01");
  });

  it("predicts the period inside a future month, skipping reported months", () => {
    const april = getPredictedPeriodDaysForMonth(periods, 28, 5, 2026, 3);
    // the 03-29..04-01 range overlaps April
    expect(iso(april?.start)).toBe("2026-03-29");
    const may = getPredictedPeriodDaysForMonth(periods, 28, 5, 2026, 4);
    expect(iso(may?.start)).toBe("2026-05-26");
    expect(getPredictedPeriodDaysForMonth(periods, 28, 5, 2026, 1)).toBeNull();
  });

  it("computes ovulation 14 days before the period and a 5+1 day window", () => {
    const result = getFertilityPredictionForPeriodStart(new Date(2026, 2, 29));
    expect(iso(result.ovulationDate)).toBe("2026-03-15");
    expect(iso(result.fertileStart)).toBe("2026-03-10");
    expect(iso(result.fertileEnd)).toBe("2026-03-16");
  });

  it("widens the fertile window with padding", () => {
    const result = getFertilityPredictionForPeriodStart(
      new Date(2026, 2, 29),
      2,
    );
    expect(iso(result.fertileStart)).toBe("2026-03-08");
    expect(iso(result.fertileEnd)).toBe("2026-03-18");
  });

  it("finds the fertile window and ovulation day in a month", () => {
    const march = getFertilityPredictionForMonth(periods, 28, 2026, 2);
    expect(march?.variabilityPaddingDays).toBe(1);
    expect(march?.ovulationDays.map(iso)).toEqual(["2026-03-15"]);
    expect(iso(march?.fertileWindows[0].start)).toBe("2026-03-09");
  });
});

describe("period membership", () => {
  it("includes both ends", () => {
    expect(isDateInPeriod(new Date(2026, 0, 1), periods[0])).toBe(true);
    expect(isDateInPeriod(new Date(2026, 0, 5), periods[0])).toBe(true);
    expect(isDateInPeriod(new Date(2026, 0, 6), periods[0])).toBe(false);
  });

  it("assumes five days when the period is open", () => {
    expect(isDateInPeriod(new Date(2026, 1, 28), periods[2])).toBe(true);
    expect(isDateInPeriod(new Date(2026, 2, 4), periods[2])).toBe(true);
    expect(isDateInPeriod(new Date(2026, 2, 5), periods[2])).toBe(false);
  });

  it("detects a reported period in a month, including overlap from the previous one", () => {
    expect(hasReportedPeriodInMonth(periods, 2026, 0)).toBe(true);
    expect(hasReportedPeriodInMonth(periods, 2026, 2)).toBe(true);
    expect(hasReportedPeriodInMonth(periods, 2026, 3)).toBe(false);
    expect(hasReportedPeriodInMonth([], 2026, 0)).toBe(false);
  });
});
