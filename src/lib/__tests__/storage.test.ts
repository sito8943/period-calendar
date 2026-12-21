import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  periodsClient: {
    export: vi.fn(),
    insert: vi.fn(),
    update: vi.fn(),
    softDelete: vi.fn(),
  },
  dailyLogsClient: {
    export: vi.fn(),
    insert: vi.fn(),
    update: vi.fn(),
    softDelete: vi.fn(),
  },
  configured: { value: true },
  getSessionUserId: vi.fn(),
}));

vi.mock("../supabase", () => ({
  getPeriodsSupabaseClient: () => mocks.periodsClient,
  getDailyLogsSupabaseClient: () => mocks.dailyLogsClient,
  getSupabaseSessionUserId: mocks.getSessionUserId,
  isSupabaseConfigured: () => mocks.configured.value,
  supabase: null,
}));

import { DEFAULT_SETTINGS } from "../types";
import { getSettings, saveSettings, storageCore } from "../storage";

const makeLocalStorage = () => {
  const data = new Map<string, string>();
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
  };
};

const periodEntity = (overrides = {}) => ({
  id: 7,
  startDate: "2026-01-01",
  endDate: null,
  createdAt: new Date("2026-01-02T00:00:00.000Z"),
  updatedAt: new Date("2026-01-03T00:00:00.000Z"),
  ...overrides,
});

const dailyLogDto = {
  date: "2026-01-02",
  flow: "light",
  symptoms: ["cramps", "cramps"],
  sexualActivity: false,
  mood: "ok",
  sleepHours: 7,
  sleepQuality: "good",
  notes: "",
} as never;

beforeEach(() => {
  vi.resetAllMocks();
  mocks.configured.value = true;
  vi.stubGlobal("window", { localStorage: makeLocalStorage() });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("settings", () => {
  it("returns defaults when nothing is stored", () => {
    expect(getSettings()).toEqual(DEFAULT_SETTINGS);
  });

  it("round-trips and merges stored values over defaults", () => {
    saveSettings({ ...DEFAULT_SETTINGS, defaultCycleLength: 31 });
    expect(getSettings()).toEqual({
      ...DEFAULT_SETTINGS,
      defaultCycleLength: 31,
    });

    window.localStorage.setItem(
      "period-calendar:settings",
      JSON.stringify({ defaultPeriodLength: 4 }),
    );
    expect(getSettings()).toEqual({
      ...DEFAULT_SETTINGS,
      defaultPeriodLength: 4,
    });
  });

  it("falls back to defaults on corrupt JSON", () => {
    window.localStorage.setItem("period-calendar:settings", "{nope");
    expect(getSettings()).toEqual(DEFAULT_SETTINGS);
  });

  it("is inert without a window", () => {
    vi.unstubAllGlobals();
    expect(getSettings()).toEqual(DEFAULT_SETTINGS);
    expect(() => saveSettings(DEFAULT_SETTINGS)).not.toThrow();
  });
});

describe("current Supabase user", () => {
  it("is null when Supabase is not configured", async () => {
    mocks.configured.value = false;
    expect(await storageCore.getCurrentSupabaseUserId()).toBeNull();
    expect(mocks.getSessionUserId).not.toHaveBeenCalled();
  });

  it("returns the session user id", async () => {
    mocks.getSessionUserId.mockResolvedValue("user-1");
    expect(await storageCore.getCurrentSupabaseUserId()).toBe("user-1");
  });

  it("logs and returns null when the session lookup fails", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    mocks.getSessionUserId.mockRejectedValue(new Error("boom"));
    expect(await storageCore.getCurrentSupabaseUserId()).toBeNull();
    expect(error).toHaveBeenCalled();
  });
});

describe("periods", () => {
  it("maps entities to models sorted by start date, newest first", async () => {
    mocks.periodsClient.export.mockResolvedValue([
      periodEntity({ id: 1, startDate: "2026-01-01" }),
      periodEntity({ id: 2, startDate: "2026-03-01" }),
    ]);
    const result = await storageCore.getPeriodsFromSupabase("u");
    expect(result.map((p) => p.id)).toEqual(["2", "1"]);
    expect(result[0].createdAt).toBe("2026-01-02T00:00:00.000Z");
    expect(mocks.periodsClient.export).toHaveBeenCalledWith({
      user_id: "u",
      softDeleteScope: "ACTIVE",
    });
  });

  it("inserts a valid period for the user", async () => {
    mocks.periodsClient.insert.mockResolvedValue(periodEntity());
    const created = await storageCore.addPeriodToSupabase("u", {
      startDate: "2026-01-01",
    });
    expect(created.id).toBe("7");
    expect(mocks.periodsClient.insert).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: "u",
        startDate: "2026-01-01",
        endDate: null,
        deletedAt: null,
      }),
    );
  });

  it("rejects a period with a malformed start date", async () => {
    await expect(
      storageCore.addPeriodToSupabase("u", { startDate: "01/01/2026" }),
    ).rejects.toThrow("Invalid period payload");
    expect(mocks.periodsClient.insert).not.toHaveBeenCalled();
  });

  it("updates with a numeric id and rejects bad ids", async () => {
    mocks.periodsClient.update.mockResolvedValue(periodEntity());
    await storageCore.updatePeriodInSupabase({
      id: "7",
      startDate: "2026-01-01",
      endDate: "2026-01-05",
    });
    expect(mocks.periodsClient.update).toHaveBeenCalledWith(
      expect.objectContaining({ id: 7, endDate: "2026-01-05" }),
    );

    for (const id of ["abc", "0", "-3", "1.5"]) {
      await expect(
        storageCore.updatePeriodInSupabase({ id, startDate: "2026-01-01" }),
      ).rejects.toThrow("Invalid entity id");
    }
  });

  it("soft deletes by numeric id", async () => {
    await storageCore.deletePeriodFromSupabase("7");
    expect(mocks.periodsClient.softDelete).toHaveBeenCalledWith([7]);
    await expect(storageCore.deletePeriodFromSupabase("x")).rejects.toThrow(
      "Invalid entity id",
    );
  });
});

describe("daily logs", () => {
  const logEntity = (overrides = {}) => ({
    id: 3,
    ...(dailyLogDto as object),
    createdAt: new Date("2026-01-02T00:00:00.000Z"),
    updatedAt: new Date("2026-01-02T00:00:00.000Z"),
    ...overrides,
  });

  it("refuses a second log for the same date", async () => {
    mocks.dailyLogsClient.export.mockResolvedValue([logEntity()]);
    await expect(
      storageCore.addDailyLogToSupabase("u", dailyLogDto),
    ).rejects.toThrow("A daily log already exists for this date");
    expect(mocks.dailyLogsClient.insert).not.toHaveBeenCalled();
  });

  it("de-duplicates symptoms on insert", async () => {
    mocks.dailyLogsClient.export.mockResolvedValue([]);
    mocks.dailyLogsClient.insert.mockResolvedValue(logEntity());
    await storageCore.addDailyLogToSupabase("u", dailyLogDto);
    expect(mocks.dailyLogsClient.insert).toHaveBeenCalledWith(
      expect.objectContaining({ userId: "u", symptoms: ["cramps"] }),
    );
  });

  it("rejects an invalid date", async () => {
    mocks.dailyLogsClient.export.mockResolvedValue([]);
    await expect(
      storageCore.addDailyLogToSupabase("u", {
        ...(dailyLogDto as object),
        date: "nope",
      } as never),
    ).rejects.toThrow("Invalid daily log payload");
  });

  it("allows updating the log that owns the date but not another's", async () => {
    mocks.dailyLogsClient.update.mockResolvedValue(logEntity());
    mocks.dailyLogsClient.export.mockResolvedValue([logEntity({ id: 3 })]);
    await storageCore.updateDailyLogInSupabase("u", {
      ...(dailyLogDto as object),
      id: "3",
    } as never);
    expect(mocks.dailyLogsClient.update).toHaveBeenCalledWith(
      expect.objectContaining({ id: 3, symptoms: ["cramps"] }),
    );

    mocks.dailyLogsClient.export.mockResolvedValue([logEntity({ id: 9 })]);
    await expect(
      storageCore.updateDailyLogInSupabase("u", {
        ...(dailyLogDto as object),
        id: "3",
      } as never),
    ).rejects.toThrow("A daily log already exists for this date");
  });

  it("sorts logs by date, newest first", async () => {
    mocks.dailyLogsClient.export.mockResolvedValue([
      logEntity({ id: 1, date: "2026-01-01" }),
      logEntity({ id: 2, date: "2026-02-01" }),
    ]);
    const logs = await storageCore.getDailyLogsFromSupabase("u");
    expect(logs.map((l) => l.id)).toEqual(["2", "1"]);
  });
});

describe("profile settings", () => {
  it("fails loudly when the Supabase client is missing", async () => {
    await expect(
      storageCore.getProfileSettingsFromSupabase("u"),
    ).rejects.toThrow("Supabase client is not available");
    await expect(
      storageCore.saveProfileSettingsToSupabase(
        "u",
        storageCore.defaultProfileSettings,
      ),
    ).rejects.toThrow("Supabase client is not available");
  });
});
