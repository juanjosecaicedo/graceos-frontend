"use client";

import { use } from "react";
import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { CollectionForm } from "@/modules/event-collections/components/form/collection-form";
import { CollectionLoader } from "@/modules/event-collections/components/form/collection-loader";

export default function EditEventCollectionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { t } = useTranslation();

  return (
    <LayoutPage
      permission_view={PERMISSIONS.EVENT_COLLECTIONS.EDIT}
      breadcrumbs={[{ label: t("eventCollections.title"), href: "/event-collections" }, { label: t("eventCollections.form.edit_heading") }]}
      hideHeader
    >
      <CollectionLoader id={id}>{(collection) => <CollectionForm collection={collection} />}</CollectionLoader>
    </LayoutPage>
  );
}
