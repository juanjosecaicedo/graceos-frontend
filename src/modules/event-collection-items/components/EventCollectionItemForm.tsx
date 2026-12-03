"use client";

import { useId, useMemo } from "react";
import { useForm, Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  getCreateEventCollectionItemSchema,
  CreateEventCollectionItemInput,
} from "../validations";
import {
  useCreateEventCollectionItem,
  useUpdateEventCollectionItem,
} from "../hooks/useEventCollectionItems";
import { EventCollectionItemResource } from "../types";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";
import { ItemFormFields } from "./form/ItemFormFields";

interface EventCollectionItemFormProps {
  event_collection_id: number;
  initialData?: EventCollectionItemResource;
  onSuccess?: () => void;
}

export function EventCollectionItemForm({
  event_collection_id,
  initialData,
  onSuccess,
}: EventCollectionItemFormProps) {
  const { t } = useTranslation();
  const formId = useId();
  const createMutation = useCreateEventCollectionItem();
  const updateMutation = useUpdateEventCollectionItem();

  const attrs = initialData?.attributes;
  const schema = useMemo(() => getCreateEventCollectionItemSchema(t), [t]);

  const form = useForm<CreateEventCollectionItemInput>({
    resolver: zodResolver(schema) as Resolver<CreateEventCollectionItemInput>,
    defaultValues: attrs
      ? {
          event_collection_id,
          name: attrs.name,
          description: attrs.description ?? "",
          price: parseFloat(attrs.price),
          stock: attrs.stock,
        }
      : { event_collection_id, name: "", description: "", price: 0, stock: 0 },
  });

  const onSubmit = async (values: CreateEventCollectionItemInput) => {
    try {
      if (initialData) {
        await updateMutation.mutateAsync({ id: initialData.id, ...values });
        toast.success(t("eventCollections.items.success_update"), { position: "top-right" });
      } else {
        await createMutation.mutateAsync(values);
        toast.success(t("eventCollections.items.success_create"), { position: "top-right" });
      }
      onSuccess?.();
    } catch {
      toast.error(t("eventCollections.items.error_save"), { position: "top-right" });
    }
  };

  const isLoading = createMutation.isPending || updateMutation.isPending;

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <ItemFormFields control={form.control} formId={formId} t={t} />
      <Button type="submit" disabled={isLoading} className="w-full">
        {isLoading && <Spinner data-icon="inline-start" aria-hidden="true" />}
        {initialData ? t("eventCollections.items.submit_update") : t("eventCollections.items.submit_create")}
      </Button>
    </form>
  );
}
