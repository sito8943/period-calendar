// @sito/feature-usage
import { useTrack } from "@sito/feature-usage/react";

// lib
import type { PeriodCalendarFeature } from "lib";

/** `const track = useTrackFeature(); track("period.create")`: typed to the period calendar catalogue. */
export const useTrackFeature = () => useTrack<PeriodCalendarFeature>();
