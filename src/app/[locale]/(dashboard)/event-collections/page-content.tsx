"use client";

import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { CollectionsContent } from "@/modules/event-collections/components/list/collections-content";
import { LayoutPage } from "../layoutPage";

export default function EventCollectionsPageContent() {
  const { t } = useTranslation();

  return (
    <LayoutPage permission_view={PERMISSIONS.EVENT_COLLECTIONS.VIEW} breadcrumbs={[{ label: t("eventCollections.title"), href: "/event-collections" }]} hideHeader>
      <CollectionsContent />
    </LayoutPage>
  );
}
