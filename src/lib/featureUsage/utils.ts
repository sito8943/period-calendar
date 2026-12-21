import { PERIOD_CALENDAR_FEATURES } from "./constants";
import type { PeriodCalendarFeature } from "./types";

const catalogue: ReadonlySet<string> = new Set(PERIOD_CALENDAR_FEATURES);

export const isPeriodCalendarFeature = (
  feature: string,
): feature is PeriodCalendarFeature => catalogue.has(feature);
