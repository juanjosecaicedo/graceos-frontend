"use client";

import { useRouter } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { InventoryForm } from "./inventory-form";
import { useInventoriesMutations } from "../hooks/useInventoriesMutations";
import { useInventory } from "../hooks/useInventoriesQueries";
import { useTranslation } from "@/context/i18n-context";
import { InventoryFormData } from "../validations";

interface InventoryEditContentProps {
  id: string | number;
}

export function InventoryEditContent({ id }: InventoryEditContentProps) {
  const router = useRouter();
  const { update } = useInventoriesMutations();
  const { data, isLoading } = useInventory(id);
  const { t } = useTranslation();

  if (isLoading) {
    return (
      <Card aria-busy="true">
        <CardHeader className="space-y-2">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-72" />
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
          <Skeleton className="h-24 w-full" />
        </CardContent>
      </Card>
    );
  }

  const item = data?.data;
  if (!item) {
    return (
      <div className="py-12 text-center text-sm text-muted-foreground">
        {t("inventories.not_found")}
      </div>
    );
  }

  const attrs = item.attributes;
  const initialResponsibles =
    attrs.responsibles?.map((member) => ({
      id: Number(member.id),
      full_name: member.attributes.full_name,
      color: member.attributes.color,
      document_number: member.attributes.document_number,
    })) ?? [];

  const initialData: Partial<InventoryFormData> = {
    name: attrs.name,
    code: attrs.code,
    condition: attrs.condition,
    location: attrs.location,
    quantity: attrs.quantity,
    acquisition_value: parseFloat(attrs.acquisition_value) || 0,
    acquisition_date: attrs.acquisition_date || undefined,
    expiration_date: attrs.expiration_date || undefined,
    description: attrs.description || "",
    notes: attrs.notes || "",
    responsible: Array.isArray(attrs.responsible)
      ? attrs.responsible.map(Number)
      : [],
    church_id: attrs.church_id ?? undefined,
    requires_maintenance: attrs.requires_maintenance ?? false,
    maintenance_frequency_days: attrs.maintenance_frequency_days || undefined,
    next_maintenance_at: attrs.next_maintenance_at || undefined,
  };

  const handleSubmit = async (formData: InventoryFormData) => {
    await update.mutateAsync({
      id,
      name: formData.name,
      code: formData.code,
      condition: formData.condition,
      location: formData.location,
      quantity: Number(formData.quantity),
      acquisition_value: Number(formData.acquisition_value),
      acquisition_date: formData.acquisition_date || undefined,
      expiration_date: formData.expiration_date || undefined,
      description: formData.description || undefined,
      notes: formData.notes || undefined,
      responsible: formData.responsible?.length
        ? formData.responsible.map(Number)
        : [],
      church_id: Number(formData.church_id),
      requires_maintenance: Boolean(formData.requires_maintenance),
      maintenance_frequency_days: formData.maintenance_frequency_days
        ? Number(formData.maintenance_frequency_days)
        : undefined,
      next_maintenance_at: formData.next_maintenance_at || undefined,
    });
    router.push("/inventory");
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("inventories.edit_title")}</CardTitle>
        <CardDescription>{t("inventories.edit_description")}</CardDescription>
      </CardHeader>
      <CardContent>
        <InventoryForm
          key={String(id)}
          mode="edit"
          id={id}
          initialData={initialData}
          initialResponsibles={initialResponsibles}
          onSubmit={handleSubmit}
          isSubmitting={update.isPending}
        />
      </CardContent>
    </Card>
  );
}
