import { z } from "zod";
import type { TFunction } from "@/context/i18n-context";
import { MARITAL_STATUS_VALUES } from "@/modules/members/types/members";

export const getVisitorCreateSchema = (t: TFunction) =>
  z.object({
    first_name: z.string().min(2, t("members.validation.first_name_min")),
    last_name: z.string().min(2, t("members.validation.last_name_min")),
    membership_date: z
      .string()
      .min(1, t("members.validation.membership_date_required")),
    church_id: z
      .number({ error: t("members.validation.church_required") })
      .positive(t("members.validation.church_required")),
    document_type: z.string().optional(),
    document_number: z.string().optional(),
    email: z
      .email(t("members.validation.invalid_email"))
      .optional()
      .or(z.literal("")),
    phone: z.string().optional(),
    address: z.string().optional(),
    birth_date: z.string().optional(),
    gender: z.string().optional(),
    marital_status: z.enum(MARITAL_STATUS_VALUES).optional(),
  });

export type VisitorFormValues = z.infer<
  ReturnType<typeof getVisitorCreateSchema>
>;

export const getVisitorFollowUpSchema = (t: TFunction) =>
  z.object({
    followed_by: z
      .number({
        error: t("members.visitors.follow_ups.validation.followed_by_required"),
      })
      .positive(
        t("members.visitors.follow_ups.validation.followed_by_required"),
      ),
    followup_date: z
      .string()
      .min(
        1,
        t("members.visitors.follow_ups.validation.followup_date_required"),
      ),
    next_followup_date: z.string().optional(),
    method: z.enum(["phone_call", "whatsapp", "visit", "email", "in_person"]),
    outcome: z.enum([
      "no_answer",
      "interested",
      "not_interested",
      "will_return",
      "converted",
    ]),
    notes: z.string().optional(),
  });

export type VisitorFollowUpFormValues = z.infer<
  ReturnType<typeof getVisitorFollowUpSchema>
>;
