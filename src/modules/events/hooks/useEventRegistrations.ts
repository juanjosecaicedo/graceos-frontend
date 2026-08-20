import { useQuery } from "@tanstack/react-query";
import { eventRegistrationsApi } from "@/modules/events/api-client/event-registrations";
import { eventKeys } from "@/modules/events/types/event-keys";
import { EventRegistrationFilters } from "@/modules/events/types";

export function useEventRegistrations(filters: EventRegistrationFilters = {}) {
  return useQuery({
    queryKey: eventKeys.registrationsList(filters),
    queryFn: () => eventRegistrationsApi.index(filters),
  });
}

export function useEventRegistration(id: string | number | undefined) {
  return useQuery({
    queryKey: eventKeys.registrationDetail(id!),
    queryFn: () => eventRegistrationsApi.get(id!),
    enabled: !!id,
  });
}
