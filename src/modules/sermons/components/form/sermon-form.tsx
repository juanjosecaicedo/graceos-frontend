"use client";

import { useRouter } from "next/navigation";
import { useTranslation } from "@/context/i18n-context";
import { useSermonForm } from "../../hooks/useSermonForm";
import { useSermonMutations } from "../../hooks/useSermonMutations";
import type { SermonResource } from "../../types";
import { BackLink } from "../back-link";
import { ChurchField } from "./church-field";
import { DeleteSection } from "./delete-section";
import { MainFields } from "./main-fields";
import { PublishBar } from "./publish-bar";
import { ResourceFields } from "./resource-fields";

export function SermonForm({ sermon, isReadOnly = false }: { sermon?: SermonResource; isReadOnly?: boolean }) {
  const { t, locale } = useTranslation();
  const router = useRouter();
  const { form, save } = useSermonForm(sermon);
  const { destroy } = useSermonMutations();
  const { errors, isSubmitting } = form.formState;
  const isPublished = sermon?.attributes.is_published ?? false;
  const list = `/${locale}/sermons`;
  const heading = isReadOnly ? "sermons.form.view_heading" : sermon ? "sermons.form.edit_heading" : "sermons.form.create_heading";

  // Una serie es de una sola iglesia.
  const clearSeries = () => {
    form.setValue("sermon_series_id", null);
    form.setValue("new_series", null);
  };

  return (
    <form noValidate onSubmit={save(isPublished)} className="mx-auto flex min-h-[calc(100dvh-6rem)] w-full max-w-3xl flex-col gap-6 text-sm">
      <header className="flex flex-col gap-3">
        <BackLink href={list} label={t("sermons.title")} />
        <h1 className="text-2xl font-bold tracking-tight">{t(heading)}</h1>
      </header>
      <fieldset disabled={isReadOnly} className="flex min-w-0 flex-col gap-6">
        <ChurchField control={form.control} name="church_id" help={t("sermons.form.church_help")} isLocked={Boolean(sermon)} onChange={clearSeries} />
        <MainFields form={form} />
        <ResourceFields form={form} />
      </fieldset>
      {sermon && (
        <DeleteSection
          label="sermons.delete.action"
          title="sermons.delete.title"
          description="sermons.delete.description"
          isDeleting={destroy.isPending}
          onDelete={() => destroy.mutate(sermon.id, { onSuccess: () => router.push(list) })}
        />
      )}
      {!isReadOnly && (
        <PublishBar
          isPublished={isPublished}
          isSaving={isSubmitting}
          errorCount={Object.keys(errors).length}
          onSave={(publish) => void save(publish)()}
        />
      )}
    </form>
  );
}
