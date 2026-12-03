import { useMutation, useQueryClient } from "@tanstack/react-query";
import { eventRegistrationsApi } from "@/modules/events/api-client/event-registrations";
import { eventKeys } from "@/modules/events/types/event-keys";
import {
  EventRegistrationCreateData,
  EventRegistrationUpdateData,
} from "@/modules/events/types";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";

export function useEventRegistrationMutations() {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  const createRegistration = useMutation({
    mutationFn: (data: EventRegistrationCreateData) => eventRegistrationsApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: eventKeys.registrations() });
      queryClient.invalidateQueries({ queryKey: eventKeys.all });
      toast.success(t("events.registrations.created_success"), { position: "top-right" });
    },
    onError: (error: unknown) => {
      const msg = (error as { message?: string })?.message || t("events.registrations.created_error");
      toast.error(msg, { position: "top-right" });
    },
  });

  const updateRegistration = useMutation({
    mutationFn: ({ id, ...data }: EventRegistrationUpdateData) =>
      eventRegistrationsApi.update(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: eventKeys.registrations() });
      queryClient.invalidateQueries({ queryKey: eventKeys.registrationDetail(variables.id) });
      toast.success(t("events.registrations.updated_success"), { position: "top-right" });
    },
    onError: (error: unknown) => {
      const msg = (error as { message?: string })?.message || t("events.registrations.updated_error");
      toast.error(msg, { position: "top-right" });
    },
  });

  const deleteRegistration = useMutation({
    mutationFn: (id: string | number) => eventRegistrationsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: eventKeys.registrations() });
      queryClient.invalidateQueries({ queryKey: eventKeys.all });
      toast.success(t("events.registrations.deleted_success"), { position: "top-right" });
    },
    onError: (error: unknown) => {
      const msg = (error as { message?: string })?.message || t("events.registrations.deleted_error");
      toast.error(msg, { position: "top-right" });
    },
  });

  const checkInRegistration = useMutation({
    mutationFn: (code: string) => eventRegistrationsApi.checkIn(code),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: eventKeys.registrations() });
      queryClient.invalidateQueries({ queryKey: eventKeys.all });
      toast.success(t("events.registrations.checkin_success"), { position: "top-right" });
    },
    onError: (error: unknown) => {
      const msg = (error as { message?: string })?.message || t("events.registrations.checkin_error");
      toast.error(msg, { position: "top-right" });
    },
  });

  const recordPaymentRegistration = useMutation({
    mutationFn: ({ id, amount, notes }: { id: string | number; amount: number; notes?: string }) =>
      eventRegistrationsApi.recordPayment(id, { amount, notes }),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: eventKeys.registrations() });
      queryClient.invalidateQueries({ queryKey: eventKeys.registrationDetail(variables.id) });
      toast.success(t("events.registrations.payment_success"), { position: "top-right" });
    },
    onError: (error: unknown) => {
      const msg = (error as { message?: string })?.message || t("events.registrations.payment_error");
      toast.error(msg, { position: "top-right" });
    },
  });

  return {
    createRegistration,
    updateRegistration,
    deleteRegistration,
    checkInRegistration,
    recordPaymentRegistration,
  };
}
