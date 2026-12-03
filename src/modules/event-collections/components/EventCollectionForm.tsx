"use client";

import { useId, useMemo } from "react";
import { useForm, Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  getCreateEventCollectionSchema,
  CreateEventCollectionInput,
} from "../validations/eventCollectionValidation";
import {
  useCreateEventCollection,
  useUpdateEventCollection,
} from "../hooks/useEventCollections";
import { EventCollectionResource } from "../types";
import { useEvents } from "@/modules/events/hooks/useEvents";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";
import { EventCollectionEventAndInfoFields } from "./form/EventCollectionEventAndInfoFields";
import { EventCollectionAmountAndStatusFields } from "./form/EventCollectionAmountAndStatusFields";

interface EventCollectionFormProps {
  initialData?: EventCollectionResource;
  onSuccess?: () => void;
}

export function EventCollectionForm({ initialData, onSuccess }: EventCollectionFormProps) {
  const { data: eventsData, isLoading: isLoadingEvents } = useEvents({ per_page: 100 });
  const createMutation = useCreateEventCollection();
  const updateMutation = useUpdateEventCollection();
  const { t } = useTranslation();
  const formId = useId();
  const attrs = initialData?.attributes;
  const schema = useMemo(() => getCreateEventCollectionSchema(t), [t]);

  const form = useForm<CreateEventCollectionInput>({
    resolver: zodResolver(schema) as Resolver<CreateEventCollectionInput>,
    defaultValues: attrs
      ? {
          event_id: attrs.event_id,
          name: attrs.name,
          description: attrs.description ?? "",
          total_amount: parseFloat(attrs.total_amount),
          allow_installments: attrs.allow_installments,
          is_active: attrs.is_active,
        }
      : { name: "", description: "", total_amount: 0, allow_installments: 1, is_active: true },
  });

  const onSubmit = async (values: CreateEventCollectionInput) => {
    try {
      if (initialData) {
        await updateMutation.mutateAsync({ id: initialData.id, ...values });
        toast.success(t("eventCollections.form.success_update"), { position: "top-right" });
      } else {
        await createMutation.mutateAsync(values);
        toast.success(t("eventCollections.form.success_create"), { position: "top-right" });
      }
      onSuccess?.();
    } catch {
      toast.error(t("eventCollections.form.error_save"), { position: "top-right" });
    }
  };

  const isLoading = createMutation.isPending || updateMutation.isPending;

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
      <EventCollectionEventAndInfoFields
        control={form.control}
        formId={formId}
        events={eventsData?.data ?? []}
        isLoadingEvents={isLoadingEvents}
        t={t}
      />
      <EventCollectionAmountAndStatusFields control={form.control} formId={formId} t={t} />
      <Button type="submit" disabled={isLoading} className="w-full">
        {isLoading && <Spinner data-icon="inline-start" aria-hidden="true" />}
        {initialData ? t("eventCollections.form.submit_update") : t("eventCollections.form.submit_create")}
      </Button>
    </form>
  );
}
