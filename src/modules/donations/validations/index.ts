import { z } from "zod";
import { baseQuerySchema } from "@/lib/zod-validations";
import type { TFunction } from "@/context/i18n-context";

const getDateValueSchema = (t: TFunction) =>
  z
    .union(
      [
        z.date({ error: t("donations.validation.date_invalid") }),
        z.string({ error: t("donations.validation.date_invalid") }),
      ],
      { error: t("donations.validation.date_invalid") },
    )
    .refine((value) => !Number.isNaN(new Date(value).getTime()), {
      message: t("donations.validation.date_invalid"),
    });

export const getDonationSchema = (t: TFunction) =>
  z.object({
    amount: z
      .number({ error: t("donations.validation.amount_required") })
      .positive({ message: t("donations.validation.amount_positive") }),
    date: getDateValueSchema(t),
    donor: z.string().optional(),
    note: z.string().optional(),
    type: z.enum(["anonymous", "identified", "member"], {
      message: t("donations.validation.type_required"),
    }),
    campaignId: z
      .number({ error: t("donations.validation.campaign_required") })
      .min(1, { message: t("donations.validation.campaign_required") }),
    memberId: z.number().optional().nullable(),
  });

export const donationSchema = getDonationSchema((k) => k);

export const getCampaignSchema = (t: TFunction) =>
  z
    .object({
      name: z
        .string({ error: t("donations.validation.name_min") })
        .min(3, { message: t("donations.validation.name_min") }),
      description: z
        .string({ error: t("donations.validation.description_min") })
        .min(10, { message: t("donations.validation.description_min") }),
      goal: z
        .number({ error: t("donations.validation.goal_required") })
        .positive({ message: t("donations.validation.goal_positive") }),
      startDate: getDateValueSchema(t),
      endDate: getDateValueSchema(t),
      categoryId: z
        .number({ error: t("donations.validation.category_required") })
        .min(1, { message: t("donations.validation.category_required") }),
      churchId: z.number().optional().nullable(),
    })
    .refine((data) => new Date(data.endDate) > new Date(data.startDate), {
      message: t("donations.validation.end_date_after_start"),
      path: ["endDate"],
    });

export const campaignSchema = getCampaignSchema((k) => k);

export const donationQuerySchema = baseQuerySchema.extend({
  campaignId: z.number().optional(),
  memberId: z.number().optional(),
});

export const campaignQuerySchema = baseQuerySchema.extend({
  churchId: z.number().optional(),
  categoryId: z.number().optional(),
});

export type DonationFormData = z.infer<typeof donationSchema>;
export type CampaignFormData = z.infer<typeof campaignSchema>;
