import { z } from "zod"

export const getChurchSchema = (t: (key: string) => string) => z.object({
  name: z.string().min(3, { message: t("churches.validation.name_min") }),
  type: z.enum(["church", "child_church", "cell", "preaching_point", "mission_field"], {
    message: t("churches.validation.type_required"),
  }),
  address: z.string().min(3, { message: t("churches.validation.address_required") }),
  country: z.string().min(1, { message: t("churches.validation.country_required") }),
  city: z.string().min(2, { message: t("churches.validation.city_required") }),
  state: z.string().optional(),
  email: z
    .email({ message: t("churches.validation.email_invalid") })
    .optional()
    .or(z.literal("").transform(() => undefined)),
  foundation_date: z.string().optional(),
  status: z.enum(["active", "development", "inactive", "closed"], {
    message: t("churches.validation.status_required"),
  }),
  color: z.string().optional(),
  district_id: z.number().nullable().optional(),
  parent_id: z.number().nullable().optional(),
  latitude: z.string().nullable(),
  longitude: z.string().nullable(),
  responsible_id: z.number().nullable().optional(),
  assistant_id: z.number().nullable().optional(),
  logo_id: z.number().nullable().optional(),
})

export const churchSchema = getChurchSchema((k) => k)

export type ChurchFormData = z.infer<typeof churchSchema>
