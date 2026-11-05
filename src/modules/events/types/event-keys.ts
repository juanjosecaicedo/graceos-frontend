import { EventFilters, EventPlanningFilters, EventRegistrationFilters } from "@/modules/events/types";

export const eventKeys = {
  all: ['events'] as const,
  lists: () => ['events', 'lists'] as const,
  list: (filters: EventFilters) => ['events', 'lists', filters] as const,
  details: () => ['events', 'detail'] as const,
  detail: (id: string | number) => ['events', 'detail', id] as const,
  statistics: () => ['events', 'statistics'] as const,
  planning: (filters?: EventPlanningFilters) => ['events', 'planning', filters] as const,

  // Event Registrations keys
  registrations: () => ['event-registrations'] as const,
  registrationsList: (filters: EventRegistrationFilters) => ['event-registrations', 'list', filters] as const,
  registrationDetail: (id: string | number) => ['event-registrations', 'detail', id] as const,

  // Settings keys
  settings: () => ['events', 'settings'] as const,
};