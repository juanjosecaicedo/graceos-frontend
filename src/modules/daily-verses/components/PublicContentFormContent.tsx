"use client";

import { useEffect, useState } from "react";
import { AlertCircle, AlertTriangle, CheckCircle2 } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useTranslation } from "@/context/i18n-context";
import { dailyVersePublicLinksApi } from "../api-client/public-links";
import type { PublicContentData, SubmitDailyVerseContentInput } from "../types";
import type { UploadedVideo } from "../types/video-upload";
import { validateContentForm } from "../utils/validation";
import { DailyVerseCardPreview } from "./DailyVerseCardPreview";
import { DailyVerseStoryPreview } from "./DailyVerseStoryPreview";
import { ThemeDesignerFields } from "./ThemeDesignerFields";
import { SummaryFieldCard } from "./content/SummaryFieldCard";
import { VideoUploadCard } from "./content/VideoUploadCard";

export function PublicContentFormContent({ token }: { token: string }) {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(true);
  const [meta, setMeta] = useState<PublicContentData | null>(null);
  const [fatalError, setFatalError] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [localVideoPreviewUrl, setLocalVideoPreviewUrl] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const [form, setForm] = useState<SubmitDailyVerseContentInput>({
    verse_text: "",
    reference_book: "",
    reference_chapter: 1,
    reference_verses: "",
    bible_version: "RVR1960",
    video_path: null,
    video_original_name: null,
    video_mime_type: null,
    video_size_bytes: null,
    video_duration_seconds: null,
    theme_background_type: "solid",
    theme_background_color: "#1E3A8A",
    theme_background_gradient_end: null,
    theme_text_color: "#FFFFFF",
    theme_font: "sans",
    theme_alignment: "center",
    summary_html: null,
    guidelines_confirmed: false,
  });

  useEffect(() => {
    let active = true;
    dailyVersePublicLinksApi
      .getContent(token)
      .then((res) => {
        if (!active) return;
        setMeta(res.data);
        const existing = res.data.existing_verse?.attributes;
        if (existing) {
          setForm({
            verse_text: existing.verse_text,
            reference_book: existing.reference_book,
            reference_chapter: existing.reference_chapter,
            reference_verses: existing.reference_verses,
            bible_version: existing.bible_version,
            video_path: existing.video_path,
            video_original_name: existing.video_original_name,
            video_mime_type: existing.video_mime_type,
            video_size_bytes: existing.video_size_bytes,
            video_duration_seconds: existing.video_duration_seconds,
            theme_background_type: existing.theme_background_type,
            theme_background_color: existing.theme_background_color,
            theme_background_gradient_end: existing.theme_background_gradient_end,
            theme_text_color: existing.theme_text_color,
            theme_font: existing.theme_font,
            theme_alignment: existing.theme_alignment,
            summary_html: existing.summary_html ?? null,
            guidelines_confirmed: existing.guidelines_confirmed,
          });
          setLocalVideoPreviewUrl(existing.video_url);
        } else if (res.data.config.bible_versions[0]) {
          setForm((prev) => ({
            ...prev,
            bible_version: res.data.config.bible_versions[0],
          }));
        }
      })
      .catch((err: Error) => {
        if (active) setFatalError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [token]);

  const handleVideoUploaded = (video: UploadedVideo, file: File) => {
    setLocalVideoPreviewUrl(URL.createObjectURL(file));
    setForm((prev) => ({ ...prev, ...video }));
    setErrors((prev) => {
      const next = { ...prev };
      delete next.video_path;
      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!meta) return;

    const clientErrors = validateContentForm(form, meta.config, t);
    if (Object.keys(clientErrors).length > 0) {
      setErrors(clientErrors);
      return;
    }

    setSubmitting(true);
    setErrors({});
    try {
      const res = await dailyVersePublicLinksApi.submitContent(token, form);
      setSuccessMessage(res.message);
    } catch (err) {
      const details = (err as { details?: { errors?: Record<string, string[]>; message?: string } }).details;
      if (details?.errors) {
        const mapped: Record<string, string> = {};
        Object.entries(details.errors).forEach(([k, v]) => {
          if (v?.[0]) mapped[k] = v[0];
        });
        setErrors(mapped);
      } else {
        setErrors({ general: (err as Error).message });
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <p className="text-muted-foreground">{t("common.loading")}</p>
      </div>
    );
  }

  if (fatalError || !meta) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-muted/20">
        <Card className="max-w-md w-full text-center">
          <CardHeader className="space-y-2">
            <AlertCircle className="size-10 text-destructive mx-auto" />
            <CardTitle>{t("daily_verse.public.link_unavailable_title")}</CardTitle>
            <CardDescription>{fatalError || t("daily_verse.public.link_unavailable_desc")}</CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  if (successMessage) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-muted/20">
        <Card className="max-w-md w-full text-center">
          <CardHeader className="space-y-3">
            <CheckCircle2 className="size-12 text-primary mx-auto" />
            <CardTitle>{t("daily_verse.public.submit_success_title")}</CardTitle>
            <CardDescription>{successMessage}</CardDescription>
          </CardHeader>
          {meta.config.allow_edit_after_submit && (
            <CardContent>
              <Button type="button" variant="outline" onClick={() => setSuccessMessage(null)}>
                {t("daily_verse.public.edit_again")}
              </Button>
            </CardContent>
          )}
        </Card>
      </div>
    );
  }

  const books = meta.config.bible_books ?? [];
  const selectedBookLabel =
    books.find((b) => b.value === form.reference_book)?.label ?? form.reference_book;

  const formattedRef = selectedBookLabel
    ? `${selectedBookLabel} ${form.reference_chapter}:${form.reference_verses}`
    : "";

  return (
    <div className="min-h-screen bg-linear-to-br from-primary/5 via-background to-secondary/5 py-8 px-4">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="text-center space-y-1">
          <h1 className="text-3xl font-bold">{t("daily_verse.public.content_title")}</h1>
          <p className="text-muted-foreground">
            {t("daily_verse.public.content_subtitle", {
              date: meta.assigned_date,
              church: meta.church_name ?? "—",
            })}
          </p>
        </div>

        {meta.changes_requested_reason && (
          <Alert variant="destructive">
            <AlertTriangle className="size-4" />
            <AlertTitle>{t("daily_verse.public.changes_requested_title")}</AlertTitle>
            <AlertDescription>{meta.changes_requested_reason}</AlertDescription>
          </Alert>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">{t("daily_verse.content.verse_section")}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Field data-invalid={Boolean(errors.verse_text)}>
                  <div className="flex justify-between">
                    <FieldLabel>{t("daily_verse.content.verse_text")}</FieldLabel>
                    <span className="text-xs text-muted-foreground">
                      {form.verse_text.length} / {meta.config.max_length}
                    </span>
                  </div>
                  <Textarea
                    rows={4}
                    value={form.verse_text}
                    onChange={(e) => setForm((p) => ({ ...p, verse_text: e.target.value }))}
                  />
                  {errors.verse_text && <FieldError errors={[{ message: errors.verse_text }]} />}
                </Field>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <Field className="col-span-2 sm:col-span-1" data-invalid={Boolean(errors.reference_book)}>
                    <FieldLabel>{t("daily_verse.content.book")}</FieldLabel>
                    <Select
                      value={form.reference_book}
                      onValueChange={(val) => setForm((p) => ({ ...p, reference_book: val }))}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder={t("daily_verse.content.book")} />
                      </SelectTrigger>
                      <SelectContent className="max-h-72">
                        {books.map((b) => (
                          <SelectItem key={b.value} value={b.value}>
                            {b.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.reference_book && <FieldError errors={[{ message: errors.reference_book }]} />}
                  </Field>
                  <Field data-invalid={Boolean(errors.reference_chapter)}>
                    <FieldLabel>{t("daily_verse.content.chapter")}</FieldLabel>
                    <Input
                      type="number"
                      min={1}
                      value={form.reference_chapter}
                      onChange={(e) => setForm((p) => ({ ...p, reference_chapter: Number(e.target.value) }))}
                    />
                  </Field>
                  <Field data-invalid={Boolean(errors.reference_verses)}>
                    <FieldLabel>{t("daily_verse.content.verses")}</FieldLabel>
                    <Input
                      value={form.reference_verses}
                      onChange={(e) => setForm((p) => ({ ...p, reference_verses: e.target.value }))}
                    />
                  </Field>
                  <Field>
                    <FieldLabel>{t("daily_verse.content.bible_version")}</FieldLabel>
                    <Select
                      value={form.bible_version}
                      onValueChange={(val) => setForm((p) => ({ ...p, bible_version: val }))}
                    >
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {meta.config.bible_versions.map((v) => (
                          <SelectItem key={v} value={v}>{v}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </Field>
                </div>
              </CardContent>
            </Card>

            <VideoUploadCard
              token={token}
              config={meta.config}
              fileName={form.video_original_name}
              error={errors.video_path}
              onUploaded={handleVideoUploaded}
              onUploadingChange={setUploadingVideo}
            />

            <Card>
              <CardHeader>
                <CardTitle className="text-base">{t("daily_verse.content.theme_section")}</CardTitle>
              </CardHeader>
              <CardContent>
                <ThemeDesignerFields
                  values={form}
                  presets={meta.config.allowed_colors}
                  allowedFonts={meta.config.allowed_fonts}
                  contrastMinRatio={meta.config.contrast_min_ratio}
                  contrastEnforcement={meta.config.contrast_enforcement}
                  error={errors.theme_text_color}
                  onChange={(patch) => setForm((p) => ({ ...p, ...patch }))}
                />
              </CardContent>
            </Card>

            <SummaryFieldCard
              value={form.summary_html}
              maxLength={meta.config.summary_max_length ?? 5000}
              error={errors.summary_html}
              onChange={(html) => setForm((p) => ({ ...p, summary_html: html }))}
            />

            <Card>
              <CardHeader>
                <CardTitle className="text-base">{t("daily_verse.content.guidelines_title")}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <ul className="list-disc pl-5 space-y-1.5 text-sm text-muted-foreground">
                  {meta.config.guidelines.map((line, i) => (
                    <li key={i}>{line}</li>
                  ))}
                </ul>
                <label className="flex items-center gap-2 text-sm font-medium cursor-pointer">
                  <Checkbox
                    checked={form.guidelines_confirmed}
                    onCheckedChange={(c) =>
                      setForm((p) => ({ ...p, guidelines_confirmed: Boolean(c) }))
                    }
                  />
                  <span>{t("daily_verse.content.guidelines_checkbox")}</span>
                </label>
                {errors.guidelines_confirmed && (
                  <p className="text-sm text-destructive">{errors.guidelines_confirmed}</p>
                )}
                {errors.general && (
                  <p className="text-sm text-destructive">{errors.general}</p>
                )}

                <Button type="submit" size="lg" className="w-full" disabled={submitting || uploadingVideo}>
                  {submitting ? t("common.saving") : t("daily_verse.content.submit_btn")}
                </Button>
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">{t("daily_verse.detail.card_preview")}</CardTitle>
              </CardHeader>
              <CardContent>
                <DailyVerseCardPreview
                  verseText={form.verse_text}
                  reference={formattedRef}
                  bibleVersion={form.bible_version}
                  memberName={meta.member_name}
                  churchName={meta.church_name}
                  backgroundType={form.theme_background_type}
                  backgroundColor={form.theme_background_color}
                  gradientEndColor={form.theme_background_gradient_end}
                  textColor={form.theme_text_color}
                  font={form.theme_font}
                  alignment={form.theme_alignment}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">{t("daily_verse.detail.story_preview")}</CardTitle>
              </CardHeader>
              <CardContent className="flex justify-center">
                <DailyVerseStoryPreview
                  verseText={form.verse_text}
                  reference={formattedRef}
                  bibleVersion={form.bible_version}
                  memberName={meta.member_name}
                  churchName={meta.church_name}
                  videoUrl={localVideoPreviewUrl}
                  backgroundType={form.theme_background_type}
                  backgroundColor={form.theme_background_color}
                  gradientEndColor={form.theme_background_gradient_end}
                  textColor={form.theme_text_color}
                  font={form.theme_font}
                  alignment={form.theme_alignment}
                />
              </CardContent>
            </Card>
          </div>
        </form>
      </div>
    </div>
  );
}

