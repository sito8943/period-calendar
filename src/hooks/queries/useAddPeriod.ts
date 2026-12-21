import { useMutation, useQueryClient } from "@tanstack/react-query";

// lib
import { periodCalendarManager, type AddPeriodDto } from "lib";

// providers
import { useTrackFeature } from "providers";

// constants
import { PeriodQueryKeys } from "./constants";
import { usePeriodQueryScope } from "./usePeriodQueryScope";

export function useAddPeriod() {
  const queryClient = useQueryClient();
  const queryScope = usePeriodQueryScope();
  const track = useTrackFeature();

  return useMutation({
    mutationFn: async (dto: AddPeriodDto) =>
      periodCalendarManager.Periods.insert(dto),
    onSuccess: () => {
      track("period.create");
      queryClient.invalidateQueries(PeriodQueryKeys.all(queryScope));
    },
  });
}
