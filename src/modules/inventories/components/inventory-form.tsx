"use client";

import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { MemberMultiSelectItem } from "@/components/form/member-multi-select-field";
import { useTranslation } from "@/context/i18n-context";
import { getInventorySchema, InventoryFormData } from "../validations";
import { Loader2 } from "lucide-react";
import { InventoryFormBasicFields } from "./inventory-form-basic-fields";
import { InventoryFormFinancialFields } from "./inventory-form-financial-fields";
import { InventoryFormMaintenanceFields } from "./inventory-form-maintenance-fields";

interface InventoryFormProps {
  mode: "create" | "edit";
  initialData?: Partial<InventoryFormData>;
  initialResponsibles?: MemberMultiSelectItem[];
  id?: string | number;
  onSubmit: (data: InventoryFormData) => Promise<void>;
  isSubmitting?: boolean;
}

export function InventoryForm({
  mode,
  initialData,
  initialResponsibles = [],
  onSubmit,
  isSubmitting = false,
}: InventoryFormProps) {
  const { t, locale } = useTranslation();

  const form = useForm<InventoryFormData>({
    resolver: zodResolver(getInventorySchema(t)),
    defaultValues: {
      name: initialData?.name ?? "",
      code: initialData?.code ?? "",
      condition: initialData?.condition ?? "new",
      location: initialData?.location ?? "",
      quantity: initialData?.quantity ?? 1,
      acquisition_value: initialData?.acquisition_value ?? 0,
      acquisition_date: initialData?.acquisition_date ?? undefined,
      expiration_date: initialData?.expiration_date ?? undefined,
      notes: initialData?.notes ?? "",
      description: initialData?.description ?? "",
      responsible: initialData?.responsible ?? [],
      church_id: initialData?.church_id ?? undefined,
      requires_maintenance: initialData?.requires_maintenance ?? false,
      maintenance_frequency_days: initialData?.maintenance_frequency_days ?? undefined,
      next_maintenance_at: initialData?.next_maintenance_at ?? undefined,
    },
  });

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
      <FieldGroup className="space-y-6">
        <InventoryFormBasicFields form={form} isSubmitting={isSubmitting} t={t} />
        <InventoryFormFinancialFields form={form} initialResponsibles={initialResponsibles} isSubmitting={isSubmitting} t={t} />
        <InventoryFormMaintenanceFields form={form} isSubmitting={isSubmitting} t={t} />
      </FieldGroup>

      <div className="flex items-center justify-end gap-3 pt-4 border-t">
        <Button variant="outline" asChild disabled={isSubmitting}>
          <Link href={`/${locale}/inventory`}>{t("inventories.actions.cancel")}</Link>
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {isSubmitting ? t("inventories.actions.saving") : mode === "create" ? t("inventories.actions.create") : t("inventories.actions.save")}
        </Button>
      </div>
    </form>
  );
}
