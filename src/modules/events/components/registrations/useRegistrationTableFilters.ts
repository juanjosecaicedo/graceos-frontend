import { useMemo } from "react";

interface EventOption {
  id: string;
  title: string;
}

type RegistrationFilterKey = "event_id" | "status" | "payment_status" | "registrant_type";

export function useRegistrationTableFilters(
  eventId: string | undefined,
  eventsList: EventOption[],
  filterValues: Record<RegistrationFilterKey, string>,
  setFilter: (key: RegistrationFilterKey, value: string) => void,
  t: (key: string) => string,
) {
  return useMemo(
    () => [
      ...(!eventId
        ? [
            {
              key: "event_id",
              label: t("events.registrations.filter_event"),
              value: filterValues.event_id,
              onChange: (val: string) => setFilter("event_id", val),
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
        value: filterValues.status,
        onChange: (val: string) => setFilter("status", val),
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
        value: filterValues.payment_status,
        onChange: (val: string) => setFilter("payment_status", val),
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
        value: filterValues.registrant_type,
        onChange: (val: string) => setFilter("registrant_type", val),
        options: [
          { label: t("events.registrations.all_registrants"), value: "all" },
          { label: t("events.registrations.registrant_member"), value: "member" },
          { label: t("events.registrations.registrant_guest"), value: "guest" },
        ],
      },
    ],
    [eventId, eventsList, filterValues, setFilter, t],
  );
}
