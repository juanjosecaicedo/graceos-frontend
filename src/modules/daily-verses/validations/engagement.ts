import { z } from "zod";
import type { TFunction } from "@/context/i18n-context";

/** Plain-text length of an HTML string (tags and entities collapsed). */
export function htmlTextLength(html: string | null | undefined): number {
  if (!html) return 0;
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/&[a-z#0-9]+;/gi, " ")
    .replace(/\s+/g, " ")
    .trim().length;
}

export const summarySchema = (t: TFunction, max: number) =>
  z
    .string()
    .nullable()
    .optional()
    .refine((html) => htmlTextLength(html) <= max, {
      message: t("daily_verse.validation.summary_max", { max }),
    });

export const engagementSettingsSchema = (t: TFunction) =>
  z.object({
    reactions_enabled: z.boolean(),
    reactions_allow_anonymous: z.boolean(),
    comments_enabled: z.boolean(),
    comments_allow_anonymous: z.boolean(),
    comments_max_length: z
      .number({ message: t("daily_verse.validation.comments_max_length_range") })
      .int()
      .min(20, t("daily_verse.validation.comments_max_length_range"))
      .max(2000, t("daily_verse.validation.comments_max_length_range")),
    summary_max_length: z
      .number({ message: t("daily_verse.validation.summary_max_length_range") })
      .int()
      .min(100, t("daily_verse.validation.summary_max_length_range"))
      .max(20000, t("daily_verse.validation.summary_max_length_range")),
  });

/** Returns the first validation message per field, keyed like the form. */
export function collectErrors(result: z.ZodSafeParseResult<unknown>): Record<string, string> {
  if (result.success) return {};
  const errors: Record<string, string> = {};
  for (const issue of result.error.issues) {
    const key = String(issue.path[0] ?? "general");
    errors[key] ??= issue.message;
  }
  return errors;
}
