"use client";

import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { CollectionForm } from "@/modules/event-collections/components/form/collection-form";

export default function CreateEventCollectionPage() {
  const { t } = useTranslation();

  return (
    <LayoutPage
      permission_view={PERMISSIONS.EVENT_COLLECTIONS.CREATE}
      breadcrumbs={[{ label: t("eventCollections.title"), href: "/event-collections" }, { label: t("eventCollections.form.create_heading") }]}
      hideHeader
    >
      <CollectionForm />
    </LayoutPage>
  );
}
