import { useState, useMemo } from "react";
import { toast } from "sonner";
import { useTranslation } from "@/context/i18n-context";
import { useEventRegistrations } from "@/modules/events/hooks/useEventRegistrations";
import { useEventRegistrationMutations } from "@/modules/events/hooks/useEventRegistrationMutations";
import { useEvents } from "@/modules/events/hooks/useEvents";
import { eventRegistrationsApi } from "@/modules/events/api-client/event-registrations";
import { EventRegistration, EventRegistrationFilters } from "@/modules/events/types";

export function useEventRegistrationsState(eventId?: string) {
  const { t } = useTranslation();
  const [filters, setFilters] = useState<EventRegistrationFilters>({
    event_id: eventId || undefined,
    search: "",
    status: undefined,
    payment_status: undefined,
    registrant_type: undefined,
    page: 1,
    per_page: 15,
  });
  const [selectedRegistration, setSelectedRegistration] = useState<EventRegistration | null>(null);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const { data: response, isLoading, refetch } = useEventRegistrations(filters);
  const { data: eventsResponse } = useEvents({ per_page: 100 });
  const { checkInRegistration, deleteRegistration } = useEventRegistrationMutations();

  const registrationsList = useMemo(
    () => (response?.data ?? []).map((item) => ({ ...item.attributes, id: item.id })),
    [response],
  );

  const eventsList = useMemo(
    () =>
      (eventsResponse?.data ?? []).map((item) => ({
        id: item.id,
        title: item.attributes.title,
        max_capacity: item.attributes.max_capacity,
        registered_count: item.attributes.registered_count,
      })),
    [eventsResponse],
  );

  const counters = useMemo(() => {
    const totalCount = response?.meta?.total ?? registrationsList.length;
    const totalCollected = registrationsList.reduce((sum, r) => sum + Number(r.amount_paid ?? 0), 0);
    const pendingCount = registrationsList.filter((r) => String(r.status).toLowerCase() === "pending").length;
    const attendedCount = registrationsList.filter((r) => String(r.status).toLowerCase() === "attended").length;
    const selectedEvent = filters.event_id
      ? eventsList.find((e) => String(e.id) === String(filters.event_id))
      : null;
    const maxCap = selectedEvent?.max_capacity ?? 0;
    const consumed = selectedEvent?.registered_count ?? totalCount;
    const capacityPercentage = maxCap > 0 ? Math.min(100, Math.round((consumed / maxCap) * 100)) : 0;
    return { totalCount, totalCollected, pendingCount, attendedCount, maxCap, consumed, capacityPercentage };
  }, [response, registrationsList, eventsList, filters.event_id]);

  const handleExport = async () => {
    try {
      setIsExporting(true);
      const blob = await eventRegistrationsApi.exportRegistrations(filters);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `inscripciones_eventos_${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast.success(t("events.messages.export_success"), { position: "top-right" });
    } catch {
      toast.error(t("events.messages.export_error"), { position: "top-right" });
    } finally {
      setIsExporting(false);
    }
  };

  return {
    filters, setFilters, selectedRegistration, paymentModalOpen, setPaymentModalOpen,
    isExporting, response, isLoading, refetch, registrationsList, eventsList, counters,
    handleCheckIn: (reg: EventRegistration) => checkInRegistration.mutateAsync(reg.registration_code),
    handleOpenPaymentModal: (reg: EventRegistration) => { setSelectedRegistration(reg); setPaymentModalOpen(true); },
    handleDeleteRegistration: (id: number | string) => deleteRegistration.mutateAsync(id as string),
    handleExport,
  };
}
