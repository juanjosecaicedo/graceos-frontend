"use client";

import { useRouter } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { InventoryForm } from "./inventory-form";
import { useInventoriesMutations } from "../hooks/useInventoriesMutations";
import { useTranslation } from "@/context/i18n-context";
import { InventoryFormData } from "../validations";

export function InventoryCreateContent() {
  const router = useRouter();
  const { create } = useInventoriesMutations();
  const { t } = useTranslation();

  const handleSubmit = async (data: InventoryFormData) => {
    await create.mutateAsync({
      name: data.name,
      code: data.code,
      condition: data.condition,
      location: data.location,
      quantity: Number(data.quantity),
      acquisition_value: Number(data.acquisition_value),
      acquisition_date: data.acquisition_date || undefined,
      expiration_date: data.expiration_date || undefined,
      description: data.description || undefined,
      notes: data.notes || undefined,
      responsible_id: data.responsible_id ? Number(data.responsible_id) : undefined,
      church_id: Number(data.church_id),
      requires_maintenance: Boolean(data.requires_maintenance),
      maintenance_frequency_days: data.maintenance_frequency_days ? Number(data.maintenance_frequency_days) : undefined,
      next_maintenance_at: data.next_maintenance_at || undefined,
    });
    router.push("/inventory");
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("inventories.create_title")}</CardTitle>
        <CardDescription>{t("inventories.create_description")}</CardDescription>
      </CardHeader>
      <CardContent>
        <InventoryForm
          mode="create"
          onSubmit={handleSubmit}
          isSubmitting={create.isPending}
        />
      </CardContent>
    </Card>
  );
}
