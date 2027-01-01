"use client";

import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { DeliveryContent } from "@/modules/event-collections/components/delivery/delivery-content";

export default function DeliveryPageContent() {
  const { t } = useTranslation();

  return (
    <LayoutPage
      permission_view={PERMISSIONS.EVENT_COLLECTIONS.VIEW}
      breadcrumbs={[{ label: t("eventCollections.title"), href: "/event-collections" }, { label: t("eventCollections.delivery.title") }]}
      hideHeader
    >
      <DeliveryContent />
    </LayoutPage>
  );
}
