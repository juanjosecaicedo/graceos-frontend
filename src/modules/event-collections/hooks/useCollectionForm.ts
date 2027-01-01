import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { useTranslation } from "@/context/i18n-context";
import { useFreshForm } from "@/modules/sermons/hooks/useFreshForm";
import { showServerErrors } from "@/modules/sermons/utils/errors";
import type { CollectionAttributes, CollectionResource } from "../types";
import { createCollectionSchema, type CollectionFormInput, type CollectionFormValues } from "../validations";
import { useCollectionMutations } from "./useCollectionMutations";

const toValues = (collection?: CollectionAttributes): CollectionFormInput => ({
  event_id: collection?.event_id ?? null,
  name: collection?.name ?? "",
  total_amount: collection?.total_amount ? String(Math.round(collection.total_amount)) : "",
  description: collection?.description ?? "",
  sells_in_app: collection?.sells_in_app ?? false,
  order_deadline: collection?.order_deadline ?? "",
  delivery_method_ids: collection?.delivery_method_ids ?? [],
});

export function useCollectionForm(collection?: CollectionResource) {
  const router = useRouter();
  const { t, locale } = useTranslation();
  const { create, update } = useCollectionMutations();
  const form = useForm<CollectionFormInput, unknown, CollectionFormValues>({
    resolver: zodResolver(createCollectionSchema(t)),
    defaultValues: toValues(collection?.attributes),
  });
  useFreshForm(form, () => toValues(collection?.attributes), collection?.attributes.updated_at);

  const submit = form.handleSubmit(async ({ event_id, total_amount, description, order_deadline, ...values }) => {
    const data = {
      ...values,
      event_id: event_id!,
      total_amount: total_amount ? Number(total_amount) : null,
      description: description || null,
      order_deadline: order_deadline || null,
    };
    try {
      const saved = collection ? await update.mutateAsync({ id: collection.id, data }) : await create.mutateAsync(data);
      router.push(`/${locale}/event-collections/${saved.data.id}`);
    } catch (error) {
      showServerErrors(error, form.setError);
    }
  });

  return { form, submit };
}
