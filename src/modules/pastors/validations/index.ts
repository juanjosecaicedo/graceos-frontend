import { z } from "zod";
import type { TFunction } from "@/context/i18n-context";

export const getPastorSchema = (t: TFunction) =>
  z
    .object({
      member_id: z
        .number({ error: t("pastors.validation.member_required") })
        .min(1, { message: t("pastors.validation.member_required") }),
      church_id: z
        .number({ error: t("pastors.validation.church_required") })
        .min(1, { message: t("pastors.validation.church_required") }),
      pastoral_role: z.enum(
        [
          "senior_pastor",
          "associate_pastor",
          "assistant_pastor",
          "youth_pastor",
          "worship_pastor",
          "children_pastor",
          "executive_pastor",
          "missions_pastor",
        ],
        { error: t("pastors.validation.pastoral_role_required") },
      ),
      status: z.enum([
        "active",
        "inactive",
        "retired",
        "suspended",
        "on_leave",
      ]),
      ordination_date: z.string().optional(),
      ordination_church: z.string().optional(),
      credential_number: z.string().optional(),
      credential_expiry_date: z.string().optional(),
      bio: z.string().optional(),
      notes: z.string().optional(),
    })
    .refine(
      (d) =>
        !d.ordination_date ||
        !d.credential_expiry_date ||
        new Date(d.credential_expiry_date) >= new Date(d.ordination_date),
      {
        message: t("pastors.validation.credential_expiry_after_ordination"),
        path: ["credential_expiry_date"],
      },
    );

export const pastorSchema = getPastorSchema((k) => k);
export type PastorFormData = z.infer<typeof pastorSchema>;

export const getChurchHistorySchema = (t: TFunction) =>
  z
    .object({
      church_id: z.string().optional(),
      church_name: z
        .string()
        .trim()
        .min(1, { message: t("pastors.validation.church_name_required") }),
      church_location: z.string().optional(),
      role: z
        .string()
        .trim()
        .min(1, { message: t("pastors.validation.role_required") }),
      start_date: z
        .string()
        .min(1, { message: t("pastors.validation.start_date_required") }),
      end_date: z.string().optional(),
      is_current: z.boolean(),
      reason_for_leaving: z.string().optional(),
      notes: z.string().optional(),
    })
    .refine(
      (d) =>
        d.is_current ||
        !d.start_date ||
        !d.end_date ||
        new Date(d.end_date) > new Date(d.start_date),
      {
        message: t("pastors.validation.end_date_after_start"),
        path: ["end_date"],
      },
    );

export const churchHistorySchema = getChurchHistorySchema((k) => k);
export type ChurchHistoryFormData = z.infer<typeof churchHistorySchema>;
