import type { SermonAttributes, UpdateSermonData } from "../types";
import type { SeriesAttributes } from "../types/series";
import type { SeriesFormInput, SermonFormInput, SermonFormValues } from "../validations";
import { today } from "./date";

export const toFormValues = (sermon?: SermonAttributes): SermonFormInput => ({
  church_id: sermon?.church_id,
  title: sermon?.title ?? "",
  speaker_name: sermon?.speaker_name ?? "",
  preached_at: sermon?.preached_at ?? today(),
  scripture_reference: sermon?.scripture_reference ?? "",
  sermon_series_id: sermon?.sermon_series_id ?? null,
  new_series: null,
  description: sermon?.description ?? "",
  video_url: sermon?.video_url ?? "",
  audio_url: sermon?.audio_url ?? "",
  study_guide_url: sermon?.study_guide_url ?? "",
  duration_minutes: sermon?.duration_minutes?.toString() ?? "",
});

export const toSeriesValues = (series?: SeriesAttributes): SeriesFormInput => ({
  church_id: series?.church_id,
  title: series?.title ?? "",
  description: series?.description ?? "",
});

/** Lo que queda vacío viaja como `null` para que la API lo borre. */
export const toPayload = (values: SermonFormValues, seriesId: number | null, isPublished: boolean): Required<UpdateSermonData> => ({
  title: values.title,
  speaker_name: values.speaker_name,
  preached_at: values.preached_at,
  scripture_reference: values.scripture_reference || null,
  sermon_series_id: seriesId,
  description: values.description || null,
  video_url: values.video_url || null,
  audio_url: values.audio_url || null,
  study_guide_url: values.study_guide_url || null,
  duration_minutes: values.duration_minutes ? Number(values.duration_minutes) : null,
  is_published: isPublished,
});
