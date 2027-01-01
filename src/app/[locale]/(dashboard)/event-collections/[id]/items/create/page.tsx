"use client";

import { use } from "react";
import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { CollectionLoader } from "@/modules/event-collections/components/form/collection-loader";
import { ItemForm } from "@/modules/event-collections/components/form/item-form";

export default function CreateCollectionItemPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { t } = useTranslation();

  return (
    <LayoutPage
      permission_view={PERMISSIONS.EVENT_COLLECTIONS.CREATE}
      breadcrumbs={[{ label: t("eventCollections.title"), href: "/event-collections" }, { label: t("eventCollections.item.create_heading") }]}
      hideHeader
    >
      <CollectionLoader id={id}>{(collection) => <ItemForm collection={collection} />}</CollectionLoader>
    </LayoutPage>
  );
}
