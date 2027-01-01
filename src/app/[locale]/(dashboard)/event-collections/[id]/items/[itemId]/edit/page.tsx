"use client";

import { use } from "react";
import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { CollectionLoader, EditItem } from "@/modules/event-collections/components/form/collection-loader";

export default function EditCollectionItemPage({ params }: { params: Promise<{ id: string; itemId: string }> }) {
  const { id, itemId } = use(params);
  const { t } = useTranslation();

  return (
    <LayoutPage
      permission_view={PERMISSIONS.EVENT_COLLECTIONS.EDIT}
      breadcrumbs={[{ label: t("eventCollections.title"), href: "/event-collections" }, { label: t("eventCollections.item.edit_heading") }]}
      hideHeader
    >
      <CollectionLoader id={id}>{(collection) => <EditItem collection={collection} itemId={itemId} />}</CollectionLoader>
    </LayoutPage>
  );
}
