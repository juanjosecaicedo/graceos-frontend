import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { useTranslation } from "@/context/i18n-context";
import { toast } from "@/lib/toast";
import type { SeriesResource } from "../types/series";
import { showServerErrors } from "../utils/errors";
import { toSeriesValues } from "../utils/form";
import { createSeriesSchema, type SeriesFormInput, type SeriesFormValues } from "../validations";
import { useFreshForm } from "./useFreshForm";
import { useSeriesMutations } from "./useSeriesMutations";

export function useSeriesForm(series?: SeriesResource) {
  const router = useRouter();
  const { t, locale } = useTranslation();
  const { create, update } = useSeriesMutations();
  const form = useForm<SeriesFormInput, unknown, SeriesFormValues>({
    resolver: zodResolver(createSeriesSchema(t)),
    defaultValues: toSeriesValues(series?.attributes),
  });
  useFreshForm(form, () => toSeriesValues(series?.attributes), series?.attributes.updated_at);

  const save = (isPublished: boolean) =>
    form.handleSubmit(async ({ church_id, title, description }) => {
      const data = { title, description: description || null, is_published: isPublished };
      try {
        if (series) await update.mutateAsync({ id: series.id, data });
        else await create.mutateAsync({ church_id, ...data });
        toast.success(t(isPublished ? "sermons.series.messages.published" : "sermons.series.messages.draft_saved", { title }));
        router.push(`/${locale}/sermons?tab=series`);
      } catch (error) {
        showServerErrors(error, form.setError);
      }
    });

  return { form, save };
}
