"use client";

import { use } from "react";
import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { CollectionDetail } from "@/modules/event-collections/components/detail/collection-detail";

export default function EventCollectionPageContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { t } = useTranslation();

  return (
    <LayoutPage
      permission_view={PERMISSIONS.EVENT_COLLECTIONS.VIEW}
      breadcrumbs={[{ label: t("eventCollections.title"), href: "/event-collections" }, { label: t("eventCollections.detail.title") }]}
      hideHeader
    >
      <CollectionDetail id={id} />
    </LayoutPage>
  );
}
