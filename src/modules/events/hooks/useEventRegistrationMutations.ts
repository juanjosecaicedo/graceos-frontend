import { useMutation, useQueryClient } from "@tanstack/react-query";
import { eventRegistrationsApi } from "@/modules/events/api-client/event-registrations";
import { eventKeys } from "@/modules/events/types/event-keys";
import {
  EventRegistrationCreateData,
  EventRegistrationUpdateData,
} from "@/modules/events/types";
import { toast } from "sonner";
import { useTranslation } from "@/context/i18n-context";

export function useEventRegistrationMutations() {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  const createRegistration = useMutation({
    mutationFn: (data: EventRegistrationCreateData) => eventRegistrationsApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: eventKeys.registrations() });
      queryClient.invalidateQueries({ queryKey: eventKeys.all });
      toast.success(t("events.registrations.created_success") || "Inscripción registrada con éxito", {
        position: 'top-right',
      });
    },
    onError: (error: unknown) => {
      const msg = (error as { message?: string })?.message || "Error al registrar inscripción";
      toast.error(msg, { position: 'top-right' });
    },
  });

  const updateRegistration = useMutation({
    mutationFn: ({ id, ...data }: EventRegistrationUpdateData) =>
      eventRegistrationsApi.update(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: eventKeys.registrations() });
      queryClient.invalidateQueries({ queryKey: eventKeys.registrationDetail(variables.id) });
      toast.success(t("events.registrations.updated_success") || "Inscripción actualizada", {
        position: 'top-right',
      });
    },
    onError: (error: unknown) => {
      const msg = (error as { message?: string })?.message || "Error al actualizar inscripción";
      toast.error(msg, { position: 'top-right' });
    },
  });

  const deleteRegistration = useMutation({
    mutationFn: (id: string | number) => eventRegistrationsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: eventKeys.registrations() });
      queryClient.invalidateQueries({ queryKey: eventKeys.all });
      toast.success(t("events.registrations.deleted_success") || "Inscripción eliminada", {
        position: 'top-right',
      });
    },
    onError: (error: unknown) => {
      const msg = (error as { message?: string })?.message || "Error al eliminar inscripción";
      toast.error(msg, { position: 'top-right' });
    },
  });

  const checkInRegistration = useMutation({
    mutationFn: (code: string) => eventRegistrationsApi.checkIn(code),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: eventKeys.registrations() });
      queryClient.invalidateQueries({ queryKey: eventKeys.all });
      toast.success(t("events.registrations.checkin_success") || "Check-in realizado correctamente", {
        position: 'top-right',
      });
    },
    onError: (error: unknown) => {
      const msg = (error as { message?: string })?.message || "Error al realizar check-in";
      toast.error(msg, { position: 'top-right' });
    },
  });

  const recordPaymentRegistration = useMutation({
    mutationFn: ({ id, amount, notes }: { id: string | number; amount: number; notes?: string }) =>
      eventRegistrationsApi.recordPayment(id, { amount, notes }),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: eventKeys.registrations() });
      queryClient.invalidateQueries({ queryKey: eventKeys.registrationDetail(variables.id) });
      toast.success(t("events.registrations.payment_success") || "Pago registrado exitosamente", {
        position: 'top-right',
      });
    },
    onError: (error: unknown) => {
      const msg = (error as { message?: string })?.message || "Error al registrar el pago";
      toast.error(msg, { position: 'top-right' });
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
