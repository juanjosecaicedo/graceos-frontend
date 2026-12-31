"use client";

import { useRouter } from "next/navigation";
import { useTranslation } from "@/context/i18n-context";
import { useSeriesForm } from "../../hooks/useSeriesForm";
import { useSeriesMutations } from "../../hooks/useSeriesMutations";
import type { SeriesResource } from "../../types/series";
import { BackLink } from "../back-link";
import { ChurchField } from "../form/church-field";
import { DeleteSection } from "../form/delete-section";
import { PublishBar } from "../form/publish-bar";
import { TextField } from "../form/text-field";

export function SeriesForm({ series }: { series?: SeriesResource }) {
  const { t, locale } = useTranslation();
  const router = useRouter();
  const { form, save } = useSeriesForm(series);
  const { destroy } = useSeriesMutations();
  const { errors, isSubmitting } = form.formState;
  const isPublished = series?.attributes.is_published ?? false;
  const list = `/${locale}/sermons?tab=series`;

  return (
    <form noValidate onSubmit={save(isPublished)} className="mx-auto flex min-h-[calc(100dvh-6rem)] w-full max-w-3xl flex-col gap-6 text-sm">
      <header className="flex flex-col gap-3">
        <BackLink href={list} label={t("sermons.tabs.series")} />
        <h1 className="text-2xl font-bold tracking-tight">{t(series ? "sermons.series.edit_heading" : "sermons.series.create_heading")}</h1>
      </header>
      <ChurchField control={form.control} name="church_id" help={t("sermons.series.church_help")} isLocked={Boolean(series)} />
      <TextField control={form.control} name="title" label={t("sermons.series.name_label")} />
      <TextField control={form.control} name="description" isOptional rows={3} label={t("sermons.form.description_label")} />
      {series && (
        <DeleteSection
          label="sermons.series.delete.action"
          title="sermons.series.delete.title"
          description="sermons.series.delete.description"
          isDeleting={destroy.isPending}
          onDelete={() => destroy.mutate(series.id, { onSuccess: () => router.push(list) })}
        />
      )}
      <PublishBar
        isPublished={isPublished}
        isSaving={isSubmitting}
        errorCount={Object.keys(errors).length}
        onSave={(publish) => void save(publish)()}
      />
    </form>
  );
}
