import { useQueryClient, useMutation } from "@tanstack/react-query";
import { ApiError } from "@/types/Api";
import { eventsApi } from "@/modules/events/api-client/events";
import { eventKeys } from "@/modules/events/types/event-keys";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";

type PlanningMutationPayload = {
  church_id: number;
  year: number;
  event_ids?: number[];
};

export function useEventPlanningMutations() {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  const invalidatePlanningRelated = () => {
    queryClient.invalidateQueries({ queryKey: ["events", "planning"] });
    queryClient.invalidateQueries({ queryKey: eventKeys.lists() });
    queryClient.invalidateQueries({ queryKey: eventKeys.statisticsAll() });
  };

  const publishPlanning = useMutation<
    { message: string; published_count: number },
    ApiError,
    PlanningMutationPayload
  >({
    mutationFn: (data) => eventsApi.publishPlanning(data),
    onSuccess: (data) => {
      invalidatePlanningRelated();
      toast.success(data.message || t("events.messages.publish_planning_success"), {
        position: "top-right",
      });
    },
    onError: (error) => {
      toast.error(t("events.messages.publish_planning_error"), {
        position: "top-right",
        description: error.message,
      });
    },
  });

  const clearPlanningDrafts = useMutation<
    { message: string; cleared_count: number },
    ApiError,
    PlanningMutationPayload
  >({
    mutationFn: (data) => eventsApi.clearPlanningDrafts(data),
    onSuccess: (data) => {
      invalidatePlanningRelated();
      toast.success(data.message || t("events.messages.clear_drafts_success"), {
        position: "top-right",
      });
    },
    onError: (error) => {
      toast.error(t("events.messages.clear_drafts_error"), {
        position: "top-right",
        description: error.message,
      });
    },
  });

  return { publishPlanning, clearPlanningDrafts };
}
