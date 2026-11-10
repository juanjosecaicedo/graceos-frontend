import { useMemo } from "react";
import { EventRegistrationFilters } from "@/modules/events/types";

interface EventOption {
  id: string;
  title: string;
}

export function useRegistrationTableFilters(
  eventId: string | undefined,
  eventsList: EventOption[],
  filters: EventRegistrationFilters,
  setFilters: React.Dispatch<React.SetStateAction<EventRegistrationFilters>>,
  t: (key: string) => string,
) {
  return useMemo(
    () => [
      ...(!eventId
        ? [
            {
              key: "event_id",
              label: t("events.registrations.filter_event"),
              value: filters.event_id ? String(filters.event_id) : "all",
              onChange: (val: string) =>
                setFilters((prev) => ({ ...prev, event_id: val === "all" ? undefined : val, page: 1 })),
              options: [
                { label: t("events.registrations.all_events"), value: "all" },
                ...eventsList.map((e) => ({ label: e.title, value: String(e.id) })),
              ],
            },
          ]
        : []),
      {
        key: "status",
        label: t("events.registrations.filter_status"),
        value: filters.status || "all",
        onChange: (val: string) =>
          setFilters((prev) => ({ ...prev, status: val === "all" ? undefined : val, page: 1 })),
        options: [
          { label: t("events.registrations.all_statuses"), value: "all" },
          { label: t("events.registrations.status_confirmed"), value: "confirmed" },
          { label: t("events.registrations.status_pending"), value: "pending" },
          { label: t("events.registrations.status_waitlisted"), value: "waitlisted" },
          { label: t("events.registrations.status_attended"), value: "attended" },
          { label: t("events.registrations.status_cancelled"), value: "cancelled" },
        ],
      },
      {
        key: "payment_status",
        label: t("events.registrations.filter_payment"),
        value: filters.payment_status || "all",
        onChange: (val: string) =>
          setFilters((prev) => ({ ...prev, payment_status: val === "all" ? undefined : val, page: 1 })),
        options: [
          { label: t("events.registrations.all_payments"), value: "all" },
          { label: t("events.registrations.payment_paid"), value: "paid" },
          { label: t("events.registrations.payment_partial"), value: "partial" },
          { label: t("events.registrations.payment_pending"), value: "pending" },
          { label: t("events.registrations.payment_free"), value: "free" },
        ],
      },
      {
        key: "registrant_type",
        label: t("events.registrations.filter_registrant"),
        value: filters.registrant_type || "all",
        onChange: (val: string) =>
          setFilters((prev) => ({ ...prev, registrant_type: val === "all" ? undefined : val, page: 1 })),
        options: [
          { label: t("events.registrations.all_registrants"), value: "all" },
          { label: t("events.registrations.registrant_member"), value: "member" },
          { label: t("events.registrations.registrant_guest"), value: "guest" },
        ],
      },
    ],
    [eventId, eventsList, filters.event_id, filters.payment_status, filters.registrant_type, filters.status, setFilters, t],
  );
}
