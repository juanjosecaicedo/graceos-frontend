"use client";

import { useId, useMemo } from "react";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { getCreateEventCollectionSaleSchema, type CreateEventCollectionSaleInput } from "../validations";
import { useCreateEventCollectionSale, useUpdateEventCollectionSale } from "../hooks/useEventCollectionSales";
import type { EventCollectionSaleResource } from "../types";
import { useEventCollectionItems } from "@/modules/event-collection-items/hooks/useEventCollectionItems";
import { useMembers } from "@/modules/members/hooks/useMembersQueries";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Separator } from "@/components/ui/separator";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";
import { SaleItemFields } from "./SaleItemFields";
import { SaleBuyerFields } from "./SaleBuyerFields";

interface EventCollectionSaleFormProps {
  event_collection_id: number;
  initialData?: EventCollectionSaleResource;
  onSuccess?: () => void;
}

export function EventCollectionSaleForm({ event_collection_id, initialData, onSuccess }: EventCollectionSaleFormProps) {
  const { t } = useTranslation();
  const formId = useId();
  const createMutation = useCreateEventCollectionSale();
  const updateMutation = useUpdateEventCollectionSale();

  const { data: itemsData, isLoading: isLoadingItems } = useEventCollectionItems({ event_collection_id });
  const { data: membersData, isLoading: isLoadingMembers } = useMembers({ perPage: 200 });

  const attrs = initialData?.attributes;
  const schema = useMemo(() => getCreateEventCollectionSaleSchema(t), [t]);

  const form = useForm<CreateEventCollectionSaleInput>({
    resolver: zodResolver(schema) as Resolver<CreateEventCollectionSaleInput>,
    defaultValues: attrs
      ? {
          event_collection_item_id: attrs.event_collection_item_id,
          member_id: attrs.member_id ?? undefined,
          person_name: attrs.person_name ?? "",
          quantity: attrs.quantity,
          total_price: parseFloat(attrs.total_price),
          sale_date: attrs.sale_date,
        }
      : {
          event_collection_item_id: 0,
          person_name: "",
          quantity: 1,
          total_price: 0,
          sale_date: new Date().toISOString().split("T")[0],
        },
  });

  const onSubmit = async (values: CreateEventCollectionSaleInput) => {
    const payload = { ...values, person_name: values.person_name || undefined };
    try {
      if (initialData) {
        await updateMutation.mutateAsync({ id: initialData.id, ...payload });
        toast.success(t("eventCollections.sales.success_update"), { position: "top-right" });
      } else {
        await createMutation.mutateAsync(payload);
        toast.success(t("eventCollections.sales.success_create"), { position: "top-right" });
      }
      onSuccess?.();
    } catch {
      toast.error(t("eventCollections.sales.error_save"), { position: "top-right" });
    }
  };

  const isLoading = createMutation.isPending || updateMutation.isPending;
  const items = itemsData?.data ?? [];
  const members = membersData?.data ?? [];

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <SaleItemFields form={form} formId={formId} items={items} isLoadingItems={isLoadingItems} />
      <Separator />
      <SaleBuyerFields form={form} formId={formId} members={members} isLoadingMembers={isLoadingMembers} />

      <Button type="submit" disabled={isLoading} className="w-full">
        {isLoading && <Spinner data-icon="inline-start" aria-hidden="true" />}
        {initialData ? t("eventCollections.sales.submit_update") : t("eventCollections.sales.submit_create")}
      </Button>
    </form>
  );
}
