import { z } from "zod"
import type { TFunction } from "@/context/i18n-context"

export const getDonationCategorySchema = (t: TFunction) =>
  z.object({
    name: z.string().min(2, t("validation.name_min_2", { defaultValue: "El nombre debe tener al menos 2 caracteres" })),
    description: z.string().optional(),
    color: z.string().min(1, t("validation.color_required", { defaultValue: "El color es requerido" })),
  })

export type DonationCategoryFormData = {
  name: string
  description?: string
  color: string
}

