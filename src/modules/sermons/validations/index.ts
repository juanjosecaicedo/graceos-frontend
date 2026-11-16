import { z } from "zod";

type TFn = (key: string) => string;

export const createSermonSchema = (t: TFn) =>
  z.object({
    title: z.string().min(2, t("sermons.validation.title_min")),
    speaker_name: z.string().min(2, t("sermons.validation.speaker_min")),
    preached_at: z.string().min(1, t("sermons.validation.date_required")),
    sermon_series_id: z.number().optional(),
    scripture_reference: z.string().optional(),
    description: z.string().optional(),
    video_url: z.string().url(t("sermons.validation.url_invalid")).optional().or(z.literal("")),
    audio_url: z.string().url(t("sermons.validation.url_invalid")).optional().or(z.literal("")),
    study_guide_url: z.string().url(t("sermons.validation.url_invalid")).optional().or(z.literal("")),
    duration_minutes: z.number().int().min(1).optional(),
    is_published: z.boolean(),
  });

export type SermonFormValues = z.infer<ReturnType<typeof createSermonSchema>>;
