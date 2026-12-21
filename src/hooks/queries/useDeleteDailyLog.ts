import { useMutation, useQueryClient } from "@tanstack/react-query";

// lib
import { periodCalendarManager } from "lib";

// providers
import { useTrackFeature } from "providers";

// constants
import { PeriodQueryKeys } from "./constants";
import { usePeriodQueryScope } from "./usePeriodQueryScope";

export function useDeleteDailyLog() {
  const queryClient = useQueryClient();
  const queryScope = usePeriodQueryScope();
  const track = useTrackFeature();

  return useMutation({
    mutationFn: async (id: string) => {
      await periodCalendarManager.DailyLogs.softDelete(id);
    },
    onSuccess: () => {
      track("daily_log.delete");
      queryClient.invalidateQueries(PeriodQueryKeys.dailyLogs(queryScope));
    },
  });
}
