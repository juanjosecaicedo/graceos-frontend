import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { eventKeys } from "@/modules/events/types/event-keys";
import { EventsConfiguration } from "@/modules/events/types";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";

const SETTINGS_KEYS = [
  "events_enabled",
  "events_allow_public_registration",
  "events_allow_guest_registration",
  "events_auto_confirm_free",
  "events_send_reminders",
  "events_reminder_days_before",
  "events_mobile_visible_statuses",
  "attendance_auto_enabled",
  "attendance_auto_radius_meters",
  "attendance_auto_early_arrival_minutes",
  "attendance_auto_services_enabled",
  "attendance_auto_events_enabled",
].join(",");

const defaultSettings: EventsConfiguration = {
  events_enabled: true,
  events_allow_public_registration: true,
  events_allow_guest_registration: true,
  events_auto_confirm_free: true,
  events_send_reminders: true,
  events_reminder_days_before: 2,
  events_mobile_visible_statuses: ["active"],
  attendance_auto_enabled: false,
  attendance_auto_radius_meters: 100,
  attendance_auto_early_arrival_minutes: 15,
  attendance_auto_services_enabled: true,
  attendance_auto_events_enabled: true,
};

export function useEventsSettings() {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  const query = useQuery<EventsConfiguration>({
    queryKey: eventKeys.settings(),
    queryFn: async () => {
      const res = await fetch(`/api/settings?keys=${SETTINGS_KEYS}`);
      if (!res.ok) throw new Error("Error cargando configuración");
      const json = await res.json();
      const rawData = json.data || {};

      let parsedVisibleStatuses = rawData.events_mobile_visible_statuses;
      if (typeof parsedVisibleStatuses === "string") {
        try {
          parsedVisibleStatuses = JSON.parse(parsedVisibleStatuses);
        } catch {
          parsedVisibleStatuses = [parsedVisibleStatuses];
        }
      }

      return {
        events_enabled: rawData.events_enabled ?? defaultSettings.events_enabled,
        events_allow_public_registration: rawData.events_allow_public_registration ?? defaultSettings.events_allow_public_registration,
        events_allow_guest_registration: rawData.events_allow_guest_registration ?? defaultSettings.events_allow_guest_registration,
        events_auto_confirm_free: rawData.events_auto_confirm_free ?? defaultSettings.events_auto_confirm_free,
        events_send_reminders: rawData.events_send_reminders ?? defaultSettings.events_send_reminders,
        events_reminder_days_before: Number(rawData.events_reminder_days_before ?? defaultSettings.events_reminder_days_before),
        events_mobile_visible_statuses: Array.isArray(parsedVisibleStatuses)
          ? parsedVisibleStatuses
          : defaultSettings.events_mobile_visible_statuses,
        attendance_auto_enabled: Boolean(rawData.attendance_auto_enabled ?? defaultSettings.attendance_auto_enabled),
        attendance_auto_radius_meters: Number(rawData.attendance_auto_radius_meters ?? defaultSettings.attendance_auto_radius_meters),
        attendance_auto_early_arrival_minutes: Number(rawData.attendance_auto_early_arrival_minutes ?? defaultSettings.attendance_auto_early_arrival_minutes),
        attendance_auto_services_enabled: Boolean(rawData.attendance_auto_services_enabled ?? defaultSettings.attendance_auto_services_enabled),
        attendance_auto_events_enabled: Boolean(rawData.attendance_auto_events_enabled ?? defaultSettings.attendance_auto_events_enabled),
      };
    },
  });

  const saveMutation = useMutation({
    mutationFn: async (data: EventsConfiguration) => {
      const res = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "setMultiple",
          data,
        }),
      });
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Error al guardar configuración");
      }
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: eventKeys.settings() });
      toast.success(t("settings.saved_success") || "Configuración guardada exitosamente", {
        position: "top-right",
      });
    },
    onError: (error: Error) => {
      toast.error(error.message || "Error al guardar la configuración", {
        position: "top-right",
      });
    },
  });

  return {
    settings: query.data ?? defaultSettings,
    isLoading: query.isLoading,
    isSaving: saveMutation.isPending,
    saveSettings: saveMutation.mutateAsync,
  };
}
