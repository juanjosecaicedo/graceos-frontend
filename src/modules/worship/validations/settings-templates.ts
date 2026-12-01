import { z } from "zod";

type Translate = (key: string) => string;

export function createPositionSchema(t: Translate) {
  return z.object({
    name: z.string().trim().min(1, t("worship.validation.name_required")).max(100),
    group_name: z.string().trim().max(60).optional().nullable(),
    leads_worship: z.boolean(),
    sort_order: z.coerce.number().int().min(0).max(1000).optional(),
  });
}

export function createOrganizerSchema(t: Translate) {
  return z.object({
    member_id: z.preprocess(
      (v) => (v === "" || v === null || v === undefined ? 0 : Number(v)),
      z.number().int().positive(t("worship.validation.member_required")),
    ),
    role: z.enum(["administrative_director", "music_director", "scheduler", "song_editor"]),
  });
}

export function createTemplateSchema(t: Translate) {
  return z.object({
    name: z.string().trim().min(1, t("worship.validation.name_required")).max(100),
    plan_title: z.string().trim().max(255).optional().nullable(),
    notes: z.string().max(5000).optional().nullable(),
  });
}

export function createReminderRuleSchema(t: Translate) {
  return z.object({
    worship_template_id: z.string().optional().nullable(),
    days_before: z.coerce
      .number()
      .int()
      .min(0, t("worship.validation.days_range"))
      .max(30, t("worship.validation.days_range")),
    time: z.string().regex(/^\d{2}:\d{2}$/, t("worship.validation.time_invalid")),
    audience: z.enum(["pending", "everyone"]),
  });
}
