import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useTranslation } from "@/context/i18n-context";
import { showServerErrors } from "@/modules/sermons/utils/errors";
import { createPaymentSchema, NO_BUYER, type PaymentValues } from "../validations";
import { useMoneyMutations } from "./useMoneyMutations";

/** Con una venta es un abono a su saldo; sin ella, un aporte. */
export function usePaymentForm(collectionId: string, onSaved: () => void, sale?: { id: number; balance: number }) {
  const { t } = useTranslation();
  const { pay } = useMoneyMutations(collectionId);
  const form = useForm<PaymentValues>({
    resolver: zodResolver(createPaymentSchema(t, sale?.balance)),
    defaultValues: { buyer: NO_BUYER, payment_method: "cash", amount: sale ? String(Math.round(sale.balance)) : "" },
  });

  const submit = form.handleSubmit(async ({ buyer: { member_id, person_name }, payment_method, amount }) => {
    try {
      await pay.mutateAsync({
        event_collection_id: Number(collectionId),
        payment_method,
        amount: Number(amount),
        ...(sale ? { event_collection_sale_id: sale.id } : { member_id, person_name }),
      });
      onSaved();
    } catch (error) {
      showServerErrors(error, form.setError);
    }
  });

  return { control: form.control, submit, isSaving: pay.isPending };
}
