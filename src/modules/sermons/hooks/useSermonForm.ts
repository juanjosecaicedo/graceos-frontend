import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { useTranslation } from "@/context/i18n-context";
import type { SermonResource } from "../types";
import { showServerErrors } from "../utils/errors";
import { toFormValues, toPayload } from "../utils/form";
import { createSermonSchema, type SermonFormInput, type SermonFormValues } from "../validations";
import { useFreshForm } from "./useFreshForm";
import { useSeriesMutations } from "./useSeriesMutations";
import { useSermonMutations } from "./useSermonMutations";

export function useSermonForm(sermon?: SermonResource) {
  const router = useRouter();
  const { t, locale } = useTranslation();
  const sermons = useSermonMutations();
  const series = useSeriesMutations();
  const form = useForm<SermonFormInput, unknown, SermonFormValues>({
    resolver: zodResolver(createSermonSchema(t)),
    defaultValues: toFormValues(sermon?.attributes),
  });
  useFreshForm(form, () => toFormValues(sermon?.attributes), sermon?.attributes.updated_at);

  const resolveSeries = async ({ church_id, new_series, sermon_series_id }: SermonFormValues, isPublished: boolean) => {
    if (!new_series) return sermon_series_id;
    const { data } = await series.create.mutateAsync({ church_id, title: new_series, description: null, is_published: isPublished });
    // Si la prédica falla, el reintento usa esta serie en vez de crear otra.
    form.setValue("sermon_series_id", Number(data.id));
    form.setValue("new_series", null);
    return Number(data.id);
  };

  const save = (isPublished: boolean) =>
    form.handleSubmit(async (values) => {
      try {
        const payload = toPayload(values, await resolveSeries(values, isPublished), isPublished);
        if (sermon) await sermons.update.mutateAsync({ id: sermon.id, data: payload });
        else await sermons.create.mutateAsync({ church_id: values.church_id, ...payload });
        router.push(`/${locale}/sermons`);
      } catch (error) {
        showServerErrors(error, form.setError);
      }
    });

  return { form, save };
}
