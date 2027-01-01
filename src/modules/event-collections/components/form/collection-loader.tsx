"use client";

import type { ReactNode } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "@/context/i18n-context";
import { LoadError } from "@/modules/attendances/components/load-error";
import { useCollection, useCollectionItems } from "../../hooks/useCollections";
import type { CollectionResource } from "../../types";
import { ClosedNotice } from "../detail/closed-notice";
import { ItemForm } from "./item-form";

/** Un recaudo cerrado no se cambia: se avisa en vez de mostrar el formulario. */
export function CollectionLoader({ id, children }: { id: string; children: (collection: CollectionResource) => ReactNode }) {
  const { t } = useTranslation();
  const { data, error, refetch } = useCollection(id);

  if (data) return data.attributes.is_active ? children(data) : <ClosedNotice collection={data.attributes} />;
  if (error) {
    const isMissing = (error as { status?: number }).status === 404;
    return <LoadError message={t(isMissing ? "eventCollections.detail.not_found" : "eventCollections.detail.error")} onRetry={() => refetch()} />;
  }
  return <Skeleton className="mx-auto h-[560px] w-full max-w-2xl rounded-xl" />;
}

export function EditItem({ collection, itemId }: { collection: CollectionResource; itemId: string }) {
  const { t } = useTranslation();
  const { data, isError, refetch } = useCollectionItems(collection.id);
  const item = data?.find(({ id }) => id === itemId);

  if (item) return <ItemForm collection={collection} item={item} />;
  if (data || isError) return <LoadError message={t("eventCollections.item.not_found")} onRetry={() => refetch()} />;
  return <Skeleton className="mx-auto h-[560px] w-full max-w-2xl rounded-xl" />;
}
