import { useQueryClient, useMutation } from "@tanstack/react-query";
import { EventResource, EventUpdateData, EventsCollection } from "@/modules/events/types";
import { ApiError } from "@/types/Api";
import { eventsApi } from "@/modules/events/api-client/events";
import { eventKeys } from "@/modules/events/types/event-keys";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";

type UpdateEventContext = {
  previousItem: unknown;
  previousLists: unknown;
  id: string | number;
};

export function useUpdateEventMutation() {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  return useMutation<EventResource, ApiError, EventUpdateData, UpdateEventContext>({
    mutationFn: ({ id, ...data }: EventUpdateData) => eventsApi.update(id, data),
    onMutate: async ({ id, ...updateData }): Promise<UpdateEventContext> => {
      await queryClient.cancelQueries({ queryKey: eventKeys.detail(id) });
      await queryClient.cancelQueries({ queryKey: eventKeys.lists() });

      const previousItem = queryClient.getQueryData(eventKeys.detail(id));
      const previousLists = queryClient.getQueryData(eventKeys.lists());
      const now = new Date().toISOString();

      queryClient.setQueryData(eventKeys.detail(id), (old: EventResource | undefined) => {
        if (!old) return old;
        return {
          ...old,
          attributes: { ...old.attributes, ...updateData, updated_at: now },
        };
      });

      queryClient.setQueriesData(
        { queryKey: eventKeys.lists(), exact: false },
        (oldData: EventsCollection | undefined) => {
          if (!oldData?.data) return oldData;
          return {
            ...oldData,
            data: oldData.data.map((item: EventResource) =>
              item.id === String(id)
                ? { ...item, attributes: { ...item.attributes, ...updateData, updated_at: now } }
                : item,
            ),
          };
        },
      );
      return { previousItem, previousLists, id };
    },
    onError: (error, _variables, context) => {
      if (context?.previousLists) {
        queryClient.setQueryData(eventKeys.lists(), context.previousLists);
      }
      if (context?.previousItem) {
        queryClient.setQueryData(eventKeys.detail(context.id), context.previousItem);
      }
      toast.error(t("events.messages.api_update_error"), {
        position: "top-right",
        description: error.message,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: eventKeys.lists() });
      queryClient.invalidateQueries({ queryKey: eventKeys.statisticsAll() });
      queryClient.invalidateQueries({ queryKey: ["events", "planning"] });
      toast.success(t("events.messages.update_success"), { position: "top-right" });
    },
  });
}
