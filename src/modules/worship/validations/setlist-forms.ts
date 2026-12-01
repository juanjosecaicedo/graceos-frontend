import { z } from "zod";

type Translate = (key: string) => string;

const KEY_REGEX = /^[A-G][#b]?m?$/;

export function createSetlistSongEditSchema(t: Translate) {
  return z.object({
    key: z
      .string()
      .trim()
      .refine((v) => !v || KEY_REGEX.test(v), t("worship.validation.key_invalid"))
      .optional(),
    duration_minutes: z
      .string()
      .trim()
      .refine((v) => !v || (/^\d+$/.test(v) && Number(v) >= 1 && Number(v) <= 600), {
        message: t("worship.validation.duration_range"),
      })
      .optional(),
    lead_member_id: z.string().optional(),
    description: z.string().max(2000).optional(),
  });
}

export function createAssignMemberSchema(t: Translate) {
  return z.object({
    member_id: z.string().min(1, t("worship.validation.member_required")),
    worship_position_id: z.string().min(1, t("worship.validation.position_required")),
  });
}

export function createAddTeamSchema(t: Translate) {
  return z.object({
    team_id: z.string().min(1, t("worship.validation.team_required")),
  });
}

export function createTemplateMomentSchema(t: Translate) {
  return z.object({
    title: z.string().trim().min(1, t("worship.validation.title_required")).max(255),
    duration_minutes: z
      .string()
      .trim()
      .refine((v) => !v || (/^\d+$/.test(v) && Number(v) >= 1 && Number(v) <= 600), {
        message: t("worship.validation.duration_range"),
      })
      .optional(),
  });
}

export function createTemplateSlotSchema(t: Translate) {
  return z.object({
    worship_position_id: z.string().min(1, t("worship.validation.position_required")),
    member_id: z.string().optional(),
  });
}

export function createUseTemplateSchema(t: Translate) {
  return z.object({
    source_idx: z.string().min(1, t("worship.plans.create.source_placeholder")),
  });
}
