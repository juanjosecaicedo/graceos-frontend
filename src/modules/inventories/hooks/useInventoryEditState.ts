import { useRouter } from "next/navigation";
import { useInventoriesMutations } from "./useInventoriesMutations";
import { useInventory } from "./useInventoriesQueries";
import { useTranslation } from "@/context/i18n-context";
import { InventoryFormData } from "../validations";

export function useInventoryEditState(id: string | number) {
  const router = useRouter();
  const { update } = useInventoriesMutations();
  const { data, isLoading } = useInventory(id);
  const { t, locale } = useTranslation();

  const item = data?.data;
  const attrs = item?.attributes;

  const initialResponsibles = attrs?.responsibles?.map((m) => ({
    id: Number(m.id), full_name: m.attributes.full_name, color: m.attributes.color, document_number: m.attributes.document_number,
  })) ?? [];

  const initialData: Partial<InventoryFormData> = attrs ? {
    name: attrs.name, code: attrs.code, condition: attrs.condition, location: attrs.location, quantity: attrs.quantity,
    acquisition_value: parseFloat(attrs.acquisition_value) || 0,
    acquisition_date: attrs.acquisition_date || undefined, expiration_date: attrs.expiration_date || undefined,
    description: attrs.description || "", notes: attrs.notes || "",
    responsible: Array.isArray(attrs.responsible) ? attrs.responsible.map(Number) : [],
    church_id: attrs.church_id ?? undefined, requires_maintenance: attrs.requires_maintenance ?? false,
    maintenance_frequency_days: attrs.maintenance_frequency_days || undefined,
    next_maintenance_at: attrs.next_maintenance_at || undefined,
  } : {};

  const handleSubmit = async (formData: InventoryFormData) => {
    await update.mutateAsync({
      id, name: formData.name, code: formData.code, condition: formData.condition, location: formData.location,
      quantity: Number(formData.quantity), acquisition_value: Number(formData.acquisition_value),
      acquisition_date: formData.acquisition_date || undefined, expiration_date: formData.expiration_date || undefined,
      description: formData.description || undefined, notes: formData.notes || undefined,
      responsible: formData.responsible?.length ? formData.responsible.map(Number) : [],
      church_id: Number(formData.church_id), requires_maintenance: Boolean(formData.requires_maintenance),
      maintenance_frequency_days: formData.maintenance_frequency_days ? Number(formData.maintenance_frequency_days) : undefined,
      next_maintenance_at: formData.next_maintenance_at || undefined,
    });
    router.push(`/${locale}/inventory`);
  };

  return { t, item, isLoading, initialData, initialResponsibles, handleSubmit, isSubmitting: update.isPending };
}

