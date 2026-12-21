import { useMutation, useQueryClient } from "@tanstack/react-query";

// lib
import { periodCalendarManager, type UpdatePeriodDto } from "lib";

// providers
import { useTrackFeature } from "providers";

// constants
import { PeriodQueryKeys } from "./constants";
import { usePeriodQueryScope } from "./usePeriodQueryScope";

export function useUpdatePeriod() {
  const queryClient = useQueryClient();
  const queryScope = usePeriodQueryScope();
  const track = useTrackFeature();

  return useMutation({
    mutationFn: async (dto: UpdatePeriodDto) =>
      periodCalendarManager.Periods.update(dto),
    onSuccess: () => {
      track("period.update");
      queryClient.invalidateQueries(PeriodQueryKeys.all(queryScope));
    },
  });
}
