import { useQueryClient, useMutation } from "@tanstack/react-query";
import { EventResource, EventCreateData, EventsCollection } from "@/modules/events/types";
import { ApiError } from "@/types/Api";
import { eventsApi } from "@/modules/events/api-client/events";
import { eventKeys } from "@/modules/events/types/event-keys";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";

type CreateEventContext = {
  previousEvents: unknown;
  tempItem: EventResource;
};

function buildOptimisticEvent(newItem: EventCreateData): EventResource {
  const now = new Date().toISOString();
  return {
    id: String(Date.now()),
    type: "events",
    attributes: {
      title: newItem.title,
      description: newItem.description,
      category: newItem.category ?? null,
      start_date: newItem.start_date,
      end_date: newItem.end_date,
      status: newItem.status ?? "active",
      location: newItem.location,
      expected_attendees: newItem.expected_attendees ?? null,
      notification_recipients: newItem.notification_recipients,
      file_id: newItem.file_id ?? null,
      file: null,
      church_id: newItem.church_id,
      is_paid: newItem.is_paid ?? false,
      price: newItem.price ?? 0,
      currency: newItem.currency ?? "COP",
      requires_registration: newItem.requires_registration ?? false,
      max_capacity: newItem.max_capacity ?? null,
      registration_start_date: newItem.registration_start_date ?? null,
      registration_end_date: newItem.registration_end_date ?? null,
      allow_guest_registration: newItem.allow_guest_registration ?? true,
      target_audience: newItem.target_audience ?? "general",
      location_type: newItem.location_type ?? "in_person",
      meeting_link: newItem.meeting_link ?? null,
      is_public: newItem.is_public ?? true,
      registered_count: 0,
      is_full: false,
      is_registration_open: true,
      created_at: now,
      updated_at: now,
    },
  };
}

export function useCreateEventMutation() {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  return useMutation<EventResource, ApiError, EventCreateData, CreateEventContext>({
    mutationFn: (data: EventCreateData) => eventsApi.create(data),
    onMutate: async (newItem): Promise<CreateEventContext> => {
      await queryClient.cancelQueries({ queryKey: eventKeys.lists() });
      const previousEvents = queryClient.getQueryData(eventKeys.lists());
      const tempItem = buildOptimisticEvent(newItem);

      queryClient.setQueriesData(
        { queryKey: eventKeys.lists(), exact: false },
        (oldData: EventsCollection | undefined) => {
          if (!oldData?.data) return oldData;
          return {
            ...oldData,
            data: [tempItem, ...oldData.data],
            meta: { ...oldData.meta, total: (oldData.meta?.total || 0) + 1 },
          };
        },
      );
      return { previousEvents, tempItem };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: eventKeys.lists() });
      queryClient.invalidateQueries({ queryKey: eventKeys.statisticsAll() });
      queryClient.invalidateQueries({ queryKey: ["events", "planning"] });
      toast.success(t("events.messages.create_success"), { position: "top-right" });
    },
    onError: (error, _variables, context) => {
      if (context?.previousEvents) {
        queryClient.setQueryData(eventKeys.lists(), context.previousEvents);
      }
      toast.error(t("events.messages.api_create_error"), {
        position: "top-right",
        description: error.message,
      });
    },
  });
}
