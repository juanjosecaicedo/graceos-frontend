import { z } from "zod";

type Translate = (key: string) => string;

export function createPlanDetailsSchema(t: Translate) {
  return z.object({
    title: z.string().trim().min(1, t("worship.validation.title_required")).max(255),
    notes: z.string().max(5000).optional().nullable(),
  });
}

export function createPlanSourceSchema(t: Translate) {
  return z.object({
    source_key: z.string().min(1, t("worship.plans.create.source_placeholder")),
    template_id: z.string().optional(),
    title: z.string().max(255).optional(),
    notes: z.string().max(5000).optional(),
  });
}

export function createMomentSchema(t: Translate) {
  return z.object({
    title: z.string().trim().min(1, t("worship.validation.title_required")).max(255),
    description: z.string().max(2000).optional().nullable(),
    duration_minutes: z
      .union([z.literal(""), z.coerce.number().int().min(1).max(600)])
      .optional()
      .nullable(),
    lead_member_id: z.string().optional().nullable(),
  });
}
