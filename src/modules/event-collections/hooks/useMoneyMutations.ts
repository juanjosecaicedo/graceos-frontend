import { useMutation } from "@tanstack/react-query";
import { useTranslation } from "@/context/i18n-context";
import { toast } from "@/lib/toast";
import { notifyError } from "@/modules/sermons/utils/errors";
import type { ApiError } from "@/types/Api";
import { collectionMoneyApi } from "../api-client/money";
import type { ActivityAttributes, PaymentData, SaleData } from "../types/money";
import { formatMoney } from "../utils/format";
import { useRefreshCollection } from "./useRefreshCollection";

/** Sin reintentos: repetir la petición cobraría dos veces. */
export function useMoneyMutations(collectionId: string) {
  const { t, locale } = useTranslation();
  const refresh = useRefreshCollection();

  const options = {
    retry: false,
    onError: (error: ApiError) => notifyError(t("eventCollections.messages.error"), error),
    // También tras un error: otra persona pudo vender las últimas unidades.
    onSettled: () => void refresh(collectionId),
  };
  const notify = (message: string, amount: number) => toast.success(t(message, { amount: formatMoney(amount, locale) }));

  const sell = useMutation<unknown, ApiError, SaleData>({
    ...options,
    mutationFn: (data) => collectionMoneyApi.sell(data),
    onSuccess: (_, { paid_amount }) => notify("eventCollections.messages.sold", paid_amount),
  });

  const pay = useMutation<unknown, ApiError, PaymentData>({
    ...options,
    mutationFn: (data) => collectionMoneyApi.pay(data),
    onSuccess: (_, { amount }) => notify("eventCollections.messages.paid", amount),
  });

  const annul = useMutation<unknown, ApiError, ActivityAttributes>({
    ...options,
    mutationFn: (record) => collectionMoneyApi.void(record),
    onSuccess: (_, { kind }) => toast.success(t(`eventCollections.messages.voided_${kind}`)),
  });

  return { sell, pay, annul };
}
