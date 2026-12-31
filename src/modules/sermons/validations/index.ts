import { z } from "zod";

type TFn = (key: string) => string;

const hasScheme = (url: string) => /^[a-z][a-z\d+.-]*:/i.test(url) && !/^[\w.-]+:\d/.test(url);

/** Acepta enlaces copiados sin `https://`, como `youtube.com/watch?v=…`. */
const completeUrl = (url: string) => (url && !hasScheme(url) ? `https://${url}` : url);

function isWebUrl(url: string) {
  if (!url) return true;
  if (/\s/.test(url) || !URL.canParse(url)) return false;
  const { protocol, hostname } = new URL(url);
  return /^https?:$/.test(protocol) && hostname.includes(".");
}

const optionalUrl = (t: TFn) =>
  z.string().trim().transform(completeUrl)
    .refine(isWebUrl, t("sermons.validation.url_invalid"))
    .refine((url) => url.length <= 500, t("sermons.validation.url_max"));

/** Un formulario nuevo empieza sin iglesia. */
const churchId = (t: TFn) => z.number().optional().pipe(z.number({ error: t("sermons.validation.church_required") }));

export const createSermonSchema = (t: TFn) =>
  z.object({
    church_id: churchId(t),
    title: z.string().trim().min(1, t("sermons.validation.title_required")).max(200, t("sermons.validation.max_200")),
    speaker_name: z.string().trim().min(1, t("sermons.validation.speaker_required")).max(150, t("sermons.validation.max_150")),
    preached_at: z.string().min(1, t("sermons.validation.date_required")),
    scripture_reference: z.string().trim().max(200, t("sermons.validation.max_200")),
    sermon_series_id: z.number().nullable(),
    /** Nombre de la serie que se crea junto con la prédica; `null` si no se crea. */
    new_series: z.string().trim().min(1, t("sermons.validation.series_required")).max(200, t("sermons.validation.max_200")).nullable(),
    description: z.string().trim(),
    video_url: optionalUrl(t),
    audio_url: optionalUrl(t),
    study_guide_url: optionalUrl(t),
    duration_minutes: z.string().trim().regex(/^([1-9]\d{0,3})?$/, t("sermons.validation.duration_invalid")),
  });

export const createSeriesSchema = (t: TFn) =>
  z.object({
    church_id: churchId(t),
    title: z.string().trim().min(1, t("sermons.validation.series_required")).max(200, t("sermons.validation.max_200")),
    description: z.string().trim(),
  });

type SermonSchema = ReturnType<typeof createSermonSchema>;
type SeriesSchema = ReturnType<typeof createSeriesSchema>;

export type SermonFormValues = z.output<SermonSchema>;
export type SermonFormInput = z.input<SermonSchema>;
export type SeriesFormValues = z.output<SeriesSchema>;
export type SeriesFormInput = z.input<SeriesSchema>;
