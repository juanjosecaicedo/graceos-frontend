"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "@/context/i18n-context";
import { LoadError } from "@/modules/attendances/components/load-error";
import { useCollection, useCollectionItems } from "../../hooks/useCollections";
import { CollectionTabs } from "./collection-tabs";

export function CollectionDetail({ id }: { id: string }) {
  const { t } = useTranslation();
  const collection = useCollection(id);
  const items = useCollectionItems(id);

  if (collection.data && items.data) return <CollectionTabs key={id} collection={collection.data} items={items.data} />;

  const error = collection.error ?? items.error;
  if (error) {
    const isMissing = (error as { status?: number }).status === 404;
    const retry = () => Promise.all([collection.refetch(), items.refetch()]);
    return <LoadError message={t(isMissing ? "eventCollections.detail.not_found" : "eventCollections.detail.error")} onRetry={retry} />;
  }
  return <Skeleton className="mx-auto h-[560px] w-full max-w-6xl rounded-xl" />;
}
