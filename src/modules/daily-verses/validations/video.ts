import { z } from "zod";
import type { TFunction } from "@/context/i18n-context";
import type { PublicContentConfig } from "../types";

type VideoLimits = Pick<
  PublicContentConfig,
  "video_allowed_formats" | "video_max_size_mb" | "video_max_duration_seconds"
>;

export const videoSchema = (t: TFunction, limits: VideoLimits) =>
  z.object({
    extension: z.string().refine((extension) => limits.video_allowed_formats.includes(extension), {
      message: t("daily_verse.validation.video_format", {
        formats: limits.video_allowed_formats.join(", "),
      }),
    }),
    size_bytes: z.number().max(limits.video_max_size_mb * 1024 * 1024, {
      message: t("daily_verse.validation.video_size", { max: limits.video_max_size_mb }),
    }),
    duration_seconds: z
      .number()
      .max(limits.video_max_duration_seconds, {
        message: t("daily_verse.validation.video_duration", {
          max: limits.video_max_duration_seconds,
        }),
      })
      .nullable(),
  });
