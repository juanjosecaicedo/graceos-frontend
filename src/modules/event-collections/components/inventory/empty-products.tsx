"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";
import { useCollectionAccess } from "../../hooks/useCollectionAccess";
import type { CollectionResource } from "../../types";

export function EmptyProducts({ collection }: { collection: CollectionResource }) {
  const { t, locale } = useTranslation();
  const { canCreate } = useCollectionAccess(collection);

  return (
    <section className="flex max-w-md flex-col items-start gap-3 py-6">
      <h2 className="text-xl font-semibold tracking-tight text-balance">{t("eventCollections.inventory.empty_title")}</h2>
      <p className="text-base text-pretty text-muted-foreground">{t("eventCollections.inventory.empty_description")}</p>
      {canCreate && (
        <Button asChild className="mt-2 h-11 px-4 font-semibold">
          <Link href={`/${locale}/event-collections/${collection.id}/items/create`}>{t("eventCollections.inventory.new_item")}</Link>
        </Button>
      )}
    </section>
  );
}
