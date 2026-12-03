"use client";

import { useId, useMemo } from "react";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { getCreateEventCollectionPaymentSchema, type CreateEventCollectionPaymentInput } from "../validations";
import { useCreateEventCollectionPayment, useUpdateEventCollectionPayment } from "../hooks/useEventCollectionPayments";
import type { EventCollectionPaymentResource } from "../types";
import { useMembers } from "@/modules/members/hooks/useMembersQueries";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Separator } from "@/components/ui/separator";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";
import { PaymentPersonFields } from "./PaymentPersonFields";
import { PaymentDetailsFields } from "./PaymentDetailsFields";

interface EventCollectionPaymentFormProps {
  event_collection_id: number;
  initialData?: EventCollectionPaymentResource;
  onSuccess?: () => void;
}

export function EventCollectionPaymentForm({ event_collection_id, initialData, onSuccess }: EventCollectionPaymentFormProps) {
  const { t } = useTranslation();
  const formId = useId();
  const createMutation = useCreateEventCollectionPayment();
  const updateMutation = useUpdateEventCollectionPayment();
  const { data: membersData, isLoading: isLoadingMembers } = useMembers({ perPage: 200 });

  const attrs = initialData?.attributes;
  const schema = useMemo(() => getCreateEventCollectionPaymentSchema(t), [t]);

  const form = useForm<CreateEventCollectionPaymentInput>({
    resolver: zodResolver(schema) as Resolver<CreateEventCollectionPaymentInput>,
    defaultValues: attrs
      ? {
          event_collection_id,
          member_id: attrs.member_id ?? undefined,
          person_name: attrs.person_name ?? "",
          amount: parseFloat(attrs.amount),
          payment_date: attrs.payment_date,
          payment_method: attrs.payment_method,
          status: attrs.status,
          notes: attrs.notes ?? "",
        }
      : {
          event_collection_id,
          person_name: "",
          amount: 0,
          payment_date: new Date().toISOString().split("T")[0],
          payment_method: "cash",
          status: "completed",
          notes: "",
        },
  });

  const onSubmit = async (values: CreateEventCollectionPaymentInput) => {
    const payload = { ...values, person_name: values.person_name || undefined, notes: values.notes || undefined };
    try {
      if (initialData) {
        await updateMutation.mutateAsync({ id: initialData.id, ...payload });
        toast.success(t("eventCollections.payments.success_update"), { position: "top-right" });
      } else {
        await createMutation.mutateAsync(payload);
        toast.success(t("eventCollections.payments.success_create"), { position: "top-right" });
      }
      onSuccess?.();
    } catch {
      toast.error(t("eventCollections.payments.error_save"), { position: "top-right" });
    }
  };

  const isLoading = createMutation.isPending || updateMutation.isPending;
  const members = membersData?.data ?? [];

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <PaymentPersonFields form={form} formId={formId} members={members} isLoadingMembers={isLoadingMembers} />
      <Separator />
      <PaymentDetailsFields form={form} formId={formId} />

      <Button type="submit" disabled={isLoading} className="w-full">
        {isLoading && <Spinner data-icon="inline-start" aria-hidden="true" />}
        {initialData ? t("eventCollections.payments.submit_update") : t("eventCollections.payments.submit_create")}
      </Button>
    </form>
  );
}
