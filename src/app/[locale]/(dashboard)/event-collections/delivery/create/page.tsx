"use client";

import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { DeliveryForm } from "@/modules/event-collections/components/delivery/delivery-form";

export default function CreateDeliveryMethodPage() {
  const { t } = useTranslation();

  return (
    <LayoutPage
      permission_view={PERMISSIONS.EVENT_COLLECTIONS.CREATE}
      breadcrumbs={[{ label: t("eventCollections.title"), href: "/event-collections" }, { label: t("eventCollections.delivery.title"), href: "/event-collections/delivery" }, { label: t("eventCollections.delivery.create_heading") }]}
      hideHeader
    >
      <DeliveryForm />
    </LayoutPage>
  );
}
