import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useTranslation } from "@/context/i18n-context";
import type { OrderResource } from "../types/orders";
import { createFulfillSchema, type FulfillValues } from "../validations";
import { useOrderMutations } from "./useCollectionOrders";

export function useFulfillForm({ id, attributes: { event_collection_id, total } }: OrderResource, onDone: () => void) {
  const { t } = useTranslation();
  const { fulfill } = useOrderMutations(String(event_collection_id));
  const form = useForm<FulfillValues>({
    resolver: zodResolver(createFulfillSchema(t, total)),
    defaultValues: { payment_method: "cash", is_partial: false, paid_amount: "" },
  });

  const submit = form.handleSubmit(({ payment_method, is_partial, paid_amount }) =>
    fulfill.mutate({ id, data: { payment_method, paid_amount: is_partial ? Number(paid_amount) : total } }, { onSuccess: onDone }));

  return { control: form.control, submit, isSaving: fulfill.isPending };
}
