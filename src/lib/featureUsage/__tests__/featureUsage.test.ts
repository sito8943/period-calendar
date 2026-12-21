import { describe, expect, it } from "vitest";
import { isValidFeature } from "@sito/feature-usage";

import { PERIOD_CALENDAR_FEATURES, isPeriodCalendarFeature } from "..";

/** App source as text (tests, typings and the catalogue itself left out). */
const sources = Object.values(
  import.meta.glob<string>(
    [
      "/src/**/*.{ts,tsx}",
      "!/src/**/__tests__/**",
      "!/src/**/*.test.{ts,tsx}",
      "!/src/**/*.d.ts",
      "!/src/lib/featureUsage/**",
      "!/src/providers/FeatureUsage/**",
    ],
    { query: "?raw", import: "default", eager: true },
  ),
);

/** Slugs of every `track("...")` call in the app source. */
const trackedSlugs = (): Set<string> => {
  const slugs = new Set<string>();
  for (const text of sources) {
    for (const match of text.matchAll(/track\(\s*"([^"]+)"\s*\)/g)) {
      slugs.add(match[1]);
    }
  }
  return slugs;
};

describe("period calendar feature usage catalogue", () => {
  it("lists only valid, unique names the service accepts", () => {
    expect(PERIOD_CALENDAR_FEATURES.every((f) => isValidFeature(f))).toBe(true);
    expect(new Set(PERIOD_CALENDAR_FEATURES).size).toBe(
      PERIOD_CALENDAR_FEATURES.length,
    );
  });

  it("counts actions, never page views", () => {
    expect(PERIOD_CALENDAR_FEATURES.some((f) => f.startsWith("page."))).toBe(
      false,
    );
  });

  it("only tracks names of the catalogue", () => {
    const unknown = [...trackedSlugs()].filter(
      (s) => !isPeriodCalendarFeature(s),
    );
    expect(unknown).toEqual([]);
  });

  it("tracks every name of the catalogue in the source", () => {
    const used = trackedSlugs();
    const unused = PERIOD_CALENDAR_FEATURES.filter((f) => !used.has(f));
    expect(unused).toEqual([]);
  });
});
