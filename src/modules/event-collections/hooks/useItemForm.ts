import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { useTranslation } from "@/context/i18n-context";
import { useFreshForm } from "@/modules/sermons/hooks/useFreshForm";
import { showServerErrors } from "@/modules/sermons/utils/errors";
import type { ItemAttributes, ItemResource } from "../types/inventory";
import { createItemSchema, type ItemFormValues } from "../validations";
import { useInventoryMutations } from "./useInventoryMutations";

export const NEW_VARIANT = { variant_id: null, name: "", stock: "" };

const toValues = (item?: ItemAttributes): ItemFormValues => ({
  name: item?.name ?? "",
  price: item ? String(Math.round(item.price)) : "",
  low_stock_threshold: String(item?.low_stock_threshold ?? 3),
  file_id: item?.file_id ?? null,
  image_url: item?.image_url ?? null,
  variants: item?.variants.map(({ id, name, stock }) => ({ variant_id: id, name: name ?? "", stock: String(stock) })) ?? [NEW_VARIANT],
});

export function useItemForm(collectionId: string, item?: ItemResource) {
  const router = useRouter();
  const { t, locale } = useTranslation();
  const { save } = useInventoryMutations(collectionId);
  const form = useForm<ItemFormValues>({ resolver: zodResolver(createItemSchema(t)), defaultValues: toValues(item?.attributes) });
  useFreshForm(form, () => toValues(item?.attributes), item?.attributes.updated_at);

  const submit = form.handleSubmit(async ({ name, price, low_stock_threshold, file_id, variants }) => {
    try {
      await save.mutateAsync({
        id: item?.id,
        data: {
          event_collection_id: Number(collectionId),
          name,
          price: Number(price),
          low_stock_threshold: Number(low_stock_threshold || 0),
          file_id,
          // Las unidades de las filas que ya existían solo cambian con entradas y salidas.
          variants: variants.map(({ variant_id, name, stock }) =>
            variant_id ? { id: variant_id, name: name || null } : { name: name || null, stock: Number(stock) }),
        },
      });
      router.push(`/${locale}/event-collections/${collectionId}?tab=inventory`);
    } catch (error) {
      showServerErrors(error, form.setError);
    }
  });

  return { form, submit };
}
