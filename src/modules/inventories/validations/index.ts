import { z } from "zod";

export const getInventorySchema = (t: (key: string, values?: Record<string, string | number>) => string) =>
  z.object({
    name: z
      .string({ error: t("inventories.validation.name_required") })
      .min(1, { message: t("inventories.validation.name_required") })
      .max(50, { message: t("inventories.validation.name_max") }),
    code: z
      .string({ error: t("inventories.validation.code_required") })
      .min(1, { message: t("inventories.validation.code_required") }),
    condition: z.enum(
      ["new", "used", "good", "repaired", "damaged", "out_of_service"],
      {
        message: t("inventories.validation.condition_required"),
      }
    ),
    location: z
      .string({ error: t("inventories.validation.location_required") })
      .min(1, { message: t("inventories.validation.location_required") }),
    quantity: z
      .number({ error: t("inventories.validation.quantity_min") })
      .min(0, { message: t("inventories.validation.quantity_min") }),
    acquisition_value: z
      .number({ error: t("inventories.validation.acquisition_value_min") })
      .min(0, { message: t("inventories.validation.acquisition_value_min") }),
    acquisition_date: z.string().optional().nullable(),
    expiration_date: z.string().optional().nullable(),
    description: z.string().optional().nullable(),
    notes: z.string().optional().nullable(),
    responsible: z.array(z.number()).optional().nullable(),
    church_id: z
      .number({
        error: t("inventories.validation.church_required"),
      })
      .min(1, { message: t("inventories.validation.church_required") }),
    requires_maintenance: z.boolean().optional().nullable(),
    maintenance_frequency_days: z
      .number({ error: t("inventories.validation.maintenance_frequency_min") })
      .min(1, { message: t("inventories.validation.maintenance_frequency_min") })
      .optional()
      .nullable(),
    next_maintenance_at: z.string().optional().nullable(),
  });

export const inventorySchema = getInventorySchema((k) => k);
export type InventoryFormData = z.infer<typeof inventorySchema>;
