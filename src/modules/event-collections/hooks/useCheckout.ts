import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useTranslation } from "@/context/i18n-context";
import { createCheckoutSchema, NO_BUYER, type CheckoutValues } from "../validations";
import type { Cart } from "./useCart";
import { useMoneyMutations } from "./useMoneyMutations";

const EMPTY: CheckoutValues = { buyer: NO_BUYER, payment_method: "cash", is_partial: false, paid_amount: "" };

export function useCheckout(collectionId: string, cart: Cart, onSold: () => void) {
  const { t } = useTranslation();
  const { sell } = useMoneyMutations(collectionId);
  const form = useForm<CheckoutValues>({ resolver: zodResolver(createCheckoutSchema(t, cart.total)), defaultValues: EMPTY });

  const submit = form.handleSubmit(async ({ buyer: { member_id, person_name }, payment_method, is_partial, paid_amount }) => {
    try {
      await sell.mutateAsync({
        event_collection_id: Number(collectionId),
        lines: cart.lines.map(({ variant, quantity }) => ({ variant_id: variant.id, quantity })),
        member_id,
        person_name,
        payment_method,
        paid_amount: is_partial ? Number(paid_amount) : cart.total,
      });
      cart.clear();
      form.reset(EMPTY);
      onSold();
    } catch {
      // La mutación ya avisó; la venta queda como estaba para corregirla.
    }
  });

  return { form, submit, isSelling: sell.isPending };
}
