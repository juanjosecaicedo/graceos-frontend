"use client";

import { use } from "react";
import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { EditDelivery } from "@/modules/event-collections/components/delivery/edit-delivery";

export default function EditDeliveryMethodPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { t } = useTranslation();

  return (
    <LayoutPage
      permission_view={PERMISSIONS.EVENT_COLLECTIONS.EDIT}
      breadcrumbs={[{ label: t("eventCollections.title"), href: "/event-collections" }, { label: t("eventCollections.delivery.title"), href: "/event-collections/delivery" }, { label: t("eventCollections.delivery.edit_heading") }]}
      hideHeader
    >
      <EditDelivery id={id} />
    </LayoutPage>
  );
}
