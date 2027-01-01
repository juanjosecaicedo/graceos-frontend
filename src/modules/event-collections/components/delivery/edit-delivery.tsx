"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "@/context/i18n-context";
import { LoadError } from "@/modules/attendances/components/load-error";
import { useDeliveryMethod } from "../../hooks/useDeliveryMethods";
import { DeliveryForm } from "./delivery-form";

export function EditDelivery({ id }: { id: string }) {
  const { t } = useTranslation();
  const { data, isError, refetch } = useDeliveryMethod(id);

  if (data) return <DeliveryForm method={data} />;
  if (isError) return <LoadError message={t("eventCollections.delivery.not_found")} onRetry={() => refetch()} />;
  return <Skeleton className="mx-auto h-[560px] w-full max-w-2xl rounded-xl" />;
}
