import { afterEach, describe, expect, it, vi } from "vitest";

import {
  getPredictionCardDismissStorageKey,
  isPredictionCardDismissed,
  joinClasses,
  persistPredictionCardDismissed,
} from "../utils";

const makeStorage = () => {
  const data = new Map<string, string>();
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
  };
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("PredictionCard utils", () => {
  it("joins only truthy classes", () => {
    expect(joinClasses("a", undefined, "", "b")).toBe("a b");
  });

  it("builds a prefixed storage key", () => {
    expect(getPredictionCardDismissStorageKey("next")).toBe(
      "period-calendar:prediction-card:dismissed:next",
    );
  });

  it("is not dismissed without a key or a window", () => {
    expect(isPredictionCardDismissed(undefined)).toBe(false);
    expect(isPredictionCardDismissed("next")).toBe(false);
    persistPredictionCardDismissed("next");
  });

  it("persists and reads the dismissal per key", () => {
    vi.stubGlobal("window", { sessionStorage: makeStorage() });
    expect(isPredictionCardDismissed("next")).toBe(false);
    persistPredictionCardDismissed("next");
    expect(isPredictionCardDismissed("next")).toBe(true);
    expect(isPredictionCardDismissed("other")).toBe(false);
  });

  it("treats storage failures as not dismissed and does not throw on write", () => {
    const failing = {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("blocked");
      },
    };
    vi.stubGlobal("window", { sessionStorage: failing });
    expect(isPredictionCardDismissed("next")).toBe(false);
    expect(() => persistPredictionCardDismissed("next")).not.toThrow();
  });
});
