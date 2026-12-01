import { z } from "zod";
import type { TFunction } from "@/context/i18n-context";

export const getNewBelieverSchema = (t: TFunction) =>
  z.object({
    first_name: z.string().trim().min(1, { message: t("members.new_believer_dialog.first_name_required") }).max(255),
    last_name: z.string().trim().min(1, { message: t("members.new_believer_dialog.last_name_required") }).max(255),
    church_id: z.number({ error: t("members.new_believer_dialog.church_required") }).int().positive({
      message: t("members.new_believer_dialog.church_required"),
    }),
    email: z
      .string()
      .trim()
      .refine((v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), {
        message: t("members.new_believer_dialog.invalid_email"),
      })
      .optional(),
    phone: z.string().trim().max(20).optional(),
    gender: z.enum(["male", "female"]).optional(),
    address: z.string().trim().max(500).optional(),
    membership_date: z.string().optional(),
    notes: z.string().max(1000).optional(),
  });

export type NewBelieverFormData = z.infer<ReturnType<typeof getNewBelieverSchema>>;

