import { z } from "zod";
import type { TFunction } from "@/context/i18n-context";

export const getPastorSchema = (t: TFunction) =>
  z.object({
    member_id: z
      .number({
        error: t("pastors.validation.member_required"),
      })
      .min(1, { message: t("pastors.validation.member_required") }),
    church_id: z
      .number({
        error: t("pastors.validation.church_required"),
      })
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
      {
        error: t("pastors.validation.pastoral_role_required"),
      }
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
  });

export const pastorSchema = getPastorSchema((k) => k);

export type PastorFormData = z.infer<typeof pastorSchema>;
