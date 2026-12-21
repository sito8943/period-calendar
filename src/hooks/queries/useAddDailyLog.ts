import { useMutation, useQueryClient } from "@tanstack/react-query";

// lib
import { periodCalendarManager, type AddDailyLogDto } from "lib";

// providers
import { useTrackFeature } from "providers";

// constants
import { PeriodQueryKeys } from "./constants";
import { usePeriodQueryScope } from "./usePeriodQueryScope";

export function useAddDailyLog() {
  const queryClient = useQueryClient();
  const queryScope = usePeriodQueryScope();
  const track = useTrackFeature();

  return useMutation({
    mutationFn: async (dto: AddDailyLogDto) =>
      periodCalendarManager.DailyLogs.insert(dto),
    onSuccess: () => {
      track("daily_log.create");
      queryClient.invalidateQueries(PeriodQueryKeys.dailyLogs(queryScope));
    },
  });
}
