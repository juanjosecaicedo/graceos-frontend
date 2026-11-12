"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useTranslation } from "@/context/i18n-context";
import { dailyVerseFallbackVersesApi } from "../api-client/fallback-verses";
import { useBibleBooks } from "../hooks/useBibleBooks";
import { useDailyVerseSettings } from "../hooks/useDailyVerseSettings";
import { useFallbackVerse, useFallbackVerseMutations } from "../hooks/useFallbackVerses";
import type { FallbackVerseInput } from "../types";
import { readVideoMetadata, uploadFileToPresignedUrl } from "../utils/s3-upload";
import { DailyVerseCardPreview } from "./DailyVerseCardPreview";
import { ThemeDesignerFields } from "./ThemeDesignerFields";

const INITIAL_FALLBACK_FORM: FallbackVerseInput = {
  title: "",
  verse_text: "",
  reference_book: "",
  reference_chapter: 1,
  reference_verses: "1",
  bible_version: "RVR1960",
  video_path: null,
  video_duration_seconds: null,
  theme_background_type: "gradient",
  theme_background_color: "#1E3A8A",
  theme_background_gradient_end: "#3B82F6",
  theme_text_color: "#FFFFFF",
  theme_font: "sans",
  theme_alignment: "center",
  is_active: true,
  sort_order: 0,
};

export function FallbackVerseFormContent({ id }: { id?: string }) {
  const { t, locale } = useTranslation();
  const router = useRouter();
  const { data: existingData, isLoading } = useFallbackVerse(id ?? "", Boolean(id));
  const { data: settingsRes } = useDailyVerseSettings();
  const { data: booksData } = useBibleBooks();
  const { create, update } = useFallbackVerseMutations();

  const books = booksData?.data ?? [];

  const settings = settingsRes?.data;
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [draft, setDraft] = useState<Partial<FallbackVerseInput>>({});

  const existingAttrs = existingData?.data?.attributes;
  const baseForm: FallbackVerseInput = existingAttrs
    ? {
        title: existingAttrs.title ?? "",
        verse_text: existingAttrs.verse_text,
        reference_book: existingAttrs.reference_book,
        reference_chapter: existingAttrs.reference_chapter,
        reference_verses: existingAttrs.reference_verses,
        bible_version: existingAttrs.bible_version,
        video_path: existingAttrs.video_path,
        thumbnail_path: existingAttrs.thumbnail_path,
        video_duration_seconds: existingAttrs.video_duration_seconds,
        theme_background_type: existingAttrs.theme_background_type,
        theme_background_color: existingAttrs.theme_background_color,
        theme_background_gradient_end: existingAttrs.theme_background_gradient_end,
        theme_text_color: existingAttrs.theme_text_color,
        theme_font: existingAttrs.theme_font,
        theme_alignment: existingAttrs.theme_alignment,
        is_active: existingAttrs.is_active,
        sort_order: existingAttrs.sort_order,
      }
    : INITIAL_FALLBACK_FORM;

  const form: FallbackVerseInput = { ...baseForm, ...draft };
  const setForm = (updater: (prev: FallbackVerseInput) => FallbackVerseInput) => {
    setDraft((prevDraft) => updater({ ...baseForm, ...prevDraft }));
  };

  if (id && isLoading) {
    return <p className="text-sm text-muted-foreground">{t("common.loading")}</p>;
  }

  const handleVideoFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const ext = file.name.split(".").pop()?.toLowerCase() || "mp4";
    const meta = await readVideoMetadata(file);
    setUploadProgress(1);
    const presign = await dailyVerseFallbackVersesApi.presignUpload({
      extension: ext,
      mime_type: file.type || "video/mp4",
      size_bytes: file.size,
    });
    await uploadFileToPresignedUrl(
      presign.data.upload_url,
      file,
      presign.data.headers,
      setUploadProgress,
    );
    setForm((prev) => ({
      ...prev,
      video_path: presign.data.path,
      video_duration_seconds: meta.durationSeconds,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (id) {
      await update.mutateAsync({ id, data: form });
    } else {
      await create.mutateAsync(form);
    }
    router.push(`/${locale}/platform/daily-verses/fallback-verses`);
  };

  const selectedBookLabel =
    books.find((b) => b.value === form.reference_book)?.label ?? form.reference_book;

  const reference = `${selectedBookLabel} ${form.reference_chapter}:${form.reference_verses}`.trim();

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <Card className="lg:col-span-7">
        <CardHeader>
          <CardTitle>
            {id ? t("daily_verse.fallback.edit_title") : t("daily_verse.fallback.create_title")}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field>
              <FieldLabel>{t("daily_verse.fallback.title_col")}</FieldLabel>
              <Input
                value={form.title ?? ""}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              />
            </Field>
            <Field>
              <FieldLabel>{t("daily_verse.fallback.order_col")}</FieldLabel>
              <Input
                type="number"
                min={0}
                value={form.sort_order}
                onChange={(e) => setForm((p) => ({ ...p, sort_order: Number(e.target.value) }))}
              />
            </Field>
          </div>

          <Field>
            <FieldLabel>{t("daily_verse.content.verse_text")}</FieldLabel>
            <Textarea
              rows={3}
              required
              value={form.verse_text}
              onChange={(e) => setForm((p) => ({ ...p, verse_text: e.target.value }))}
            />
          </Field>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Field className="col-span-2 sm:col-span-1">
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
            </Field>
            <Field>
              <FieldLabel>{t("daily_verse.content.chapter")}</FieldLabel>
              <Input
                type="number"
                min={1}
                required
                value={form.reference_chapter}
                onChange={(e) => setForm((p) => ({ ...p, reference_chapter: Number(e.target.value) }))}
              />
            </Field>
            <Field>
              <FieldLabel>{t("daily_verse.content.verses")}</FieldLabel>
              <Input
                required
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
                  {(settings?.bible_versions ?? ["RVR1960", "NVI"]).map((v) => (
                    <SelectItem key={v} value={v}>{v}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          </div>

          <Field>
            <FieldLabel>{t("daily_verse.content.video_optional")}</FieldLabel>
            <Input type="file" accept="video/*" onChange={handleVideoFile} />
            {uploadProgress !== null && <Progress value={uploadProgress} className="mt-2" />}
          </Field>

          <ThemeDesignerFields
            values={form}
            presets={settings?.allowed_colors ?? []}
            allowedFonts={settings?.allowed_fonts ?? ["sans", "serif", "display", "mono"]}
            contrastMinRatio={settings?.contrast_min_ratio ?? 4.5}
            contrastEnforcement={settings?.contrast_enforcement ?? "warn"}
            onChange={(patch) => setForm((p) => ({ ...p, ...patch }))}
          />

          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <Checkbox
              checked={form.is_active}
              onCheckedChange={(checked) => setForm((p) => ({ ...p, is_active: Boolean(checked) }))}
            />
            <span>{t("daily_verse.fallback.is_active")}</span>
          </label>

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push(`/${locale}/platform/daily-verses/fallback-verses`)}
            >
              {t("common.cancel")}
            </Button>
            <Button type="submit" disabled={create.isPending || update.isPending}>
              {t("common.save")}
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="lg:col-span-5">
        <DailyVerseCardPreview
          verseText={form.verse_text}
          reference={reference}
          bibleVersion={form.bible_version}
          backgroundType={form.theme_background_type}
          backgroundColor={form.theme_background_color}
          gradientEndColor={form.theme_background_gradient_end}
          textColor={form.theme_text_color}
          font={form.theme_font}
          alignment={form.theme_alignment}
        />
      </div>
    </form>
  );
}

