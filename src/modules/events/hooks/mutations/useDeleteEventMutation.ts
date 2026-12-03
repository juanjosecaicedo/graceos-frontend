import { useQueryClient, useMutation } from "@tanstack/react-query";
import { EventResource, EventsCollection } from "@/modules/events/types";
import { ApiError } from "@/types/Api";
import { eventsApi } from "@/modules/events/api-client/events";
import { eventKeys } from "@/modules/events/types/event-keys";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";

type DeleteEventContext = {
  previousItem: unknown;
  previousLists: unknown;
  id: string | number;
};

export function useDeleteEventMutation() {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  return useMutation<void, ApiError, string, DeleteEventContext>({
    mutationFn: (id: number | string) => eventsApi.delete(id),
    onMutate: async (id): Promise<DeleteEventContext> => {
      await queryClient.cancelQueries({ queryKey: eventKeys.lists() });
      const previousLists = queryClient.getQueryData(eventKeys.lists());
      const previousItem = queryClient.getQueryData(eventKeys.detail(id));

      queryClient.setQueriesData(
        { queryKey: eventKeys.lists(), exact: false },
        (oldData: EventsCollection | undefined) => {
          if (!oldData?.data) return oldData;
          return {
            ...oldData,
            data: oldData.data.filter((item: EventResource) => item.id !== String(id)),
            meta: { ...oldData.meta, total: Math.max((oldData.meta?.total || 1) - 1, 0) },
          };
        },
      );

      return { previousLists, previousItem, id };
    },
    onError: (error, _variables, context) => {
      if (context?.previousLists) {
        queryClient.setQueryData(eventKeys.lists(), context.previousLists);
      }
      toast.error(t("events.messages.delete_error"), {
        position: "top-right",
        description: error.message,
      });
    },
    onSuccess: async (_data, id) => {
      queryClient.removeQueries({ queryKey: eventKeys.detail(id) });
      await queryClient.invalidateQueries({ queryKey: eventKeys.statisticsAll() });
      await queryClient.invalidateQueries({ queryKey: ["events", "planning"] });
      toast.success(t("events.messages.delete_success"), {
        position: "top-right",
        description: t("events.messages.delete_success_desc"),
      });
    },
  });
}
