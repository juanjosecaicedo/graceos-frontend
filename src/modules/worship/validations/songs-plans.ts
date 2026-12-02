import { z } from "zod";
import { duplicateSectionIndexes } from "../utils/song-sections";

type Translate = (key: string) => string;

const KEY_REGEX = /^[A-G][#b]?m?$/;
const TIME_SIG_REGEX = /^\d{1,2}\/\d{1,2}$/;

export function parseUniqueList(raw: string): string[] {
  return Array.from(new Set(raw.split(",").map((s) => s.trim()).filter(Boolean)));
}

export function createSongSchema(t: Translate) {
  return z.object({
    title: z.string().trim().min(1, t("worship.validation.title_required")).max(255),
    artist: z.string().trim().max(255),
    default_key: z.string().trim().regex(KEY_REGEX, t("worship.validation.key_invalid")),
    visibility: z.enum(["private", "shared"]),
    tempo: z
      .string()
      .trim()
      .refine((v) => !v || (/^\d+$/.test(v) && Number(v) >= 1 && Number(v) <= 500), {
        message: t("worship.validation.tempo_range"),
      }),
    time_signature: z
      .string()
      .trim()
      .refine((v) => !v || TIME_SIG_REGEX.test(v), t("worship.validation.time_sig_invalid")),
    themes_text: z.string().superRefine((val, ctx) => {
      const items = parseUniqueList(val);
      if (items.length > 4) {
        ctx.addIssue({ code: "custom", message: t("worship.validation.themes_max") });
      }
      if (items.some((item) => item.length > 50)) {
        ctx.addIssue({ code: "custom", message: t("worship.validation.theme_max_length") });
      }
    }),
    ccli_number: z.string().trim().max(30),
    copyright: z.string().trim().max(255),
    description: z.string().max(5000, t("worship.validation.description_max")),
    folder_ids: z.array(z.number().int()),
    sections: z.array(z.object({
      name: z.string().trim().max(50, t("worship.validation.section_name_max")),
      body: z.string(),
      note: z.string().max(500, t("worship.validation.section_note_max")),
    })).max(60, t("worship.validation.parts_max")),
    structure: z.array(z.object({
      name: z.string().trim().min(1).max(50),
      repeat: z.number().int().min(1).max(10, t("worship.validation.repeat_range")),
    })).max(60, t("worship.validation.parts_max")),
  }).superRefine((vals, ctx) => {
    duplicateSectionIndexes(vals.sections.map((s) => s.name)).forEach((index) => {
      ctx.addIssue({ code: "custom", path: ["sections", index, "name"], message: t("worship.validation.section_name_duplicate") });
    });
    const content = vals.sections.map((s) => `${s.name}\n${s.body}`).join("\n\n");
    if (content.length > 50000) {
      ctx.addIssue({ code: "custom", path: ["sections"], message: t("worship.validation.content_max") });
    }
  });
}

export type SongFormValues = z.infer<ReturnType<typeof createSongSchema>>;

export function createSongLinkSchema(t: Translate) {
  return z.object({
    name: z.string().trim().min(1, t("worship.validation.name_required")).max(255),
    url: z.string().trim().url(t("worship.validation.url_invalid")).max(2048),
  });
}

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
