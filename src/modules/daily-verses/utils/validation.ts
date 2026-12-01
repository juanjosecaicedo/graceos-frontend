import type { TFunction } from "@/context/i18n-context";
import type { PublicContentConfig, SubmitDailyVerseContentInput } from "../types";
import { summarySchema } from "../validations/engagement";
import { evaluateThemeContrast } from "./contrast";

export function validateAssignmentForm(
  values: { assigned_date: string; member_id: number | null },
  t: TFunction,
): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!values.assigned_date) {
    errors.assigned_date = t("daily_verse.validation.assigned_date_required");
  }
  if (!values.member_id) {
    errors.member_id = t("daily_verse.validation.member_required");
  }
  return errors;
}

export function validateContentForm(
  values: SubmitDailyVerseContentInput,
  config: PublicContentConfig,
  t: TFunction,
): Record<string, string> {
  const errors: Record<string, string> = {};

  if (!values.verse_text.trim() || values.verse_text.trim().length < 3) {
    errors.verse_text = t("daily_verse.validation.verse_text_required");
  } else if (values.verse_text.length > config.max_length) {
    errors.verse_text = t("daily_verse.validation.verse_text_max", {
      max: config.max_length,
    });
  }

  if (!values.reference_book.trim()) {
    errors.reference_book = t("daily_verse.validation.reference_book_required");
  }
  if (!values.reference_chapter || values.reference_chapter < 1) {
    errors.reference_chapter = t("daily_verse.validation.reference_chapter_required");
  }
  if (!values.reference_verses.trim()) {
    errors.reference_verses = t("daily_verse.validation.reference_verses_required");
  }
  if (!values.bible_version) {
    errors.bible_version = t("daily_verse.validation.bible_version_required");
  }
  if (config.video_required && !values.video_path) {
    errors.video_path = t("daily_verse.validation.video_required");
  }
  const summary = summarySchema(t, config.summary_max_length ?? 5000).safeParse(values.summary_html);
  if (!summary.success) {
    errors.summary_html = summary.error.issues[0]?.message ?? "";
  }
  if (!values.guidelines_confirmed) {
    errors.guidelines_confirmed = t("daily_verse.validation.guidelines_required");
  }

  const contrast = evaluateThemeContrast({
    textColor: values.theme_text_color,
    backgroundColor: values.theme_background_color,
    backgroundType: values.theme_background_type,
    gradientEndColor: values.theme_background_gradient_end,
    minRatio: config.contrast_min_ratio,
  });

  if (!contrast.meetsWcagAa && config.contrast_enforcement === "block") {
    errors.theme_text_color = t("daily_verse.validation.contrast_blocked", {
      ratio: contrast.ratio ?? 0,
      min: config.contrast_min_ratio,
    });
  }

  return errors;
}

