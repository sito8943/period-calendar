import { useMutation, useQueryClient } from "@tanstack/react-query";

// lib
import { periodCalendarManager, type UpdateDailyLogDto } from "lib";

// providers
import { useTrackFeature } from "providers";

// constants
import { PeriodQueryKeys } from "./constants";
import { usePeriodQueryScope } from "./usePeriodQueryScope";

export function useUpdateDailyLog() {
  const queryClient = useQueryClient();
  const queryScope = usePeriodQueryScope();
  const track = useTrackFeature();

  return useMutation({
    mutationFn: async (dto: UpdateDailyLogDto) =>
      periodCalendarManager.DailyLogs.update(dto),
    onSuccess: () => {
      track("daily_log.update");
      queryClient.invalidateQueries(PeriodQueryKeys.dailyLogs(queryScope));
    },
  });
}
