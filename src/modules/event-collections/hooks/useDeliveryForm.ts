import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { useTranslation } from "@/context/i18n-context";
import { useFreshForm } from "@/modules/sermons/hooks/useFreshForm";
import { showServerErrors } from "@/modules/sermons/utils/errors";
import type { DeliveryMethodAttributes, DeliveryMethodResource } from "../types/delivery";
import { createDeliverySchema, type DeliveryFormInput, type DeliveryFormValues } from "../validations/delivery";
import { useDeliveryMutations } from "./useDeliveryMutations";

const toValues = (method?: DeliveryMethodAttributes): DeliveryFormInput => ({
  church_id: method?.church_id ?? null,
  type: method?.type ?? "pickup",
  name: method?.name ?? "",
  address: method?.address ?? "",
  instructions: method?.instructions ?? "",
  cost: method?.cost ? String(Math.round(method.cost)) : "",
  is_active: method?.is_active ?? true,
});

export function useDeliveryForm(method?: DeliveryMethodResource) {
  const router = useRouter();
  const { t, locale } = useTranslation();
  const { save } = useDeliveryMutations();
  const form = useForm<DeliveryFormInput, unknown, DeliveryFormValues>({
    resolver: zodResolver(createDeliverySchema(t)),
    defaultValues: toValues(method?.attributes),
  });
  useFreshForm(form, () => toValues(method?.attributes), method?.attributes.updated_at);

  const submit = form.handleSubmit(async ({ church_id, address, instructions, cost, ...values }) => {
    const data = { ...values, address: address || null, instructions: instructions || null, cost: Number(cost) };
    try {
      await save.mutateAsync({ id: method?.id, data: method ? data : { ...data, church_id: church_id! } });
      router.push(`/${locale}/event-collections/delivery`);
    } catch (error) {
      showServerErrors(error, form.setError);
    }
  });

  return { form, submit };
}
